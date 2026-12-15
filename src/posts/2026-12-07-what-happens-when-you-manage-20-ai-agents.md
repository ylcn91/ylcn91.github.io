---
layout: post
title: "What Happens When You Manage 20 AI Agents?"
description: "We tested Dora with twenty assignments, two places to run them and one result to bring back. The most useful part of the test was making the last worker say it was done while its URL returned 503."
tags: [alp, dora, ai-agents, orchestration, verification]
---

The third agent is the interesting one.

The first two get a machine. The third gets a number and a promise. Now lose the reply that contains the number, send the same request again and restart the part of the server that hands out the machines.

How many agents have you hired?

I've been working on Dora, the agent I talk to in [Alp](/alp/) when I want to hand off work. I want to be able to give her twenty things to do, close the laptop and get one useful answer back. I have a fairly good idea how to start twenty processes. It's the bit after I close the laptop that I wanted to test.

## Twenty of what?

On December 7 we added a new kind of machine to Alp's data model. We called it a Job Pod. The idea was to give a job a temporary place of its own to run. What would happen if I had twenty assignments and very little room to do them?

Take a change to the way search works. I can ask for twenty variations on a check. Try the page on a phone, try a saved search, go back to a result after a filter changes. One agent could do the whole list in one conversation. Or I could give each check to a separate worker. On a diagram the second option looks much faster.

Now imagine the first two checks both need to compile the same project. I can start eighteen more conversations and still be waiting for the first build. If the work is mostly waiting on a remote service the arithmetic changes again. This is why I wanted to know at least three numbers before deciding how much parallelism we had. How many requests had we accepted? How many runs could the machines take? How many heavy builds could we start together?

*December 15 update.* We've since built the twenty-worker test. I also went back to the machines that handle our everyday work to get the other numbers. They make quite a good argument for keeping the test small.

## Why I gave them two places to run

In October, [13 to 15 of the 22 pieces of work](/one-agent-for-the-whole-company.html) our company agent was coordinating were waiting on a person. We had an inbox with 291 items and three had been opened. I don't want to build a much faster way of filling that inbox.

So I started with a constraint on the person. One message in, one result back in the same conversation. No one sitting there to retry the third job.

The request in our server test is deliberately boring.

> Check the twenty outputs and give me one verified result.

There are twenty worker assignments. Each has its own URL and an expected response. A final job depends on all twenty and has a check of its own. We give the workspace two execution slots.

This is a controlled test of the scheduler and the code that checks the work. The workers' completions are simulated. A local HTTPS server lets us change what the verifier sees. There's no measurement of twenty models writing production code here.

With twenty free machines I could get quite far without ever having to answer what a queued job actually owns. With two, I have to answer it on the third request.

## I counted the workers three times

I started with the live server and counted the shared worker registrations that were online. Then I grouped them by the process behind each registration. More than half my workers disappeared. A single daemon can register several runtimes, and all of them draw on that daemon's capacity.

I opened the deployment notes and added up the run limits. Then I read the settings on the running processes and added those up. The live total was about 20% higher. I went back to the notes to see which number I should use to estimate how many builds we could start. I needed a different column altogether.

| What I counted | What it tells me |
|---|---|
| Online registrations | How many ways the scheduler can address a worker |
| Run limits, summed once per daemon | An upper bound on concurrent agent runs |
| Slots in the build wrapper | How many heavy builds can go through it at once |

The build slots came to less than half the run limit. Even that comparison has a catch. The wrapper can only regulate commands that go through it. And if all my assignments need the same provider, I can hit its limit while other places on the machine sit empty.

Those are the shared workers we use for day-to-day work. The two-slot test gives temporary machines to jobs in a separate, controlled workspace. The temptation to add the two columns of capacity together is quite strong when you're writing a blog post with 20 in the title.

Our worker notes describe a day when disk space was the limiting factor. The Go build cache had grown to well over a hundred gigabytes, much of it linked test binaries. The worker stopped taking jobs. An agent that has gone quiet, a machine with no free build slot and a machine protecting its last few gigabytes can all look like a spinning circle from my phone.

The disk check in the daemon has two thresholds. Once it pauses, it waits for extra space before starting up again. Otherwise deleting a few files would let the next build start, fill the disk and put us straight back where we were.

## A job before it has a machine

Here's the state just after submission.

| Work | Count | What's holding it up? |
|---|---:|---|
| Workers admitted | 2 | They have the slots |
| Workers waiting | 18 | Capacity |
| Final job waiting | 1 | Twenty pieces of evidence |

<figure data-plate="slots"><figcaption>The first few jobs in the queue. Worker three can start only after the first machine retires.</figcaption></figure>

There are nineteen things waiting. I made a point of counting that last one separately. Give the final job a machine while it waits for the workers and I've spent half my capacity on waiting. Do that twice and it gets very quiet.

A queued job has an owner, an assignment, a way to check the output and an ID. It can have all of that before there's a child conversation or a machine. The server can acknowledge the request with HTTP 202 and tell me which job I have.

In the test we give the third request a key, `third-worker`, and submit it twice. The second response has to give us the same work ID and the same delegation ID. Checking the length of the queue would miss a system that threw away the original and created a replacement.

The key also lets me ask for two genuinely identical jobs. Sometimes I want two independent opinions on the same diff. Deduplicating on the text of the prompt would be an excellent way to get one opinion twice.

## The first worker finishes

We recreate the handler against the same database. Then we let two copies of the scheduling loop look for work.

Worker one finishes its turn. Its machine is still there. If I use "the agent stopped talking" as the signal to start worker three, I can have three machines in a workspace with a limit of two.

We wait for the first worker's machine to retire. Now both scheduling loops have a perfectly good reason to start worker three. The test looks for one dispatch, checks that worker two is still where we left it and makes sure the newcomer got its own storage.

This is where I find a lot of agent engineering ends up. I start with a conversation I'd like to have and spend the afternoon deciding which row in a database two processes are allowed to change.

## The twentieth worker lies

Well, I make it lie. Just before the last worker reports success, the test server starts returning this.

```text
HTTP 503
deploying
```

All twenty workers have finished their turns. Nineteen outputs have passed. I want the last one to stay pending and the final job to stay put.

Then the server comes back with `200` and the expected body. We check the output again. The last worker doesn't need to do its work a second time just because we looked at the URL a little early. Once the check passes and the worker releases the result, the final job can run.

<figure data-plate="receipts"><figcaption>The last URL returns 503. A retry verifies the output without repeating the work.</figcaption></figure>

I like this particular failure because there are two expensive ways to get it wrong. Believe the worker and I may hand somebody a broken result. Run it again and I may pay twice for a perfectly good result.

An HTTP check is a very small promise. I can serve the expected word from a completely broken application. For a code change I'd want the exact commits that went in, the combined commit that came out and the checks that ran against *that* commit. Twenty green branches can make a red build.

## One more trip

There's still a distance between the final job finishing and the person who asked getting an answer. A signal to wake Dora proves that something asked her to look. I want to find the actual reply in the original conversation and be able to trace it back to the final job.

We have a separate observer for the pilot. I ran its thirteen checks against fixtures. One of my favourites feeds it evidence of a wake with no delivery. Another gives it a perfectly good ending after the queue exceeded its limit earlier. Both have to be rejected. A screenshot of the empty queue at the end would look great in either case.

## What ran in a week

For December 8 through 14, Istanbul time, I counted task rows created against shared worker runtimes that I could join back to a chat session. I excluded private channels and side questions. That gave me a little over two thousand rows. Here's the distribution when I looked the next morning, rounded to keep the operational figures approximate.

| State | Share of rows |
|---|---:|
| Completed | About 78% |
| Cancelled | About 14% |
| Failed | About 7% |
| Deferred | Under 1% |

It would be easy to take that first row and say we had a 78% success rate. One request can take a planning turn, a build, a review, another build and a second review. A retry can have a row of its own. A cancelled run may be exactly what I wanted if somebody pushed a newer change while the old review was running.

I'd rather follow one of those changes all the way through. The reviewer checks a particular commit. If the developer pushes again, the old verdict tells me something about a version I'm no longer planning to merge. If the review couldn't start, the worker can try the same revision again. A review that found something wrong has done its job and the change goes back for work. Combining the two into a single "review failed" number would make it surprisingly hard to decide who gets the next turn.

I checked the temporary job records separately. Only a handful had been created over the last few days. That's a useful check on my own headline. I can show a busy set of shared workers and a twenty-worker test. I can't produce a twenty-worker production run by putting the two next to one another.

The live run has more to prove. I'd want to see the first two machines busy while the other eighteen jobs wait, the checks for all twenty outputs and the final one, the machines gone afterwards, and the reply reaching the person who asked. I don't have a live twenty-worker result to publish yet.

The number I'll be watching when I use this for my own work is how many times I had to come back to the conversation to make it move. If it's nineteen, I've built myself a job as a scheduler.
