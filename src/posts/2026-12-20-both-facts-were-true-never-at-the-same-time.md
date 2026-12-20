---
layout: post
title: "Both Facts Were True. Never at the Same Time."
description: "I read a file from a Git checkout and a row from SQLite. Both reads returned exactly the right value. Together they described a release that never existed."
tags: [git, sqlite, consistency, verification, ai-agents]
---

The first time I tried to explain this bug I drew two clocks. Then I spent a little while thinking about how to synchronise them. That would have been a lovely waste of an afternoon.

You can reproduce the problem on one laptop, in one Python process, with a perfectly good clock. You can even tell the writer exactly when to interrupt you.

Read A. Change A to B. Publish the new report. Read the report.

You now have A and the new report. At what point did you have them together?

## Three photographs

Imagine a build input in a Git checkout and a report in a database. I'm going to give each of them two possible values. The file can say A or B. The report can say old or new.

Take a photograph before the writer starts. Take another after it changes the file. Take the last one after it updates the report.

| Photograph | Build input | Report |
|---|---|---|
| Before | A | Old |
| Halfway through | B | Old |
| After | B | New |

My reader has managed to come back with the top left and bottom right entries. There's no photograph with that pair in it.

<figure data-plate="crossing"><figcaption>The vertical line is time. Read A before the file switches to B. Read the new row after the report changes. The two highlighted intervals never overlap.</figcaption></figure>

I can put a source link, a timestamp and a perfectly accurate quotation next to each answer. I can get a second person to check the quotations. If the question is whether the new report covers build A, I'm still in trouble.

In [Two Agents Agree. Both Are Wrong.](/two-agents-agree-both-are-wrong.html) I was worried that the two links might lead back to the same source. This time I'll give you two genuinely different sources. That's how I got into the mess.

## How I got here

On December 19 I'd been looking at a worker that kept reading the same files. Saving a small amount of evidence across turns helped it [finish five of six jobs](/my-agent-forgot-what-it-just-read.html) in a toy exercise. Every read in that version used a fixed commit. I could afford to hang on to the answers.

The next morning the question was how I'd know when to stop hanging on to them.

Suppose I've checked a build input and a report. The next time the worker needs them I could read both again. Or I could look for a cheap sign that something has changed. In a repository I've got the current commit. In the database connection I've got a counter telling me how many changes the connection has made.

The first version of the experiment asked those two questions. Has HEAD moved? Has the value of `total_changes` moved on this connection?

I'm quite fond of both questions. They're very easy to log. If I give them to the person who's about to approve a report, I owe them a little more detail about what the answers mean.

## A very quiet connection

I opened two connections to the same SQLite database. One of them created the table and wrote the row. The other read it. I kept the second connection open while the first one updated the report.

The reader could see the new value. Its change counter was still zero.

<figure data-plate="counters"><figcaption>The writer updates a row and its own counter advances. The connection doing the reading has made no writes of its own.</figcaption></figure>

I used autocommit for this example and finished each read before the next step. There's no long-running read transaction here. The reader is entirely up to date about what it has written. It hasn't written a thing.

The Git half took even less work. Commit a file containing A. Write B to the working copy. Ask Git for the commit again. It's the same commit. A command that opens the file in that directory will see B.

The reverse is annoying too. Commit an edit to a document that has nothing to do with the build. HEAD moves. If I throw away every observation about that build, I may end up doing a lot of perfectly good work again. The same goes for updating an unrelated row on the connection I'm watching.

I'd like to know whether *this* input and *this* report are still good evidence for *this* decision. The new version looked at the file contents and the relevant row. I had a reasonably good feeling about it.

## Ten cases and two observations apiece

The December 20 notebook has ten constructed scenarios with the expected answers written down in advance. Both rules got two observations per decision. One read the two broad indicators. The other read the two items the decision actually depended on.

| Verdict against the expected answer | HEAD and connection counter | File and report row |
|---|---:|---:|
| Correct | 5 | 7 |
| Incorrectly treated as valid | 3 | 2 |
| Asked for unnecessary work | 2 | 0 |
| Couldn't establish the answer | 0 | 1 |

For the unknown case we simulated losing access to the report while the underlying row changed. I wouldn't want to trade the unknown for a pass just to fill in the row.

The more specific reads avoided unnecessary work on the unrelated edits. They also caught the change from the other database connection. There were still two cases where they told me things were fine and I knew they weren't.

The person who made the examples also knew the rules. This wasn't an independent test set. And two observations in each column tells me very little about latency. I can imagine a report that's quite a bit more expensive to fetch than a local counter.

## I like the cases where the worse rule wins

I reran the ten cases with Git and SQLite locally. The totals came out the same. If you only see the totals you miss a particularly instructive swap in the last row.

Here are the decisions. A fresh check is the safe answer whenever the experiment says the earlier evidence has expired. The old result is safe to reuse in the first three rows only.

| What happened since the first check | Broad indicators | Specific reads |
|---|---|---|
| Nothing | Reuse | Reuse |
| Documentation commit | Check again | Reuse |
| Unrelated row updated | Check again | Reuse |
| Uncommitted build edit | Reuse | Check again |
| Report updated | Check again | Check again |
| Document, file and report changed | Check again | Check again |
| Report changed, then access lost | Check again | Unknown |
| Build changed and restored | Reuse | Reuse |
| A different connection updated the report | Reuse | Check again |
| Writer moved between the two reads | Check again | Reuse |

Look at the last line. The broad check is right. For once I'm quite grateful to a counter that can't tell me which row changed.

In the ten-case exercise I'd originally saved a file containing A and a report containing R. Before the next check I changed the report to X using the connection I was monitoring. That was enough to move its counter. The broad check saw the change and asked me to start again.

Here's what the more careful reader saw when it tried to establish that A and R were still good.

```text
                          File     Row
Start of this check         A       X
Read the file               A ←     X
Writer edits the file       B       X
Writer restores the row     B       R
Read the row                B       R ←
```

It reconstructed A and R. I had a saved copy of precisely that pair. A byte-for-byte comparison said I could use it.

There's a small difference between this history and the opening example. A and R *had* existed together when I saved the original evidence. They were never together during the check that was supposed to renew my confidence in them. I used old and new in the opening example to strip away that earlier history. The download prints both experiments separately.

I could make the counter look bad again by changing which connection the writer uses. It was right in that last row for a very particular reason. It happened to be in the room for the first edit.

## The first miss fits in three letters

Two matching file hashes tell me the contents were the same when I read them. They can’t tell me whether a setting stayed unchanged throughout a test. The shortest counterexample is A, B, A.

I read A in the morning. Somebody changes it to B, uses it, then puts A back. I come back in the afternoon and read A again.

<figure data-plate="revision"><figcaption>A comparison of the endpoints sees equality. To decide whether something changed in between I'd need to keep a history.</figcaption></figure>

Whether that's a problem depends on what I promised. If I'm about to run a pure calculation on the bytes I have now, a previous result for exactly those bytes might be fine. If I'm signing off on the claim that nobody touched a setting during a test, the change to B is the entire story.

A hash of the current contents would give me the same answer twice too. I'd like a record of the writes, or a version that advances when they happen, including when somebody puts the old value back.

The second miss is the one in the three photographs. I don't even need a value to come back to its starting point. I just need to get between the reads.

## Try the experiment

The writer always changes the file first and the row second. You can move the whole update before, between or after the two reads. You can also pick which source the reader visits first.

<div data-lab="snapshots" hidden></div>

Leave the update in the middle and reverse the reads. You should get B and old. In the table at the top, that's the middle photograph. The values existed together. Would you ship that combination?

I wouldn't, if the report was supposed to describe the build. Now I've got a pair that existed during an unfinished update. Asking whether it ever existed is a weaker question than asking whether somebody meant to release it.

The browser knows the history because it controls the writer. A real client arriving with two values has no such advantage. To try it with actual files and separate SQLite connections, <a href="/assets/lab/snapshots.py" download>download the local reproduction</a> and run `python3 snapshots.py` with Git installed.

It makes the three photographs in a temporary directory, runs the six possible choices in the panel and checks the result against the photographs. It also changes the file and puts it back. This is a small reconstruction of the timing problems. The second part of the download reruns the ten cases from the notebook.

I quite deliberately avoided threads, sleeps and a fast machine. If a test only fails when I get lucky with the scheduler, I tend to spend the first half of the investigation trying to make it fail again. Here I can stop between the two lines and have lunch.

## The gap on the other side of a write

The same morning we tried a small exercise with an export. I think it's the best argument for putting the decision in the hands of the system that can actually see the thing you care about.

A worker sends a report to a destination. The destination accepts it. The worker saves a checkpoint so that if the job starts again, it can skip the export. Draw a little vertical line between those last two steps. That's where I want to pull the plug.

On restart there's nothing in the worker's notebook about a successful export. If the worker sends again it might make a duplicate. If it decides the first one probably worked, try pulling the plug just before the first send instead. Now I get nothing.

We put a restart in three places and included an uninterrupted run. In one version the destination remembered the operation ID and applied the first request with that ID only. Here are the numbers of copies that ended up at the destination.

| Interruption | Start over | Save progress | Save progress and recognise the ID |
|---|---:|---:|---:|
| None | 1 | 1 | 1 |
| Before sending | 1 | 1 | 1 |
| After acceptance, before saving | 2 | 2 | 1 |
| After saving | 2 | 1 | 1 |

<div data-lab="delivery" hidden></div>

Try the middle interruption and watch the two counters. With the ID in place the worker still sends twice. The destination produces one copy. If I count requests on the network, I can report a failure on the very example where the person receiving the report would tell me it worked.

I used a local state machine for this. The destination remembers the ID for the duration of the exercise. I didn't send anything to a real service. I'd want to know how long it remembers, whether two simultaneous requests can both get in and what it does if I send a different file under the same ID.

I keep coming back to those first three photographs. In one case the reader has to tell me whether two facts ever met. In the other a worker has to tell me whether a request got far enough to matter. A timestamp on the worker's own last successful step leaves a surprisingly large part of both stories out.

## One field I'd add to the report

For a release I'd start by giving the build an identity and asking the producer of the report to carry it all the way through. Make the input immutable under that identity. When the report is ready, publish one record that names the input and the finished report together.

The check I want to write looks roughly like this.

```text
Requested build      B
Input for build       B
Report produced for   B
Publication complete  yes
```

There are plenty of ways to fool a check that simple. If the report generator copies the requested build number before opening a mutable file, it can quite honestly print B on a report it made from C. I'd want the identity to come from what the producer actually read. I'd also want the publication step to distinguish a finished report from the one it was still writing.

The shared publication record is a proposal. I haven't tested that design against the ten cases. I'd start with a second writer and a person who hasn't seen my table. Ask them to change the input between the producer reading it and publishing the report. Try a failed publication. Try reusing an old report after a rollback. Count the useful answers we withhold as well as the wrong ones we let through.

Until then, there's a change I can make to the way I read an agent's answer. When I see two facts with two excellent citations, I can ask one more question.

*Show me the release they belonged to together.*
