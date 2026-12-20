"""Reconstruction with toy capacity units. Requires Python 3 and Git."""
from pathlib import Path
import os
import subprocess
import tempfile


def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root, text=True, env={
        "PATH": os.environ["PATH"], "HOME": str(root), "GIT_CONFIG_NOSYSTEM": "1"
    })


def replay(read, names, capacity, size):
    held, history = {}, []
    for _ in range(8):
        name = next(n for n in names if n not in held)
        data = read(name)
        assert data.startswith("answer=")
        held[name] = data if size == 4 else data.splitlines()[0]
        while len(held)*size > capacity:
            del held[next(iter(held))]
        history.append(name)
        if set(held) == set(names):
            return True, history
    return False, history


with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    git(root, "init", "-q")
    for i in range(6):
        for name in "ABC":
            (root / f"{i}{name}").write_text(f"answer={i}{name}\ncontext\nnotes\nend\n")
    git(root, "add", ".")
    git(root, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "evidence")
    revision = git(root, "rev-parse", "HEAD").strip()
    def read(name):
        return git(root, "show", revision + ":" + name)

    for budget, size, expected in [(5,4,0),(5,2,5),(6,2,6),(8,4,5),(12,4,6)]:
        passed = 0
        for i in range(6):
            names = [str(i)+x for x in ("AB" if i < 5 else "ABC")]
            done, calls = replay(read,names,budget,size)
            print(budget, size, i, done, calls)
            passed += done
        assert passed == expected
        print("capacity",budget,"cost",size,"completed",passed,"of 6")

# December 19 rules, kept separate from the all-FIFO capacity sweep above.
# A raw read clears prior unpinned values even before the budget test.
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    git(root, "init", "-q")
    for name, key in zip(("rule","fixture","receipt","unrelated"), ("LIMIT","EXPECT","COUNT","OTHER")):
        (root / name).write_text(key+"=4\n")
    git(root, "add", ".")
    git(root, "-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "four files")
    jobs = [("rule","fixture"),("rule","receipt"),("receipt","fixture"),
            ("fixture","rule"),("rule","receipt","fixture"),("rule","unrelated")]

    def pinned_run(job, compact, budget):
        held = {}
        for turn in range(1,9):
            missing = next(key for key in job if key not in held)
            raw = git(root, "show", "HEAD:"+missing).strip()
            if compact and missing in {"rule","fixture","receipt"}:
                held[missing] = int(raw.split("=")[1])
            else:
                held = {k:v for k,v in held.items() if isinstance(v,int)}
                held[missing] = raw
            while sum(2 if isinstance(v,int) else 3 for v in held.values()) > budget:
                del held[next(iter(held))]
            if set(job) <= held.keys():
                return True, turn
        return False, turn

    for compact, budget, expected in [(False,5,0),(True,5,5),(False,12,0),(True,6,6)]:
        results = [pinned_run(job,compact,budget) for job in jobs]
        assert sum(done for done,_ in results)==expected
        print("Original policy",compact,budget,results)
