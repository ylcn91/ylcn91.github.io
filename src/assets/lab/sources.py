"""Python 3. No model calls or external data.
Run normally to print the two lab rows. With --table, emit the chart inputs.
"""
from random import Random
import sys
import json


def simulate(rate):
    rng = Random(731)
    both = first = other = 0
    for _ in range(4000):
        truth = rng.randrange(2)
        a = truth ^ (rng.random() < rate)
        b = truth ^ (rng.random() < .12)
        first += a != truth
        other += b != truth
        both += a == b != truth
    return [first, both, first + other - 2 * both]



def retry(copy_probability, p=.05):
    """Cumulative counts using the same candidate draws for all rules."""
    rng = Random(20261220)
    singles, pairs = [0]*10, [0]*10
    for _ in range(10000):
        seen = agreed = False
        for attempt in range(10):
            a, b = rng.random() < p, rng.random() < p
            clone = rng.random() < copy_probability
            seen |= a
            agreed |= a and (clone or b)
            singles[attempt] += seen
            pairs[attempt] += agreed
    return singles, pairs


def retry_table():
    results = [retry(rho) for rho in (0,.25,.5,1)]
    assert all(single[0] == 504 and single[-1] == 3963 for single,_ in results)
    assert [pair[-1] for _,pair in results] == [216,1317,2308,3963]
    return [results[0][0]] + [pair for _,pair in results]


if __name__ == "__main__":
    assert simulate(.10) == [412, 50, 777]
    assert simulate(.45) == [1797, 211, 1840]
    if "--table" in sys.argv:
        print("export const draws = " + json.dumps([simulate(i/100) for i in range(101)]))
    elif "--retry" in sys.argv:
        print("export const retries = " + json.dumps(retry_table()))
    else:
        print("First source error | copied errors | independent errors | disagreements")
        for p in (.1, .45):
            print(p, *simulate(p))
        print("Approval counts after 1 through 10 attempts on bad jobs")
        for name, row in zip(("one","independent","25%","50%","copy"), retry_table()):
            print(name, row)
