---
layout: post
draft: true
title: "We Turned Off a 17-Minute PR Check"
description: "The check issued 58 warnings in 58 runs. It never blocked a pull request. We knew how long it took and surprisingly little about what we got for it."
tags: [engineering, continuous-integration, code-review, testing]
---

On August 3 we switched off part of the test pipeline for our frontend repository. We left its row in the report so the developer could see which tests hadn't run.

We'd built that step to answer the first question I have when a test fails on a pull request. Did it already fail on the base branch?

In our case some tests on the base branch had been failing for months.

## What else was waiting for the lock?

First we ran the tests for the packages the change affected. A failure could trigger a retry in case the test was flaky, followed by a fresh run on the base branch. If the comparison couldn't establish a new failure, we issued a warning.

Five pull requests could be going through the gate at once. The affected tests, retries and base runs all needed the same lock on the machine. A retry on one change could hold up the first test on another.

Here's a small example with round numbers. Five jobs arrive together. Each needs the machine to itself for three minutes.

<figure data-plate="queue-cost"><figcaption>In this example the jobs finish after 3, 6, 9, 12 and 15 minutes. The machine works for 15 minutes. The jobs spend another 30 minutes waiting in the queue between them.</figcaption></figure>

One agent could have opened all five pull requests while the engineer was away from the keyboard. Or the last job could be the fix everybody else needed before they could finish for the day. The queue would look identical.

## How long our pull request checks took

After a fix to the way we compared packages, we checked 58 runs of that test step. All 58 ended in a warning. The step was taking about seventeen minutes per pull request. We disabled it and kept the comparison code and its tests.

Mean time in the pull request gate fell from 24.9 minutes across 45 runs to 7.4 minutes across five. The pull requests and machine load differed. We didn't measure how much of the 17.5-minute difference translated into less waiting for engineers.

<table>
<caption>Timings around the August 3 change, in minutes. The 58 advisory results were counted separately.</caption>
<thead><tr><th scope="col">Measurement</th><th scope="col">Before (45 runs)</th><th scope="col">After (5 runs)</th></tr></thead>
<tbody>
<tr><th scope="row">Mean time in the gate</th><td>24.9</td><td>7.4</td></tr>
<tr><th scope="row">Median time in the gate</th><td>27.9</td><td>5.7</td></tr>
<tr><th scope="row">Mean end to end</th><td>26.8</td><td>8.5</td></tr>
</tbody>
</table>

## What a warning was worth

There's a record I wish we had for those 58 runs. Did a developer read one of the warnings, find a regression and fix it in the next push?

If that happened, the check did exactly what we wanted. The report would still count it as an advisory, right alongside the warnings everybody ignored.

I'd start there before deciding whether to turn the check back on. Find a warning, open the next revision and see whether the developer changed the code it pointed to.
