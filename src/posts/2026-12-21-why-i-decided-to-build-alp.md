---
layout: post
draft: true
title: "Why I Decided to Build Alp"
description: "By September we had seven agents. To explain why a change was still waiting, I had to match a conversation to a code review and a test report myself."
tags: [alp, code-review, testing, engineering]
---

One of our QA notes from September 8 is about a pull request that needed two previews. The agent saw one come up and started testing.

A preview is a running copy of the application with the proposed change in it. For this job we needed two different builds. The agent had a perfectly good link to one of them.

That note gets pretty close to explaining why I built Alp. It took us a few months to get from wanting help with code review to needing somewhere to keep a fact as small as *this change needs two previews*.

## What I wanted from code review

Some of the pull requests coming into our frontend monorepo at Emlakjet ran to ten thousand changed lines. I remember a few closer to a hundred thousand.

We tried CodeRabbit first. On changes that big, I still needed help finding out what else we might break. The page the engineer had open worked. Somewhere else on the site, another page depended on the same component.

A lot of people come to Emlakjet from a search engine and land straight on a property listing or a page of search results. Core Web Vitals are among the numbers I watch most closely. If a change to the way we load photographs slowed down one of those pages on a phone, a review of the component alone could easily miss it.

I wanted the reviewer to know where to look next.

When we built our own reviewer, one place we looked was the history of the repository. If two files usually changed together and a pull request touched only one, the reviewer had a reason to ask about the other. A correlation in Git makes a good question and a pretty terrible veto.

## How one changed file reached 145 routes

Later we built a tool to plan the tests for a change. It followed imports from the changed files to the pages that might use them. I matched its plans to saved review reports for the same revisions in the frontend repository.

In 32 of the matched plans, exactly one file had changed. Eight of those plans listed at least 100 potentially affected routes. The largest listed 145. That was the reach of the dependency graph. We hadn't found 145 broken pages.

<figure data-plate="reach"><figcaption>Each block represents one of the 32 single-file plans. Twelve mapped to zero routes, twelve to 1–99 and eight to at least 100.</figcaption></figure>

The twelve plans with no routes bothered me for a different reason. The file might have nothing to do with a page, or the graph might have missed a connection. Both possibilities produced the same empty list.

## The queue moved to testing

As we got through reviews, more changes were waiting for someone to try them. In July we counted over nine thousand tests across two applications. We also found browser tests in the repository that the usual pull request pipeline never ran.

For QA we started collecting the ticket, the changes, the available previews and the results of earlier attempts in a brief. Our [review, QA and operations agents](/three-agents-on-one-devbox.html) each had their own records by then. The note about the second preview came out of that work.

Consider what happens if the author pushes a fix while the second build is starting. Both links can open just fine and give the tester two different versions of the change.

<figure data-plate="previews"><figcaption>In this example the pull request moves from A to B. The second target gets B first. Testing the pair has to wait until both targets serve B.</figcaption></figure>

The fact that a preview was ready might be useless in five minutes. The reason we need to check two of them could still be useful in six months.

## Why seven agents needed a shared record

On September 20 we had seven agents working in Buzz. Our assessment that day identified a gap. We could find the original request, the decision and the work that followed in separate places. To explain why something was waiting, I had to work out which records belonged together.

Two days later we started with an internal fork of Multica. The first README described people and coding agents working on the same board. The current one says they work in the same threads.

In December we added a way for an engineer to ask for QA directly on a pull request. Alp opens a thread for that revision and brings the result back to the pull request. The engineer can follow the work without creating a separate ticket.

I can also see QA lessons and review findings going into workspace memory. There's one part I still want to verify. The next time a change needs two previews, I want to see which lesson the agent retrieved and whether it waited for the second build.
