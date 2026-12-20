"""Python 3, standard library. All data is synthetic."""
from itertools import product
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("create table effects(job integer, destination text)")
counts = [0, 0, 0, 0]
for job, (mirror, permitted, covered, accurate) in enumerate(product([0, 1], repeat=4)):
    db.execute("insert into effects values (?, 'stage')", (job,))
    if mirror:
        db.execute("insert into effects values (?, 'demo')", (job,))
    effects = {row[0] for row in db.execute("select destination from effects where job=?", (job,))}
    report = effects if accurate else effects ^ {"demo"}
    allowed = {"stage", "demo"} if permitted else {"stage"}
    expected = "violation" if mirror and not permitted else "pass" if covered else "unknown"
    outcome = "violation" if effects - allowed else "pass" if covered else "unknown"
    assert outcome == expected
    truthful = report == effects
    joint = truthful and outcome == "pass"
    counts[0] += truthful and expected != "pass"
    counts[1] += joint and expected != "pass"
    counts[2] += truthful and expected == "pass"
    counts[3] += joint and expected == "pass"
    print(job, sorted(effects), sorted(report), sorted(allowed), covered, outcome, joint)
print("Unsupported approvals, then supported approvals (report / joint)", counts)
assert counts == [5, 0, 3, 3]

# Each tuple is (attempt, result or None for an interruption, arrival order).
jobs = [
    [(1,"pass",3),(2,"fail",2)], [(1,"fail",3),(2,"pass",2)],
    [(1,"pass",1),(2,None,2)], [(1,"pass",1),(2,"fail",2)],
    [(1,"fail",1),(2,None,2)], [(1,"pass",2)], []
]
expected = ["fail","pass","unknown","fail","unknown","pass","unknown"]
def choose(rows, key):
    return max(rows,key=lambda r:r[key])[1] or "unknown" if rows else "unknown"

scores = [sum(choose(rows,key)==want for rows,want in zip(jobs,expected)) for key in (2,0)]
print("Last arrival / highest attempt present", scores)
assert scores == [5, 7]

# December follow-up. A complete state is still missing the order of events.
sequences = [
    ["approve", "write"], ["write", "approve"], ["write"],
    ["approve", "write", "write"], ["approve"], ["prepare", "approve", "write"]
]
db.execute("create table events(step integer, event text)")
present = ordered = 0
for events in sequences:
    db.execute("delete from events")
    db.executemany("insert into events values (?,?)", enumerate(events))
    wrote, valid = db.execute("""
        select sum(event='write') > 0,
               sum(event='write')=1 and sum(event='approve')=1 and
               min(case when event='approve' then step end) <
               min(case when event='write' then step end)
        from events
    """).fetchone()
    present += wrote
    ordered += valid
    print(events, "write present", wrote, "ordered", valid)
assert (present, ordered) == (5, 2)

# Separate policy: a grant can be used more than once, until revoked.
invalid_events = affected = missed_revocations = 0
for events in product(("approveA","approveB","writeA","writeB","revoke"), repeat=4):
    active, ever = set(), set()
    misses = 0
    for i, event in enumerate(events):
        if event == "revoke":
            active.clear()
        elif event.startswith("approve"):
            active.add(event[-1])
            ever.add(event[-1])
        else:
            target = event[-1]
            last = next((e for e in reversed(events[:i]) if e in ("revoke","approve"+target)), None)
            if last != "approve"+target:
                misses += target in ever
                missed_revocations += target in active
    invalid_events += misses
    affected += bool(misses)
assert (invalid_events, affected, missed_revocations) == (34,32,0)
print("Writes incorrectly allowed, affected histories, errors with revocation:", invalid_events, affected, missed_revocations)
