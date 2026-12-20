---
layout: post
draft: true
title: "What Happens When Engineers Stop Writing Most of the Code?"
description: "An agent can write the feature and the tests before anyone has decided what should happen when a developer sends the same change back to QA."
tags: [engineering, ai-agents, software-development, code-review, testing]
---

On one frontend pull request at Emlakjet, we queued eight rounds of QA and risk review in four hours.

A push opened two jobs. One agent would test the change. Another would work out what else might break. The next push cancelled outstanding work on the previous revision. We had sixteen jobs on the books for that one change, some of which could be cancelled before they even started.

AI writes all the code in my own work now. I can have a second version ready while the first one is still waiting for a test environment. I also happen to be one of the people building the system that has to keep up.

What’s taken me a while to get used to is how early I have to make decisions I used to make in the middle of writing a function.

## A decision buried in a lookup

Take the job we built in Alp to pick up a Jira ticket when it enters Test. It needs to know whether the current revision has already been tested. We keep the result against the commit, so the lookup is straightforward.

Then a developer moves the ticket back into Test without changing the code.

A perfectly plausible implementation would stop at the first matching commit. It could come with a test that moves the ticket out of Test and back in, and asserts that the second run never starts.

That test is right if Jira delivered the same event twice. It’s wrong if the developer deliberately sent the ticket back. Both events can carry the same commit.

There’s a good reason for the developer to send it back. In one of our [earlier QA investigations](/three-agents-on-one-devbox.html), the application image was newer than the fix. The library inside it was older. The agent had to pull the library out of the running application and check the bytecode to find out which code it had actually tested.

You can correct what gets deployed without changing a line on the pull request. The developer needs a way to ask for another look.

## What we put in the tests

Alp checks when the last verdict was issued relative to the latest entry into Test. Here are three cases from the local dispatcher tests, where we control the clock and the queue.

<table>
<caption>One revision, three different decisions when the ticket comes back into Test</caption>
<thead><tr><th scope="col">What happened last time</th><th scope="col">What the dispatcher does</th></tr></thead>
<tbody>
<tr><th scope="row">QA gave a verdict before the ticket came back</th><td>Open one recheck and refer to that result.</td></tr>
<tr><th scope="row">The run stopped without a verdict</th><td>Start a full test. There’s no conclusion to revisit.</td></tr>
<tr><th scope="row">A recheck is already running for this visit</th><td>Leave it alone.</td></tr>
</tbody>
</table>

There’s a separate test for the opposite problem, the developer who keeps pushing. The first revision is eligible immediately. If the dispatcher sees a new revision at minute three and another at minute eight, the ten-minute wait starts over at eight. At minute twelve it still waits. At eighteen the latest revision is eligible. A person can force a run sooner.

The wait belongs to the ticket. In the same test, a different ticket gets the very same revision and can start straight away.

## Who decides what the software should do?

At Emlakjet, people outside engineering can already describe a change in Teams and get a plan back. Once the work starts, an agent can open a pull request. In the first three weeks of [that rollout](/one-agent-for-the-whole-company.html), 21 tasks came out of those conversations and seven had reached a pull request by the time we counted.

Those numbers leave out an important change in how a project starts. The first time an engineer gets involved, there may already be a detailed plan in the hands of the person who asked for the work. It takes some nerve to read a plan everyone likes and point out that it describes two incompatible behaviours.

For the dispatcher, the most useful thing an engineer could bring to that conversation is two ticket histories with the same commit and different expected outcomes. They fit on half a page. I can give them to the agent writing the dispatcher, to QA and to the person who asked for the change. All three can tell me where I’m wrong.

That still leaves plenty of code to read. In our case several dispatchers could send work to the same QA agent. Each counted the jobs it had started itself. Every dispatcher could be under its own limit while the agent they shared had a queue stretching well past its capacity.

The fix needed someone to follow a job far enough to notice where the queues joined. We changed the capacity check to count the work queued and running on the agent.

## How somebody new learns this job

I worry about giving a new engineer a finished patch and asking them to review it. The person who wrote a function the slow way used to run into all its awkward cases on the way through. Reading the finished version, you have to go looking for them. That’s a hard first assignment.

I’d give a new engineer the dispatcher and one failing ticket. Let them use an agent. Give them control of the clock, a second dispatcher and the ability to replace the build under test. Before changing the implementation, have them predict which job will start next. Then run it.

The first wrong prediction gives the two of us somewhere specific to start reading the code together. For example, a perfectly reasonable way to count active jobs was to ask the dispatcher. To see why that fails, the engineer has to find the other dispatchers.

We have a test now that fills the QA agent to capacity and asks for one more job. The assertion checks that the queue stays exactly as long as it was.
