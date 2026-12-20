---
layout: post
title: "My Agent Forgot What It Just Read"
description: "I gave a worker eight reads to answer a question about two files. It spent all eight reading the right files. The interesting bit was what happened in the space between two calls."
tags: [ai-agents, context, git, verification, orchestration]
---

A. B. A. B. A. B. A. B.

That's the complete reading list of a very unsuccessful worker. Its job was to tell me something about A and B.

It picked the right repository. It went to the right revision. Every call to Git worked. Given a ninth call, I know with reasonable confidence which file it would have opened.

I spent some time thinking about [how to spot an agent going round in circles](/your-agent-is-busy-is-it-making-progress.html). This time I wanted to leave it running and find out if I could get it to finish.

## An agent with a very small desk

Take a pull request that changes a default. The new value is in one file. The condition under which the application uses it is in another. I'd quite like the reviewer to read both before telling me which customers are affected.

Give the reviewer a desk with room for five sheets of paper. Print the first file on four sheets. Now bring over the second file, also four sheets. There's a rule in this office that you have to take a whole file off the desk to make room for another one.

I think you can see where the rest of the morning went.

<figure data-plate="evict"><figcaption>Start with an empty desk. Each read supplies the missing file and evicts the other. After eight calls the worker has seen everything and still holds only B.</figcaption></figure>

This is a particularly silly office. The reviewer has no memory outside the desk, can't put half a file on it and can't answer until the evidence for both parts is in front of them at once. I like it because I can follow the entire failure with my finger.

On December 19 we tried a little program with much the same rules. It called a real local Git repository. The worker was a loop that picked the next piece of missing evidence. I left the model out. It would have been very difficult to tell which part to blame if the model could also decide to look in the wrong place.

## Five jobs finished

We gave both versions of the worker five artificial units of storage and a maximum of eight tool calls per job. One kept the raw records it had read. The other kept a short record of the evidence it had selected. There were six jobs.

| What the worker kept | Finished | Reads on each job it finished |
|---|---:|---:|
| Raw records | 0 of 6 | None finished |
| Short records | 5 of 6 | 2 |

The remaining job, fifth in the original list, needed three pieces of evidence at once. The worker with short records used all eight calls and still didn't finish.

I had two reactions to this. One was that five out of six looked like a fairly good reason to try the idea in Alp. The other was that I'd never seen a more suspiciously well placed number than five units of storage.

So I made a version for this page where you can change it.

## The rule I almost missed

When I opened the December 19 code again, I found something that wasn't in my desk analogy. I had changed two things.

A raw value cost **three** units in that program. A short value cost two. The worker could shorten the rule, the fixture and the receipt. A fourth file stayed raw. That's how the last pair squeezed in at exactly five units.

Then there was this detail. Before saving a raw read, the program threw out the earlier entries it hadn't pinned. Even on a desk the size of a football pitch, the ordinary worker would clear the last raw file away before putting down the next one.

I reran the original rules with twelve units. **Zero out of six** for the raw worker again. I took the same twelve units and gave them to the simpler first-in, first-out version below. All six finished, even with its more expensive four-unit records.

So I can't credit the improvement from zero to five to a shorter representation alone. Part of what I bought was permission for the previous fact to survive the next read. The download prints both sets of results. For the browser I kept one eviction policy in both arms so we can move the size and see what it does by itself.

## What's a unit?

For the reconstruction I charge four units for a full record and two for a short one. The first line of every example file contains the fact I'm going to need. The other three lines are there to get in the way. I can keep the first line and throw away the rest without losing the answer. That's a gift from the author of the test.

The numbers are a price list for this example. I didn't measure bytes, tokens or a model's ability to pick the right line. The program would still charge four units if I replaced the last line with a novel.

<figure data-plate="room"><figcaption>Each outline is one unit. A full record leaves one spare. Two short records leave the same one spare, with both facts still available.</figcaption></figure>

Here's the part of the loop I'd put on a whiteboard. The dictionary remembers the order the records came in.

```python
name = next(n for n in names if n not in held)
held[name] = read_record(name)
while len(held) * cost > capacity:
    del held[next(iter(held))]
```

I check whether all the names are present *after* making room. Move that check up one line and the raw worker suddenly looks very clever. For a moment it has eight units of paper on a five-unit desk.

That's a reasonable objection to the whole exercise. A real program might be able to compare a new result with the previous one while reading it, before either needs to go into the next prompt. If the job is just comparing two strings, I'd do exactly that. I want to know what survives when another turn needs to reason over the evidence.

## Try the experiment

Start at five with short records. Move the capacity up one place. Then switch to full records and see how much room it takes to get the same result.

<div data-lab="retention" hidden></div>

In this reconstruction I put the three-file job last. The strip shows what that sixth job reads. The first five jobs need A and B. Job six needs A, B and C. I fetch the first missing item in list order.

With room for two short records, the sixth worker starts by reading A and B. C pushes A off the desk. A then pushes B off. By the time I ask what happened to C, it's gone too.

<figure data-plate="third"><figcaption>The sixth job is one unit short. At capacity six it can keep all three short records and stop on the third read.</figcaption></figure>

I ran the reconstruction in a temporary repository with a fixed commit and a fresh working set for every job. These are the results of changing the capacity in that version.

| Capacity | Record cost | Jobs finished |
|---:|---:|---:|
| 5 | 4 | 0 of 6 |
| 5 | 2 | 5 of 6 |
| 6 | 2 | 6 of 6 |
| 8 | 4 | 5 of 6 |
| 12 | 4 | 6 of 6 |

<a href="/assets/lab/retention.py" download>Download the reconstruction</a> and run `python3 retention.py` with Git installed. It prints the names of the files it actually read with `git show`. The browser replays the same selection and eviction rules without opening a repository.

At capacity five the raw version spends 48 reads across the six jobs. The short one spends eighteen. Ten of those get five jobs done. The remaining eight all go to the same job. If you only open the history of the most expensive job, you can miss the entire improvement.

## My favourite way to break it

Move the answer to line four.

I've made the short record depend on a very helpful convention. If the program that writes the file changes the format, I can end up keeping a label instead of a result. The download checks the prefix on the first line and will stop if it moves. A much more dangerous change is to leave that first line intact and put an exception on line four.

Imagine a reviewer looking for the default session lifetime.

```text
Default session lifetime is 30 minutes.
Applies to ordinary interactive sessions.
Background workers inherit the project setting.
An explicit per-client policy takes precedence.
```

That last line is rather important if I'm trying to explain what happened to one client. A worker that compresses this to "30 minutes" might finish in two calls and send a perfectly useless answer. I'd rather have the annoying worker that reads the file eight times and tells me it couldn't finish.

That changes what I want to store. For this job I'd keep the name of the setting, the revision, a way to get back to the passage, which kind of session it applies to and what I still need to check. I might discover that the short version costs nearly as much as the original. Fair enough. At least I know what I'm paying for.

## The revision is doing a lot of work

The capacity sweep asks Git for the commit once. Every read names that commit. If somebody moves the branch while I'm away, I'm still reading the same tree.

That's a very pleasant property to have when I'm testing a theory about forgetting. It also leaves out one of the first things I'd want to try on a real agent. Give it the short note from yesterday and put a new commit on the branch. Does it know which part of the answer it can still use?

Earlier in December we tried carrying a small decision record between simulated workers. On 280 constructed decisions a fresh record and an ideal fresh summary both got all 280 right. The median payload went from 2,381 bytes to 401. Switch off the refresh and we got forty incorrect permissions.

I wouldn't combine the numbers from those two exercises. The handoff measured bytes and decisions. The six jobs use imaginary units and count whether the required items fit. They do give me a nice pair of tests to run together. Can the worker keep the evidence long enough to use it? Can it throw it away soon enough to avoid using it tomorrow?

## What I'd keep in the next prompt

In Alp I would start with a read-only comparison on one sort of review. Give the normal worker its usual history. Alongside it, record what a smaller version would have kept after each turn. Keep the existing acceptance decision in charge.

I'd like the person reviewing the experiment to see the original tool result next to the note. Mark the first missing qualification. Try a renamed path, a new head, a tool call still in flight and a result that was only partly returned. Then ask the worker to finish a job that really needs three independent facts.

Count how many times it had to read the same revision again. Count how often we had a newer revision and it should have read it again. I'd put the second number right next to the first one.

There's a very easy way to get the first number down to zero. Tell the worker never to open the file twice. I can think of at least forty reasons to be careful with that idea.
