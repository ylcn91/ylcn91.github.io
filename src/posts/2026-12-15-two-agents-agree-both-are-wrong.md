---
layout: post
title: "Two Agents Agree. Both Are Wrong."
description: "I gave two readers copies of one source. They agreed on all four thousand answers, including every mistake. A second source cut the wrong decisions from 412 to 50. It also left me with 777 decisions to make."
tags: [ai-agents, evaluation, verification, data-quality]
---

There's an experiment I seem to have run twice. The first time I didn't know I was running it.

I wanted to know how much traffic we were getting from organic search. The marketing agent worked it out. I did my own calculation. We agreed.

We'd both used a field that counted paid clicks as organic.

I mentioned this in [Beliefs, With Receipts](/beliefs-with-receipts.html). The part I keep thinking about is how much better I felt about the number after I'd checked it myself. There were two of us. We'd done the work separately. We'd arrived at the same answer.

There was one field.

## Two chairs, one book

When I ask for a second opinion on a pull request, I tend to think about who should give it. Maybe a different model. Maybe the same model with a fresh conversation and a very particular instruction about what to look for.

I'd like to ask an earlier question. What will the second reviewer be able to see that the first one couldn't?

Suppose a report on Monday says that a job finished. On Tuesday a dashboard says the same thing. The agent looking at the report gives me a link. The agent looking at the dashboard gives me a different link. If the dashboard imports the report every night, I can break both reviews with a single edit to Monday's file.

<figure data-plate="copies"><figcaption>One error gets copied twice. Checking that the two readers agree gives the same result whether the original answer is right or wrong.</figcaption></figure>

I wanted to put a number on how much damage that could do. First I had to get rid of a rather large distraction. I made both readers perfect.

## Four thousand little questions

In the December 15 experiment, each question has a true answer that's either zero or one. I generate that bit first and keep it aside for scoring. Then I make a source that sometimes gets it wrong. The reader tells me exactly what the source says.

The first system reads two copies of that source. The second system gets the same first reading and an independent second source. Both systems make two reads. Both use the same decision rule.

```python
if first == second:
    return first
return "needs review"
```

The first source has a one in ten chance of being wrong in the opening experiment. I gave the independent source a 12% chance. I wanted to know whether it could help even if it was a little worse by itself.

I used the same random seed and the same questions for both systems. No real traffic, no company records, no model calls. The two robots at the top of this page have about as much discretion as the readers in the program.

<figure data-plate="sources"><figcaption>With two independent readings the system can disagree. The only new action it gets is the ability to ask somebody else.</figcaption></figure>

## The number I'd put in the headline

| On the same 4,000 questions | Two copies | Two sources |
|---|---:|---:|
| Correct decisions | 3,588 | 3,173 |
| Wrong decisions | 412 | 50 |
| Sent for review | 0 | 777 |

I'd put 412 down to 50 in the headline. Then I'd like the first person in the comments to ask me what happened to the 415 correct answers I lost.

Of the 777 disagreements, the first source was wrong 362 times. Had we let the first system decide, we'd have made those mistakes. On the other 415, the first source had the right answer and the second one talked us out of using it.

The system never turned a wrong answer into a right one. It took 777 decisions off the table. Fifty times both independent sources made the same mistake and we accepted it anyway.

<figure data-plate="trade"><figcaption>The two error counts use all 4,000 trials as their denominator. The 777 withheld cases include 415 that the first source alone would have answered correctly.</figcaption></figure>

If I only look at the decisions we made automatically, we got 3,173 out of 3,223 right. That's about 98.4%. If you gave me a queue of four thousand things to get right by the end of the afternoon, I'm still a very long way from going home.

## I can check the simulator on paper

On a binary question, two wrong sources always agree. There's only one wrong answer available. If the errors are independent I can multiply their probabilities.

```text
Both wrong        0.10 × 0.12                 = 0.012
Only one wrong    0.10 × 0.88 + 0.90 × 0.12   = 0.196
```

Over four thousand trials I'd expect about 48 wrong decisions and 784 disagreements. We saw 50 and 777. It's a small comfort that I can check the order of magnitude without asking the program that produced the numbers.

A real question like "what was our organic traffic last week?" has rather more than one wrong answer. Two independent analysts could both be wrong about the treatment of paid clicks and still give me different numbers because they used different dates. They could also round two slightly different answers to the same headline figure.

I'd have to define agreement before I ran that experiment. I'd start with the time window and which visits belong in the count. A tolerance on the final number can wait.

## Try the experiment

Move the first source's error rate up to 45%. The second one stays at 12%. Then ask both readers to use the first source again.

<div data-lab="sources" hidden></div>

The slider uses counts I generated locally for each whole percentage using the same 4,000 draws. The browser chooses the row and works out the three outcomes. <a href="/assets/lab/sources.py" download>Download the Python experiment</a> and run `python3 sources.py` to check the two examples. Add `--table` for all the values behind the slider. The seed is 731.

At 45% the copies got 1,797 decisions wrong. Two sources brought that down to 211, with 1,840 questions going to review. I would like a word with the person who scheduled those reviews for Friday afternoon.

There's a good reason to try the other end of the slider too. At zero the first source always knows the answer. The second one still makes mistakes. Every disagreement now takes a correct decision away from me. If you want to see what a redundant check costs, try giving it something that's already working.

## How much is a second opinion worth?

Let me give the people doing the reviews every possible advantage. They always get the right answer. They can look up the original records, finish the work immediately and never make the same mistake as either source.

In the first experiment we'd pay for 777 reviews to avoid 362 wrong decisions. That's a little over two reviews per mistake prevented. If a bad decision costs me ten minutes to put right and a review costs five minutes, here's my bill.

| Work | Minutes |
|---|---:|
| Fix 412 wrong decisions | 4,120 |
| Review 777 disagreements | 3,885 |
| Still fix 50 wrong decisions | 500 |

I started with 4,120 minutes of work. I finished with 4,385. I've made an excellent chart of the error rate and found myself another four hours and twenty-five minutes of work.

Those minutes are invented. The counts come from the experiment. I'm leaving out the cost of acquiring and maintaining a second source. I've also assumed I can repair a mistake after the fact. If the decision is whether to send a customer the wrong invoice, ten minutes of my time is a rather peculiar way of valuing it.

For a report only I read, I might let the number through with a note on how it was calculated. For something a customer is about to receive, I'll quite happily buy those extra hours. I'd like to make that decision before I see the chart.

## Keep trying until they agree

*December 20 follow-up.* I tried to make the second reader work a little harder. Give the worker another chance if it doesn't get an approval. Let it come back up to ten times. Surely two reviewers should still make a fairly good team?

I changed the job for this exercise. In the first experiment I sent disagreements to a person. In this one I'm testing a release rule. Every job in the table below is bad. Each attempt has a 5% chance of fooling the first reviewer. The worker gets through as soon as both reviewers approve *on the same attempt*. A rejection lets it try again.

A single reviewer looking once let 504 of 10,000 bad jobs through. Give the worker ten chances to get a yes from that reviewer and 3,963 got through.

I checked the arithmetic before touching the second reviewer. In the model there's a 95% chance of saying no each time. To keep a bad job out, I need ten consecutive noes.

```text
Chance of at least one yes = 1 − 0.95¹⁰ ≈ 40.1%
```

The single reviewer hasn't got any worse. I changed the stopping rule. The first nine decisions can be perfectly sound and I can still throw all of them away on the tenth.

Now give the second reviewer its own 5% chance of a mistake. On some attempts I let it copy the first reviewer's decision instead. I choose whether to copy afresh on each attempt. Both reviewers still say yes about as often individually. What's changing is how often they make a mistake together.

| How often the second reviewer copies | Bad jobs released in ten attempts |
|---|---:|
| Never | 216 of 10,000 |
| One time in four | 1,317 |
| Half the time | 2,308 |
| Every time | 3,963 |

<div data-lab="retries" hidden></div>

Try one attempt with two independent reviewers. Then leave the number of attempts at one and make the second reviewer copy every time. In the first case I get 23 bad releases. In the second I get all 504 back. The simulation gave me two votes either way. I haven't measured the cost of a second reviewer.

The Python download above includes this second experiment. I used seed 20261220 and drew all ten attempts for every job, even when an early yes would have ended the real work. That way when I slide the copy rate up, I'm asking about the same first reviews on the same candidate attempts. The panel counts how many jobs would already have got through by the selected attempt.

I wouldn't add those numbers to the four thousand questions in the first table. There I know how often a source lies, the readers copy their inputs perfectly and both yes and no are possible answers to a question. Here every candidate ought to be refused. I designed the reviewers' errors myself. Neither experiment estimates how often two real models share a mistake.

There's one habit of mine I'd like to measure after doing this. When I disagree with an agent's review I often ask it to take another look. Sometimes I supply the failing test it missed, or show it the page on a phone. Sometimes I just ask “are you sure?”

I'd like the review history to distinguish those two retries. If the new answer has a new observation attached to it, I have something to look at. If I've asked the same question of the same evidence until somebody agrees with me, the least I can do is leave the previous nine answers on the screen.

## Where did the two numbers meet?

There are pairs of sources I'd be quite happy to use for one question and very reluctant to use for another.

Take a release. The build system tells me which revision it packaged. A service running on a machine tells me which revision it's serving. I can compare the two to catch a perfectly good build that never reached that machine. If the service is just displaying a value copied from the deployment request, I might have checked the intended version twice.

Or take a test report. A bot in the pull request says there were no failures. A colleague pastes a screenshot of a green dashboard. Both could have read the same empty test run. I wrote about giving one of those checks a deliberately bad input in [Exit Zero, Evidence Missing](/exit-zero-evidence-missing.html). Sometimes I'd spend my second read on a different question. Did the test I care about run at all?

The marketing example is worse. Even if we'd both pulled fresh data from independent databases, the same definition of organic traffic could have made it into both queries. At that point I'd like to see a handful of visits I already know came from paid ads and follow them through the calculation.

## What I'd try in Alp

An audit of paired AI reviews in Alp needs a sample of agreements. If we only investigate disagreements, a mistake both reviewers accept has no chance of turning up.

Here’s how I’d run it. Give two reviewers the same job. Ask each to record the source it used, the revision or time window and the particular observation that settled the question. On the way back, group the answers by the earliest common input we can identify.

For the first round I'd leave the release process alone. I'd pick some decisions where the reviewers agreed and some where they didn't. Have somebody check both groups against evidence the reviewers didn't see. In the first simulation, fifty mistakes got through with two votes.

I'd also time the reviews. I have a very decent way of counting tool calls and a remarkably poor idea of what it costs somebody to set aside the thing they're doing and answer one more question.

When the next agent sends me a second opinion, I'll still be pleased to see two links. I'm going to open them both and look for the place where they turn back into one.
