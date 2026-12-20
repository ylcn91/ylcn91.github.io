---
layout: post
title: "Your Agent Is Busy. Is It Making Progress?"
description: "A loop detector caught all sixty workers going round in circles. It also warned on all sixty workers who were about to make progress. I put a robot on a spinning globe to explain the difference."
tags: [ai-agents, alp, orchestration, evaluation]
---

The little robot at the top of this page has run around the world several times since I sat down to write this. When I come back after lunch, I'll know exactly where to find it.

I wanted something like that for a bug report. Imagine opening a thread in Alp after lunch. The agent is still running. The last six calls to its tools were successful. The explanation above each one is a bit different.

How long do you let it carry on?

## Six ways to read one line

Here's a made-up session. A worker has been asked to find out whether a build is ready for testing.

```text
I'll check the build.                 queued
Let me refresh its status.            queued
I'll confirm it with the runner.      queued
Looking for the latest result.        queued
I'll try the build number directly.   queued
One final check.                      queued
```

If I count calls, it's done six things. If I count distinct explanations, I also get six. If I ask which state the worker has observed, there's one answer.

<figure data-plate="treadmill"><figcaption>Six successful calls. After the first one, the worker has learned nothing new about the state of the build.</figcaption></figure>

Now say the worker has been asked to confirm that a particular queue remained stuck for five minutes. Six readings a minute apart could be exactly the evidence I wanted. I haven't changed a single line in the terminal. I've changed the job.

That's the difficulty with trying to spot a stuck agent from the outside. I'd like to save the cost of twenty more turns on a job that's going nowhere. I'd really prefer not to kill a five-minute observation at four minutes and fifty seconds.

## A cheap detector

In my December 10 notes we tried a small comparison inspired by the way Alp checks progress. The worker and its tools were fixtures. The judge was a program we could inspect. Nobody asked a language model whether another language model was bored.

One rule could see a repetition in the explanation. A run without tool activity was another useful signal in the original exercise. In the cases I care about here the wording keeps changing and the calls succeed. The second rule also keeps track of whether the worker has brought back a new fact.

To make the argument as easy to break as possible, I've rebuilt the example below with letters. A letter stands for the part of the result that matters for the job. The real challenge of turning a build log into that letter can wait a few paragraphs.

| Turn | Loop | Progress | Declared wait | Late result |
|---|---|---|---|---|
| 1 | A | A | A | A |
| 2 | A | B | Waiting | A |
| 3 | A | C | Waiting | A |
| 4 | A | D | Waiting | B |
| 5 | A | E | Waiting | C |
| 6 | A | F | Waiting | D |

<figure data-plate="facts"><figcaption>A new fact resets the count. An explicit wait takes the worker out of the repetition check. The fourth history is missing here on purpose.</figcaption></figure>

Start with a window of three turns. The first A counts as turn one. Seeing A twice more, with no declared wait, is enough to put a warning on the thread. The worker can write a novel between those observations if it likes.

I want the warning to include the three observations. If I just tell you the agent seems stuck, I've given you another agent's opinion to investigate.

## The sixty cases I liked

We used sixty variants of the repeating trace. Different explanations, successful calls, the same observation coming back. The comparison rule didn't flag any. Tracking the new facts flagged all sixty.

Then we tried sixty with regular progress and sixty with an explicit wait. No warnings in either group. I could have made a lovely little table with those three rows and moved on to the next experiment.

The fourth row is the reason I'm writing this.

| Family | Warnings before | With the fact check |
|---|---:|---:|
| Repetition behind changing text | 0/60 | 60/60 |
| Regular progress | 0/60 | 0/60 |
| Recognised wait | 0/60 | 0/60 |
| First new fact on turn four | 0/60 | 60/60 |

Those last sixty warnings were early. We knew where the next observation was because we put it there. If we'd made a warning end the job, we would have stopped every one of those workers just before it got somewhere.

<figure data-plate="late"><figcaption>Freeze the history on turn three. A worker about to receive B looks exactly like the one that will return A forever.</figcaption></figure>

I don't get sixty independent pieces of evidence for my detector from changing a job name sixty times. These are four families of constructed histories. The repetitions are useful for checking that the result doesn't depend on the spelling of a particular job. For judging whether the rule generalises, the table is much smaller than it looks.

## Try the experiment

Set the worker to late evidence. Move the warning from turn three to turn four. Then change the worker to repeating and see what the extra patience cost.

<div data-lab="progress" hidden></div>

The little reconstruction runs six turns. On a declared wait, the counter is suspended. Otherwise a new fact starts a fresh window at one. When I raise the threshold to four, the late worker gets to B and starts a new window. The repeating worker buys one more turn.

<a href="/assets/lab/progress.mjs" download>Download the six-turn reconstruction</a> and run `node progress.mjs`. It's the same code used by the selector. It generates the four trace families, with sixty job identifiers each, and prints the counts at both thresholds. The comparison in this version checks repeated wording. Every trace has a tool result on every turn, so I left the no-tool case out.

If you'd like to make the new rule look bad again, move B to turn five. You can play this game for as long as somebody else is paying for the calls.

## What goes into A?

Take a real build response and you'll find rather a lot of information you could choose to compare.

```json
{
  "build": 42,
  "state": "queued",
  "position": 3,
  "checkedAt": "09:41:00"
}
```

A minute later the timestamp changes. Compare the entire response and the worker will be making progress once a minute until the end of time. Compare only the state and you miss the queue moving from position thirty to position three.

I'd keep the build number with the observation. I once thought “the latest build” was a fairly precise description of an object. Push another commit while the worker is away and even that innocent little phrase can switch the target halfway through the conversation.

For the question “can QA start?” I'd want the target revision, the relevant checks and their results. Queue position might tell me why I've been waiting. A newer timestamp tells me the check is still alive. I'd show both to the person waiting. Neither one gets to turn the QA light green.

*December 19 follow-up.* I tried a different counter. Give it eight events and let it recognise a tool and its result even if the timestamp changes. Count the events *after* the last new observation. The earlier panel includes the first observation, so watch the extra turn.

At a threshold of three the full-record comparison stopped one of three loops. Ignoring the timestamp stopped all three, including a worker alternating A and B. It also stopped two of three useful workers. Both were polling. At five it caught the loops and left all three useful traces alone. I've included the six histories in the download.

That buys a slow build another couple of turns. The next thing I'd try is a perfectly healthy build that takes six.

## A wait ought to have an ending

I'd be rather nervous about shipping a feature that let a worker put “waiting” in its reply and disappear from every check.

Here's the wait I'd be willing to put on a card.

```text
Waiting for       build 42, revision B
Last observed     queued, position 3
Next check        09:45
Ask me at         10:00 if still queued
```

At 09:42 I have very little to gain by waking a model up to ask whether it remembers waiting for build 42. At 09:46, if we have no new observation, I'd check the part of the system that was meant to wake it up. By ten I might need to choose whether to let another build go first.

That's three different pieces of software I'd like to be able to blame separately. The worker may have done exactly what I asked. The scheduler may have missed its appointment. Or I may have left a decision sitting in my inbox.

In [AUTO-MATION](/auto-mation.html) I counted how often Alp skipped a scheduled run. A previous run still being active can be a perfectly good reason. If I use the absence of fresh work alone to detect a problem, I'll spend some of my time complaining about a feature I asked for.

## What I'd do with the warning

First I'd put it where I already look when I come back to a thread. Show me the last thing the worker learned, how long ago it learned it and the calls it's repeated since. Give me a way to inspect the raw results. I might spot the change the comparison threw away.

Then I'd leave the worker running.

That's the part of the experiment I'd most like to try on real work. Record the warning privately, let the job finish and ask a reviewer to mark the first point at which an intervention would have helped. Keep a second count of the jobs that recovered before anybody had to touch them. For the ones that stalled, measure the turns and time spent after the warning. For the ones that recovered, measure how close we came to interrupting them.

The December exercise didn't run Alp's production judge or measure a token saving. There's another problem with giving it a cost figure. As soon as I stop a job, I lose the rest of the history that would have told me whether I was right to stop it.

I'd like to keep that fourth turn for a while. It's the only difference between two of my favourite robots.
