---
layout: post
draft: true
title: "The Economics of Running an AI-Native Engineering Team"
description: "We pay for subscriptions. We also price individual runs. I use those two numbers to make different decisions about my team."
tags: [engineering-management, ai-agents, cost, alp]
---

One of our agents spent two hours polling. At the rates Alp used to price the model calls, that wait cost over $150.

I can’t point to a $150 line on our invoice. The subscription gives us a usage allowance, and the agent spent part of it asking the same question for two hours. The next person to hit a limit gets to discover what that wait cost the team.

## Who is watching the run?

Our spending guard used to leave a run alone if a person had started it. We knew who’d started this one. We had no way of knowing whether they were still watching it.

Our first change was to tell the agent to ask the person whether to continue as the cost crossed successive thresholds. Then we had to make a second change. Some agents can’t receive a message in the middle of a run. In that case we had a record that we’d tried to ask, and the person who started the job had heard absolutely nothing.

Alp now puts a notice in the person’s inbox with a link to the thread when it can’t reach the running agent. The work keeps running while the notice sits there. That’s an alert. It puts no upper bound on the cost of a job someone started by hand.

## What the dollar sign means

For some of our experiments I price the work again as if we’d paid for the tokens at API list prices. That lets me compare two ways of doing the same job even when the invoice at the end of the month would be identical.

In November we tested a change that let an agent write a small program to call its tools. We compared the two approaches on five tasks, six runs per task in each mode. All 60 produced the right answer. With the old approach it would fetch records, send them back to the model, decide what to fetch next and repeat. With the program it could do the joins and arithmetic before sending the result back.

One task was to look up a set of tickets and their customers. In [the controlled comparison](/forty-tool-calls-in-one-program.html#five-rounds), the median model cost of that task fell from $0.408 to $0.278 at the prices we used. Thirteen cents. The median time went from 48 seconds to 32.

Across all five tasks the sum of the median costs fell from $1.907 to $1.731, about 9%. The ticket lookup alone accounted for about 74% of that difference. You can get that number by dividing thirteen cents by 17.6 cents.

That’s the calculation I want before someone rolls a promising change out across an engineering team. Four of the five tasks were code work. The task that made the economics look so good was the odd one out.

We’d also looked through more than four thousand interactive sessions for sequences of API calls that this technique might compress. They accounted for 3.8% of requests in that sample. To estimate the effect on the team I need the share of *spend* those requests account for. One request can carry a whole file and the next one a single number.

For a data agent that spends the day looking things up across services, I want to measure this on its actual workload. For somebody searching a codebase, the model can already put several shell commands in one request. We found no clear saving there in six runs per mode.

## The cost of checking the work

We have agents that judge the work other agents do. One of our judges runs through a command-line client. The client reports token usage just like a worker. When the judge finishes, the scoring system also records what the evaluation cost.

In December we found we were counting that work twice in our spending reports. Nobody had called the model twice.

We took the judges out of the worker total. Then we had to put some of them back. The agent that gives a second opinion on a review, for example, recorded its cost only through the ordinary usage path. Removing it from there made it free on the dashboard.

<table>
<caption>Where Alp recorded the cost of a model call in these three cases</caption>
<thead><tr><th scope="col">Work</th><th scope="col">Usage record</th><th scope="col">Scoring record</th><th scope="col">Count it under</th></tr></thead>
<tbody>
<tr><th scope="row">Implementation</th><td>Yes</td><td>No</td><td>Agent work</td></tr>
<tr><th scope="row">Run evaluation</th><td>Yes</td><td>Yes</td><td>Evaluation, once</td></tr>
<tr><th scope="row">Second opinion</th><td>Yes</td><td>No</td><td>Agent work</td></tr>
</tbody>
</table>

We changed the totals and the lists of runs behind them. I want to be able to click a number, add up the rows and get the number I started with. I also want to see how many runs had a price at all. If we start using a model we haven’t priced yet, that work goes under *Unpriced usage*. It can make the headline number fall on a day when we’re doing more work.

The same missing price gets quite different treatment in the code that watches a running job. There we use a conservative fallback, the highest rate in our catalogue for that provider. I want the report to tell me what we know. During a two-hour polling loop I’m willing to be interrupted a little early.

## Which week gets the bill?

Take a change that starts on Friday. The agent spends most of Friday on the implementation, opens a pull request just before the weekend and gets a review on Monday. There’s a fix on Tuesday and we merge it on Wednesday.

Alp has two ways to calculate cost per pull request.

The first follows the work. Take the threads whose first pull request opened in a given week and add up what those threads cost, including the work that happened later. Divide by the number of those pull requests. In this view Tuesday’s fix belongs with Friday’s work. Last week’s number can still change.

The second divides the priced spend during a week by the number of pull requests merged that week. Tuesday’s fix goes into this week’s spend. So does the work on a different feature that might never merge. Wednesday’s merge counts towards this week’s output.

I use the first calculation to understand what it takes to get a particular kind of change through the team. The second tells me how much capacity we’re consuming for the volume of work coming out. A week spent clearing an old backlog can look wonderfully cheap on the second measure.

There’s a further problem with both. I can spend a morning investigating a production issue, decide that a release should stay where it is and never open a pull request. That investigation never enters the first calculation. The second spreads it over everybody else’s merges.

## Paying for the next seat

If I have to approve another subscription, the first thing I want to see is a piece of work we couldn’t get through with the capacity we had.

A developer waiting for a usage limit to reset while a release is blocked is a good candidate. I want to see what else was using the allowance at the time. If a polling loop was still going, I’d move the wait into a [scheduled check](/auto-mation.html) and see whether we hit the limit again before I bought another seat.

Then I want the cost of the extra builds, previews and browser runs that come with it. On our frontend project, [several checks could queue behind one lock](/we-turned-off-a-17-minute-pr-check.html). Starting more changes at once was a perfectly good way of making the last developer wait longer. I’d check how much time a change spent waiting for a build, a review and a release separately.

The last item is the hardest one to get from the systems we run. It’s the time other engineers spend correcting the work.

A reviewer who catches the same missing requirement on six pull requests is doing useful work. By the sixth one, we should have a pretty good case for changing the brief the agent gets or adding a check it has to pass before asking for review. The value of doing that depends on how much investigation the reviewer had to repeat each time.

We recently put repeated corrections next to time and cost in Alp’s analytics. A thread can have several findings. Counting them helps me choose which conversations to open. It doesn’t give me the cost of an engineer reconstructing a decision they thought they’d settled last week.

For the reviews, I want the engineer who keeps making that correction to show me the last two. If the same check would have caught both, we have a good candidate for the next piece of automation and two real cases to test it against.
