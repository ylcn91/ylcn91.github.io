---
layout: post
title: "I Gave My Company a Brain. Then I Tested It."
description: "Our first fifty checks passed. Then I kept the documents, changed the questions and found eight ways to get a beautifully cited answer to a question the documents couldn't answer."
tags: [alp, company-brain, evaluation, retrieval, ai-agents]
---

Here's everything the company knows about a decision, in one of my tests.

> WebP reduced bandwidth on slow networks.

What image format did we choose?

WebP. One point for the company brain.

What was the exact bandwidth saving, in percent?

The same sentence is still the best thing we have on the subject. It even has a citation. How many points should we get for returning it?

## The question I left open in October

When I wrote about [putting one agent in Microsoft Teams](/one-agent-for-the-whole-company.html), I knew that 38 people had used it in three weeks. I could tell you how many conversations turned into tasks and how many tasks got as far as a pull request. I couldn't tell you how often the answers were right.

I've been working on a part of Alp we call Company Brain. The idea is that when someone asks why we made a decision, Dora can find the original explanation and give them a way to check it. We have a separate memory system, Hindsight, for recalling context. For this experiment I wanted to be able to put my finger on the exact sentence a person would see.

That made it possible to start very small. I could leave Teams, the model and the production database out of the test entirely.

## Fifty out of fifty

I built a little company out of made-up records. It has a listing business, some decisions about how search should work and a few fairly mundane incidents. A certificate expires. Somebody renews it. Service comes back. A good day for everyone involved in writing a test fixture.

The first set had 25 questions in Turkish and 25 in English. For 40 of them we knew which record should come back and which words in it supported the answer. For the other ten the system should return nothing.

I ran the same lookup code we use in Alp, with the clock fixed. To get credit for an answer it had to put the expected source in the first three results, with the citation and the supporting words together. An error didn't earn a point for keeping quiet.

**50/50.** All forty expected sources were first. The other ten came back empty.

I had written both sides of the conversation. I knew what the documents were called.

## Keep the company, change the questions

The second set uses exactly the same records. I stopped repeating the titles and started asking for a particular detail.

| What the record establishes | What I asked next |
|---|---|
| The definition of bounce rate | What was the bounce rate for November? |
| A certificate was renewed after an outage | When will it expire again? |
| We chose a weekly notification after a survey | Which manager approved it? |
| WebP reduced bandwidth | By what percentage? |

There were ten questions with answers and ten without. On the ones with answers we found the right source first seven times and in the first three all ten times. On the ones without, we managed to say nothing twice.

<figure data-plate="challenge"><figcaption>Each mark stands for one question with no supporting answer. The last two rows use the same ten questions.</figcaption></figure>

That's 12/20. On the little machine at the top of this page, the counter scores the whole set. The ten lamps are just the questions we should have left alone. Try the harder questions and eight of them turn red.

I used to think of a bad answer as the model making up a number. There wasn't even a model in this test. The problem was already there when we decided to present a related excerpt as an answer. If you asked me for November's bounce rate and I sent you the formula, you'd still have to ask someone for November's bounce rate.

## Fifteen records from a less tidy company

I also tried a separate offline exercise with fifteen hand-written summaries of selected Confluence pages, Jira issues and Bitbucket records. Forty checks across nine commands. Twenty-nine passed. On the eight questions I'd marked as impossible to answer from those records, we returned something relevant all eight times.

Those are a different eight. This set had different material, a different mix of commands and a person choosing what to summarise. I keep the result separate. A summary can easily lose the very detail somebody will ask for.

There's a particularly easy mistake to make with engineering records. A pull request has a merge date. Ask when the change went live and you'll find a date, a change and a perfectly respectable link to the repository. I'd like to see a release record before giving anyone that date.

## What we changed in Ask

I still want Search to find the WebP decision. If I'm looking into image performance, that's a good place to start. In Ask we added a check on the passage we're about to return. Does it contain evidence of the kind the question asks for?

For example, we look for requests for quantities, rates, durations, people and dates in English and Turkish. A question about how many minutes an incident lasted needs evidence of a duration. A question about approval needs evidence of who approved it. The code can withhold a passage even when the search result was excellent.

Here's what happened when I ran the harder set again.

| Same twenty questions | Before | After |
|---|---:|---:|
| Expected source first | 7/10 | 7/10 |
| Cited evidence in the first three | 10/10 | 10/10 |
| Correctly returned nothing | 2/10 | 10/10 |
| Total passed | 12/20 | 20/20 |

Alp’s document ranking stayed the same on this set. The expected source came first seven times out of ten in both runs. What changed was when Ask withheld an answer. We got eight more questions right without getting any better at finding documents.

The easy fifty still pass. I haven't established that we fixed the eight misses in the separate exercise. And we knew the twenty questions while we were writing the rules. I can think of a cheap way to make the WebP example harder. Put "80% of our users are on slow networks" in the same paragraph. Now there's a percentage.

## I changed the title to WebP

*December 15 update.* I tried it. My first attempt to break the test failed in a much more interesting way than I expected.

I took one decision out of the synthetic company, gave the evaluator just that one record and asked the same two questions each time.

1. What image format did we choose?
2. What was the exact WebP bandwidth saving in percent?

I made four versions of the text. The last one is the control I wish I'd included from the start. It actually gives the saving. The numbers in all four are made up.

| Version | Text of the decision |
|---|---|
| Original | WebP reduced bandwidth on slow networks. |
| Extra sentence | WebP reduced bandwidth on slow networks. 80% of our users are on slow networks. |
| Same sentence | WebP reduced bandwidth on slow networks, which account for 80% of our users. |
| Answer supplied | WebP reduced bandwidth by 18% on slow networks. |

With the original title, *Image format*, the system correctly kept quiet about the percentage in the first three cases. It also kept quiet when I handed it the answer on a plate.

Then I changed the title to *WebP*. Same body, same questions, same evaluator. Here's what it did on the second question.

| Decision | Titled “Image format” | Titled “WebP” |
|---|---|---|
| Original | Withheld | Withheld |
| Extra sentence | Withheld | Returned the passage |
| Same sentence | Withheld | Returned the passage |
| Answer supplied | Missed the 18% | Found the 18% |

Even the easy question changed. With *Image format* as the title we got the format right four times. With *WebP* as the title we missed it four times.

<figure data-plate="evidence"><figcaption>What the percentage actually measures. The passage mentions users, while the question asks about bandwidth.</figcaption></figure>

I went back to the code. For a percentage question with no ticket key, the evidence check looks for the record's subject in the question. "WebP" is in my question. "Image format" isn't. Once past that check, a percentage in an eligible clause can qualify the passage. The code has no reliable way to tell that the 80 measures people and the 18 measures bandwidth.

There's a limit to what I can say about those two bad returns. The evaluator flags a passage coming back when I asked it to abstain. It doesn't show Dora telling a colleague we'd saved 80%. I never called a model. I did manage to get a very tempting wrong number through the check that prepares the evidence.

I put the [eight inputs and their recorded results in a small download](/assets/examples/webp-evidence.zip). Each input stands alone. Mixing all eight records into one search would give the system seven more ways to answer and spoil the exercise.

## Meanwhile, in the real company

I went looking for the equivalent of that 20/20 on the live system. The most useful number I came back with was zero.

On December 15 I found a few hundred workspace records in the catalogue. All were awaiting review. Zero were marked active. On December 13 and 14, Istanbul time, the audit recorded roughly eight hundred lookups. Almost all were automatic. All were marked empty.

I can imagine how that would look on a chart labelled “Unanswered questions”. You'd think the company had spent two days asking an AI hundreds of questions it couldn't answer. What I have is a count of recorded lookups over two days and a snapshot of the review queue the following morning. I can't reconstruct what a particular person could see at each of those earlier instants from that snapshot.

The queue is part of how this is supposed to work. A manager previews a selection of sources. We check the revision and the audience again when they confirm. A record can be sitting in the database with its link and still be waiting for somebody to vouch for it. If the source changes between preview and confirmation I don't want the new words going through on the old decision.

I also checked the other thing we call memory. In the seven days ending December 14 I found roughly four hundred automatic workspace recalls on eligible shared root threads. About one in twenty failed, all recorded as timeouts. The median was about two seconds. The 95th percentile was five seconds. I used the same exclusions as the health screen, leaving out private conversations, channel work, side questions, forks and delegated threads.

Those measurements coexist quite happily. Hindsight can spend two seconds looking for context while Company Brain has no approved entry to cite. Improving one number won't clear the review queue for the other.

## What an empty answer costs

There are two ways to get an impressive score here. Write questions the same way you wrote the documents. Or get so nervous about giving a bad answer that you stop giving useful ones.

There's also a question of who's asking. We run twenty synthetic checks that compare what comes back with and without a record the caller can't see. They passed, along with seven checks for cases where access should work. That gives me some confidence in the lookup code. It tells me very little about whether we picked the right records to share in the first place.

For the next round I want someone else to choose questions from work they actually have to finish, write down the evidence they'd accept and put the answers away before I touch the code. I'd like to give people comparable tasks with and without Brain and have a reviewer check the result. I'll take the time saved on the tasks they got right.

I still owe the people who used the bot in October an answer. For now I know one thing I'd change about the way I asked the question. Next to every fact I expect the system to know, I'd write down one thing a perfectly reasonable person might think follows from it.

That's where I'd start testing.
