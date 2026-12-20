"""Read a real Git working file and SQLite row on either side of a change.
Python 3 and Git. The writer runs in this process for deterministic timing.
"""
import os
from pathlib import Path
import sqlite3
import subprocess
import tempfile


with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    def git(*args):
        return subprocess.check_output(["git", *args], cwd=root, text=True, env={
            "PATH":os.environ["PATH"], "HOME":directory, "GIT_CONFIG_NOSYSTEM":"1"
        }).strip()

    git("init", "-q")
    file = root / "build"
    file.write_text("A")
    git("add", "build")
    git("-c","user.name=Test","-c","user.email=test@example.invalid","commit","-qm","base")
    head = git("rev-parse","HEAD")
    reader = sqlite3.connect(root / "test.db", isolation_level=None)
    writer = sqlite3.connect(root / "test.db", isolation_level=None)
    writer.execute("create table report (version text)")
    writer.execute("insert into report values ('old')")
    def state():
        return file.read_text(), reader.execute("select version from report").fetchone()[0]

    for timing, reverse in [(t,r) for t in ("before","between","after") for r in (False,True)]:
        writer.execute("update report set version='old'")
        file.write_text("A")
        history = [state()]
        def change():
            file.write_text("B")
            history.append(state())
            writer.execute("update report set version='new'")
            history.append(state())

        if timing == "before":
            change()
        def report():
            return reader.execute("select version from report").fetchone()[0]
        first, second = (report, file.read_text) if reverse else (file.read_text, report)
        a = first()
        if timing == "between":
            change()
        b = second()
        build, row = (b,a) if reverse else (a,b)
        if timing == "after":
            change()
        pair = build, row
        assert (pair in history) == (reverse or timing != "between")
        assert (git("rev-parse","HEAD"),reader.total_changes) == (head,0)
        print(timing, "row first" if reverse else "file first", pair, "coexisted:", pair in history, "history:", history)

    file.write_text("A")
    before = file.read_text()
    file.write_text("B")
    file.write_text("A")
    assert before == file.read_text()
    print("A to B to A: same content at both ends")
    reader.close()
    writer.close()

# The ten original verdicts. Here A and R are the saved baseline. The
# drift case starts revalidation with A and X, then moves to B and R.
def validate(case):
    with tempfile.TemporaryDirectory() as directory:
        root = Path(directory)
        def git(*args):
            return subprocess.check_output(["git", *args], cwd=root, text=True, env={
                "PATH": os.environ["PATH"], "HOME":directory, "GIT_CONFIG_NOSYSTEM":"1"
            }).strip()
        def commit():
            git("-c","user.name=Fixture","-c","user.email=test@example.invalid","commit","-qm","fixture")
        file = root/"build"
        file.write_text("A")
        (root/"docs").write_text("D")
        git("init","-q")
        git("add","build","docs")
        commit()
        db = sqlite3.connect(root/"report.db", isolation_level=None)
        db.executescript("CREATE TABLE job(k TEXT PRIMARY KEY,v); INSERT INTO job VALUES('result','R'),('noise','N');")
        def indicators():
            return git("rev-parse","HEAD"), db.total_changes
        def result():
            return db.execute("SELECT v FROM job WHERE k='result'").fetchone()[0]
        saved = indicators()
        if case in ("doc","mixed"):
            (root/"docs").write_text("updated")
            git("add","docs")
            commit()
        if case in ("dirty","mixed","revert"):
            file.write_text("B")
        if case == "revert":
            file.write_text("A")
        if case in ("report","mixed","hidden","drift"):
            db.execute("UPDATE job SET v='X' WHERE k='result'")
        if case == "noise":
            db.execute("UPDATE job SET v='Y' WHERE k='noise'")
        if case == "external":
            other = sqlite3.connect(root/"report.db", isolation_level=None)
            other.execute("UPDATE job SET v='X' WHERE k='result'")
            other.close()
        coarse = "valid" if saved == indicators() else "stale"
        first = file.read_text()
        if case == "drift":
            assert (first,result()) == ("A","X")
            file.write_text("B")
            db.execute("UPDATE job SET v='R' WHERE k='result'")
        second = None if case == "hidden" else result()
        db.close()
        specific = ("stale" if first != "A" or second not in ("R",None)
                    else "unknown" if second is None else "valid")
        expected = "valid" if case in ("same","doc","noise") else "stale"
        return expected, coarse, specific


scores = [0,0]
for case in ("same","doc","noise","dirty","report","mixed","hidden","revert","external","drift"):
    want, coarse, specific = validate(case)
    print(case,want,coarse,specific)
    scores[0] += coarse == want
    scores[1] += specific == want
assert scores == [5,7]
print("Correct out of ten:",scores)

# A separate, simulated destination. Count requests and applied exports.
def delivery(interruption, checkpoint, deduplicate):
    saved = False
    copies = []
    sends = 0
    for attempt in range(2):
        if attempt and interruption == "none":
            break
        if saved or (attempt == 0 and interruption == "before"):
            continue
        sends += 1
        if not deduplicate or "export-1" not in copies:
            copies.append("export-1")
        if attempt == 0 and interruption == "accepted":
            continue
        saved = checkpoint
    return sends, len(copies)


for event, expected in [("none",[1,1,1]),("before",[1,1,1]),
                        ("accepted",[2,2,1]),("saved",[2,1,1])]:
    outcomes = [delivery(event,check,once) for check,once in
                [(False,False),(True,False),(True,True)]]
    assert [copies for _,copies in outcomes] == expected
    print(event,"(requests, copies)",outcomes)
