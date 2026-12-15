---
layout: post
date: 2026-12-15T08:30:00Z
title: "AUTO-MATION"
description: "Alp skipped about 77% of its scheduled runs. Take out one automation and the figure falls below 2%. I went looking for the difference between a job that never started and one that knew when to keep quiet."
tags: [alp, automation, autopilot, scheduling, ai-agents]
---

I counted how often our automations ran and got a number I didn't particularly want to put on the blog.

In the first two weeks of December, Alp skipped about three out of every four scheduled runs.

My first thought was that I should probably have noticed. My second was to wonder what, exactly, I'd been counting.

## One very busy clock

In [Alp](/alp/), the menu says Automations. In the code an individual automation is an autopilot. It has a job to do, somebody to do it and one or more ways to start it. A schedule is one of those ways.

I took the run history from December 1 through 14, Istanbul time. I kept the rows that came from a schedule and left out manual starts, API requests and webhooks. I read the recorded states and reason codes. I didn't need the names of the automations, their instructions or what they had been working on.

About 77% of those rows said `skipped`. I grouped them by autopilot and sorted by the number of scheduled rows. Then I did the calculation again without the busiest one.

<figure data-plate="volume"><figcaption>Same fortnight, same calculation. The second bar leaves out the single automation with the most scheduled entries. Percentages are rounded.</figcaption></figure>

Under 2%.

One automation accounted for roughly four fifths of all the scheduled entries. About 96% of its own entries had been skipped. Every skip on that automation had the same code, `autonomy_held`. The system had held back an unattended run. There was no agent task attached to any of those skipped rows.

Two things are worth saying about that code. Several different limits can produce it, so I can't tell you which one held the work from this count. And there's nothing in the number that tells me whether somebody still needed the job done. I wouldn't change a limit on the strength of it.

Among the other automations, the most common explanation was that the previous run was still active. That happens to be a perfectly good reason to skip a turn if you've asked for one copy at a time.

I could have stopped at the second calculation and written a much more cheerful headline. The busy automation was still there. It was responsible for almost all of the volume a person looking at the history would have to wade through. Leaving it out answers a useful question about the others. It doesn't fix anything.

I did one more division. This time I kept the busy automation in and counted just the scheduled rows that ended in either completion or failure. About 98% of those were marked completed. On a dashboard I could put that number in green right next to the 77% in red. Both would be arithmetically correct.

What I'd like to know is whether the check I was counting on happened before I needed it. If I asked at nine for a report before my ten o'clock meeting, a successful run at eleven is worth very little to me. The history can tell me when it finished. The meeting was in my head.

## The most expensive word in my request

> Keep an eye on this pull request and let me know when it merges.

The expensive word is *keep*.

If I ask an agent to look at a pull request, it reads the current state and gets back to me. I can decide whether the answer was useful. If I put the same prompt on a clock, I have to decide what tomorrow's version of me has agreed to pay for, when he wants to hear from it and how he's going to get rid of it.

Every fifteen minutes for two days is 192 quarter-hour intervals. That's a fairly elaborate way of finding out one bit of information. If the repository can send a reliable merge event, I'd start there. If all I have is a command that prints the state, Alp has a script mode that can run it without calling a model.

Where I'd spend a model call is on the follow-up. Read what changed since my last review. Work out whether the new commit touches the part I asked about. Tell me which check to look at and give me a link. There's some judgement in that job. Running it every fifteen minutes on a branch that hasn't moved seems rather generous.

In the Automations screen I can take a message I've already written and use it as the runbook. It's a very convenient way to carry a mistake from one afternoon into every afternoon after it. The first edit I'd make to the message above is to give it an end.

> Watch this PR until it merges, for at most 48 hours. Tell me once when it does. If you can't check it, keep the last state you actually saw.

## What happens at 9:15?

Here's a little example I use to reason about the last sentence. The times are invented. Set the clock at the top of this page forward one check at a time.

| Time | What the agent can establish | What we keep |
|---|---|---|
| 09:00 | The PR is open | Open |
| 09:15 | The source won't load | Open, last seen at 09:00 |
| 09:30 | The PR is open | Open |
| 09:45 | The PR has merged | Merged, end the watch |

<figure data-plate="watch"><figcaption>The pointer moves at each check. Missing a check doesn't change the state of the pull request.</figcaption></figure>

My favourite bug in this sort of system is the notification at 9:30. If you store "unavailable" in the same field as "open", you've just detected a change from unavailable to open. The PR could have been open the whole time. The thing that recovered was your connection.

We give a watching agent a small contract. At the end of its reply it can leave a block called `alp-observation`. The one for 9:15 could look like this.

```json
{
  "status": "unavailable",
  "summary": "I couldn't load the pull request."
}
```

The parser refuses an unavailable observation that also supplies a value. It refuses one that says the job is done. A verified observation has to contain a value. When the watch has a stop condition and the agent verifies that it's been met, the final block can be as short as this.

```json
{
  "status": "verified",
  "value": "merged",
  "done": true
}
```

I ran the local tests for the parser, the comparison and the instructions the next run receives. There's a test with two prices that differ only in case and extra spaces. The comparison treats them as equal. Change the amount and they differ.

That sounds like a very low bar until you let a model write the comparison. I can get a different sentence about the same price every morning for a year. We compare the value and let the agent have all the literary freedom it wants in the summary.

There's a limit here too. The parser can tell that the agent supplied a value and called it verified. It can't go out to the repository and prove a merge happened. If a release depends on it, I'd check the commit with the repository before doing anything irreversible.

## Two perfectly good reasons for silence

A second copy was about to start while the first was running. We skipped it.

A check ran, read the source, found the same value and kept quiet.

My phone does exactly the same thing in both cases. The cost and the evidence are quite different. One gave me a newer observation of the world. The other saved me the cost of getting one.

This is also why I wouldn't use the 77% at the top of this page to tell you how many notifications we saved. An unchanged watch can complete successfully without sending a report. In the other direction, a skipped run can be worth telling somebody about. If the machine that does my morning check is offline, I'd quite like to know.

In our Teams reporting path, a repeat of the same skip reason stays quiet until a run completes or fails. A previous run still going doesn't warrant a card. A morning digest has a different contract again. I expect to get it in the morning, even if the most useful sentence in it is "nothing needs you today."

## While you were away

Suppose I have an hourly report. The scheduler comes back at 11:12 after missing nine, ten and eleven.

I used to think the interesting question was how to make it catch up. Try reading three hourly digests over breakfast. I'd like the one for eleven, provided it's still useful.

Alp considers the latest due slot. For a schedule more than five minutes late the default is to drop it. I can opt into running the latest missed slot within a window. With a one-hour window, eleven is twelve minutes old, so we run it once. Nine and ten stay in the past.

If I'm reconciling a day's transactions, nine and ten may contain work that matters. For that job I'd have the run read forward from the last item it finished. The schedule tells the worker to wake up. The saved position tells it where to start. Alp lets a run leave short notes for the next one, but for a reconciliation I'd keep that position with the records being reconciled.

The same distinction turns up in the webhook rows I left out of my first count. Almost all the skipped webhook entries in that fortnight had been recognised as duplicate incidents. Ten alerts about one problem can be a good reason to take it seriously. I still want one investigation that remembers the first nine.

## The last run gets a vote

Here's a race I like in the server tests. Start a watch with "PR merged" as its goal. While the worker is away, change the goal to "build passed". The worker comes back with perfectly good evidence that the PR merged.

Should it switch the automation off?

The worker gets the goal that belonged to its run. Before pausing the watch the server checks that the goal still applies. Otherwise a slow answer to yesterday's question can cancel the job I set up this morning.

There's a lovely exception to staying quiet about the same value, too. Suppose the last saved value already says merged, and this time the run verifies the stop condition. The final report still has to get out once. I want to know that I've stopped paying somebody to look.

I found no scheduled run with a saved stop condition in the fortnight I measured. Those last two cases come from the test suite. I'll have to look again once we've used the feature for a while.

## What I'd put beside the switch

If I could have one line beside each automation, I'd like it to answer three questions in ordinary language.

*When did you last check? What did you actually see? When will you stop?*

At 9:16 I'd like it to say "Last saw the PR open at 9:00. Couldn't check at 9:15. Trying again at 9:30." That's enough information for me to leave it alone. A green dot beside the name wouldn't be.

And for the automation that gave me my headline, I'd want the screen to show me the first time it was held and the last time it managed to do useful work. I can already count how often the clock went round. I'd like to know how long somebody has been waiting for an answer.
