"""A four-fault teaching example. Python 3 + Git. All files are synthetic."""
import os
from pathlib import Path
import subprocess
import tempfile

paths = ["title", "redirect", "environment", "sitemap", "mobile"]
strategies = {
    "fixed": ["redirect", "title"],
    "path": ["redirect", "environment"],
    "dependency": ["redirect", "sitemap"],
}
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    def git(*args, diff=False):
        result = subprocess.run(["git", *args], cwd=root, env={
            "HOME": directory, "PATH": os.environ["PATH"], "GIT_CONFIG_NOSYSTEM": "1"
        }, check=False)
        if result.returncode not in ([0, 1] if diff else [0]):
            result.check_returncode()
        return result.returncode

    git("init", "-q")
    for name in paths:
        (root / name).write_text("expected")
    git("add", ".")
    git("-c", "user.name=Test", "-c", "user.email=test@example.invalid", "commit", "-qm", "base")
    for fault in ["environment", "sitemap", "mobile", "redirect", None]:
        if fault:
            (root / fault).write_text("different")
        for label, checks in strategies.items():
            results = [git("diff", "--quiet", "HEAD", "--", name, diff=True) for name in checks]
            detected = any(results)
            assert detected == (fault in checks)
            print(fault or "clean", label, checks, "detected" if detected else "quiet")
        if fault:
            (root / fault).write_text("expected")

# Friday. Edit manifests say what the planner saw. Outcome files are
# independent, so a regression can turn up away from the edited path.
with tempfile.TemporaryDirectory() as directory:
    root = Path(directory)
    git("init","-q")
    outcomes = ["api","ui","ledger","delivery","bridge"]
    for path in outcomes:
        (root / path).write_text("ok\n")
    git("add",".")
    git("-c","user.name=Test","-c","user.email=test@example.invalid","commit","-qm","base")
    counts = [0,0,0]
    for task, consumer in [("checkout","ledger"),("notify","delivery")]:
        cases = [("api",consumer),("ui",consumer),(consumer,consumer),
                 ("api","api"),("ui","ui"),("api","bridge" if task=="checkout" else None)]
        for edit, bad in cases:
            for path in outcomes:
                (root/path).write_text("bad\n" if path==bad else "ok\n")
            paths = list(dict.fromkeys([edit,"api","ui"]))[:2]
            for i,plan in enumerate([["api","ui"], paths, ["api",consumer]]):
                flags = [git("diff","--quiet","HEAD","--",path,diff=True) for path in plan]
                if bad is None:
                    assert not any(flags)
                counts[i] += any(flags)
    print("Friday faults found:",counts)
    assert counts == [4,6,8]
