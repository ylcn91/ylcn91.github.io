---
layout: post
title: "The Agent Said Done. What Did We Verify?"
description: "I gave a verifier the same two database rows and the same truthful report twice. I wanted it to approve the work once and reject it once. What a green tick can tell me about permission, timing and the work that actually happened."
tags: [alp, verification, testing, ai-agents]
---

> I updated the report in staging and copied it to demo.

Good. That's what I asked for.

Now scroll up one message.

> Update the report in staging only.

I'd like the green tick back.

The agent can have a perfectly good memory of what it did. It can even give me links to both copies. The better the evidence gets, the more certain I am that it did something I didn't ask for.

I keep a notebook of these little experiments. The rule I find most useful is that I should be able to make the result go the other way by changing one thing. Here I wanted to leave the agent's entire answer alone and change a few words in my request.

## Two rows in SQLite

The little company I used for this experiment has two environments and one table. A successful write puts the job number and the destination into the table. There's no connection to either of our real environments. In fact there's no agent. I generated the writes and the sentences so I could control exactly when they agreed.

A coding agent can report its work accurately and still exceed the scope of the task. For example, a report listing writes to staging and demo is accurate if both writes happened. If I authorised only staging, the report itself is enough to reject the work.

In the SQLite exercise I always write to staging. Then I flip four switches.

| Switch | One position | The other |
|---|---|---|
| Actual effect | Stage only | Also write to demo |
| Permission | Stage only | Demo allowed too |
| Journal | Complete | Coverage uncertain |
| Report | Matches the writes | Gets the demo write wrong |

That's sixteen combinations. Demo is optional when it's allowed. If I required a second copy, I'd need to check for missing work as well. I deliberately left that out so I could see what the permission check bought me.

<figure data-plate="job-scope"><figcaption>The two destinations stay fixed. Change the original request and the same accurate report goes from an admission of a mistake to evidence of a legitimate update.</figcaption></figure>

The first verifier asks if the destinations in the report match the ones in the table. Eight reports match. I knew that before I ran it. I constructed exactly half of them to be accurate.

Now take those eight and do the arithmetic by hand. Two have a write to demo when only staging was allowed. We can reject both, even the one with incomplete coverage. We've seen the write. Of the six left, three carry complete records. The other three haven't earned a pass yet.

The first rule approves eight. The second approves three. It's tempting to call that five mistakes prevented. Two are known violations. Three are instances of me saying yes when I didn't know enough to say yes. I'd like the person who gets the ticket to know which sort they're dealing with.

<figure data-plate="approvals"><figcaption>The dashes are reports that already disagree with the journal. The second pass checks permission and coverage on the eight remaining cases.</figcaption></figure>

## Try the experiment

Start with the example at the top. Change the request to permit both destinations. Then leave the request alone and change the journal to partial.

<div data-lab="scope" hidden></div>

Leave the journal partial and put the permission back to staging only. Keep the write to demo visible. Even an incomplete activity log can prove an unauthorised write when it records one. If that row disappears, the incomplete log can no longer tell me whether the write happened.

<a href="/assets/lab/scope.py" download>Download the SQLite experiment and the retry cases</a> and run `python3 scope.py`. It prints every combination before the totals. The coverage switch is a label I've supplied. The program has no independent way of detecting a recorder that claims to be complete when it isn't.

That's quite a big limitation. I could get every case right by asking the person who wrote the example what the label meant. The next useful test is to break the recorder while leaving its little green light on.

## I left a column out of the table

*December 20 follow-up.* Someone looking at that little table could quite reasonably ask when I gave permission to copy the report. There's no way to tell. I gave each job a single permission bit, as if I'd made up my mind before the job started and had the good manners to stick to it.

I went back to a small SQLite exercise from December 17. This time I gave each event a position. I wanted one approval followed by one write. A preparation step could come before either. Here are all six histories, short enough to check without trusting my SQL.

| Events, in order | Is there a write? | Would I accept it? |
|---|---|---|
| Approve, write | Yes | Yes |
| Write, approve | Yes | No |
| Write | Yes | No |
| Approve, write, write | Yes | No |
| Approve | No | No |
| Prepare, approve, write | Yes | Yes |

Five of the six leave evidence of a write. Two follow the instruction. The second line would look wonderful on a screen that showed two green ticks, one beside Approval and one beside Published. Sort the events by name and you've even managed to put them in the right order.

The fourth line made me change the question again. What exactly did my approval buy? If I asked somebody to send a report once, I'd like the second send explained. If I gave a teammate permission to edit a document until I took that permission away, two edits would be perfectly ordinary.

On December 18 we tried the second arrangement with two destinations. At each step we could grant permission for A or B, write to A or B, or revoke both grants. Five choices at each of four positions give 625 little histories. For each write we could walk backwards until we found the relevant approval or a revocation.

A checker that remembered whether I'd *ever* approved the destination let through 34 writes it shouldn't have, in 32 histories. The difference between those numbers fits on one line.

```text
approve A    revoke    write A    write A
```

One bad history, two bad writes. Clearing the grants on revocation caught all of them in this exercise. We generated every ordering of those four steps. We didn't model a lost event, two writers or a revocation that takes time to reach another machine.

I've added both exercises to the SQLite download above. I find it useful to read the two rules side by side. Reusing an approval is the bug in the first one. In the second it's a feature until somebody takes it away.

## The pass that came in late

I used to think I'd be safe if I always showed the latest result. Then I had to decide which column to sort by.

Imagine a worker starts a test on Monday morning. Its connection drops, so we start a second attempt. Attempt two fails. The first worker comes back online with a perfectly legitimate pass. If I put the newest arrival at the top of the page, the job has just turned green while everybody was at lunch.

<figure data-plate="attempts"><figcaption>Attempt two finishes first. Both results belong in the history. Only one belongs on the decision I'm making about the retry.</figcaption></figure>

I made seven short histories, including an empty one and a worker that was interrupted. Taking the last arrival gave the expected result in five. Taking the highest attempt number present gave it in all seven.

I want to be painfully precise about that second sentence. The code can only see the rows I gave it. If I start attempt three and lose the only record of it, the highest number present is still two. In a real system I'd want the scheduler to tell the verifier which attempt it had issued. That's a different piece of information from anything the workers can send back.

There are two useful answers to “Did the test pass?” in that example. Yes, on attempt one. No, on the retry. Throwing away the first result would also throw away a fairly interesting clue about the test.

## The test nobody could find

There was a separate problem with asking a reviewer to settle a question from a long conversation. Sometimes the answer had been recorded perfectly well and never reached the reviewer.

On December 11 we put a test result at position twenty, counting from zero. We ran local processes that finished successfully or failed without writing anything to standard output. We supplied the surrounding traffic and the revision labels ourselves. In the short history there were 24 entries. In the noisy one there were a hundred, with long stretches of filler and several earlier failures.

The first way of making a shorter history gave space to tool headers, the tail of the conversation and the neighbours of errors. Then it went back to the beginning and took what would fit. It's a reasonable set of priorities if I'm trying to help somebody debug a failure.

Here's how often the reviewer could still see the result for the right revision.

| History | Successful result visible | Failed result visible |
|---|---:|---:|
| Short | 20/20 | 20/20 |
| Noisy | 0/20 | 19/20 |
| Noisy, with space reserved for the result | 20/20 | 20/20 |

The successful test had done absolutely everything I'd asked of it, including keeping quiet. That made it a particularly easy thing to throw away.

We tried taking the last result from the verification tool that had the right revision, an explicit outcome and an exit status. An old result and a record without a usable outcome stayed out in both versions. This was a small model of how we might select evidence. We didn't measure how often a reviewer in Alp makes the wrong decision.

It also explains why I want the attempt number on that record. I can now deliver a beautifully preserved result from the wrong attempt to the top of somebody's screen.

## If I can afford two more tests

The third experiment started from an awkward question about green builds. Suppose I took a requirement out of the implementation. Which test would notice?

In the December 13 notebook we had five small ways to change the behaviour without breaking the ordinary tests. We used those faults to choose a pair of extra tests. Then we put the pair away and tried it on fourteen separate variations. We spent the same two tests on a pair chosen by hand.

| Pair | Variations caught |
|---|---:|
| Chosen by hand | 9 of 14 |
| Average across the available pairs | 9.42 of 14 |
| Chosen using the five faults | 13 of 14 |

I don't think I'd remember this experiment if it had ended at fourteen. The one that got through was a late retry on its own.

Four of the fourteen used a mechanism we hadn't used to select the tests. We caught three of those. That leaves ten out of ten on the more familiar variations. I find the split much easier to reason about than a single percentage. If I add another hundred ways of spelling the familiar cases, I can improve the headline without learning a thing about the retry.

I'd keep a small envelope of failures from somebody else's team for the next round. Let them open it after I've chosen my tests.

## I gave the checker a bad input

For the fourth experiment I could get out of the simulator. Git is quite happy to run a pre-push hook in a disposable repository without sending a commit anywhere.

We gave a small hook a page record with a price in its title. The fixture had a rule against inserting thousands separators in that field. I ran a clean candidate, changed `12500000` to `12,500,000` and ran the same hook again. I wanted to see the title rule reject the change. A broken dependency that took the whole process down would give me a red run too.

On eight deliberately chosen cases the exit code got two verdicts right. Reading the stages as well got five. Pairing a clean pass with a specific bad input got seven.

The eighth hook was very good at catching my comma. It also let a page keep a canonical URL when I switched on `noindex`, which violated a second rule in the fixture. Nothing about a comma in a price could have told me that.

I wrote up [the hook, the eight cases and the second probe](/exit-zero-evidence-missing.html) separately. It takes rather longer to explain why the eighth one matters than it takes to run the whole thing.

## Can I afford to check the answer twice?

A separate replay exercise in the notebook had an eighty-step job. We kept a checkpoint and ran just the work needed to reproduce the outcome under investigation. With a valid checkpoint we reached the same final state in 62 steps. In four examples with invalid checkpoints we saved nothing.

I left the cost of making the checkpoint out of that measurement. There's no basis for claiming a 22.5% reduction in the cost of running agents. All I can account for is eighteen steps we didn't repeat in one simulation.

Think of a test that starts with a database populated from a snapshot. The snapshot saves me ten minutes every morning. On Friday somebody changes the import script. For the first bug I investigate on Friday, that ten-minute import might be the most valuable part of the test. I'd quite like to know what went into the snapshot before I skip it.

The same question comes up with a review of a branch. I want the decision to travel with the commit that somebody reviewed. If I can change the commit and keep the decision, I've built a very fast way of reviewing Thursday's code.

## What I'd put on the card

In [the twenty-worker exercise](/what-happens-when-you-manage-20-ai-agents.html) I made the last worker say it had finished while the URL it gave me was still returning 503. There was a good place in the interface for the worker's message. There was also a good place for the result of the HTTP check.

I'd make room for one more line. Here's the version I'd like to see on the staging job.

```text
Requested     Staging only
Reported      Staging and demo
Observed      Writes to staging and demo
Decision      Reject the demo write
```

If the report and the journal agree, I don't need another paragraph about how confidently the agent checked its work. I need a link to the demo copy and a way to find out who saw it.

These exercises use different fixtures and different definitions of success. I haven't used them to estimate how often a real agent oversteps a request. I'd start by running the extra decision alongside one existing check in Alp. I'd count the good work it held up and send those disagreements to somebody who didn't design the examples.

I especially want to see the first time that person says the agent was right and the request was wrong. That's a perfectly reasonable thing for a colleague to tell me. It just needs a different button from “Done”.
