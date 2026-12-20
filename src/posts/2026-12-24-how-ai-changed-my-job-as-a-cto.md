---
layout: post
draft: true
title: "How AI Changed My Job as a CTO"
description: "AI writes all my code now. I do much, much more engineering work."
tags: [engineering-leadership, performance, ai-agents]
---

I used to let a lot of questions go unanswered.

Take a slow listing page on Emlakjet. I want to know how it behaves on a phone, whether the same thing happens on a page with very few photographs and how much of the delay disappears if we turn off third-party scripts.

By the time I've finished asking, I've given somebody a fair amount of work. And I'm the CTO. The engineer has to figure out whether to put down the thing I asked them to finish yesterday.

These days I can run the comparison with an agent. If the result looks odd I can spend the afternoon trying to understand it. Either way, I know whose afternoon I've spent.

## What I did with the time

In September I wrote about [how our agents review pull requests and test changes](/three-agents-on-one-devbox.html). By the time I woke up, an agent had read our production dashboards. I read the recap and decided which problems to investigate. I was reading fewer diffs and clicking through fewer previews.

What I left out was how many more investigations I could start myself.

In October we were working on how quickly the site responded to taps. An agent reported that opening the photo gallery had got five times faster. The change wasn't even aimed at the gallery. I opened the next table and found a slower time for the very same tap.

I asked the agent to explain how it had calculated both results.

## What the gallery timer measured

The summary counted the first sign of a response to the tap. We'd got very good at showing people a grey rectangle.

With third-party scripts blocked, the gallery itself took 1,070 ms to open, up from 375 ms. The loading screen was appearing sooner. We reverted the change before it reached users.

That decision was easy once I knew what was on the phone when the timer stopped. I didn't need another run.

## Who uses the click data?

In [the same performance investigation](/too-good-to-be-true.html), delaying some vendor tags improved PageSpeed by six to ten points on listing pages in our tests. Analytics was still running.

Consider someone who lands on a listing, taps the phone number immediately and leaves. If a tag only starts listening after that tap, the person can make the call and the visit can look like it went nowhere.

We hadn't established that we'd lose that event. I could ask an agent to record which events arrived as we changed the timing. Marketing could tell me which numbers they used to make decisions. The person who owned the tag manager could tell me which tags supplied them.

The report still has that recommendation in it. I had enough information to revert the gallery change. For the tags, the next person I needed to talk to was the one using the click data.
