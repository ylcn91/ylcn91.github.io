---
layout: post
draft: true
title: "What I No Longer Hire Engineers For"
description: "I no longer count a backlog of well-specified tickets as a reason to hire. A spreadsheet our customer service team uses is a good example of what would convince me."
tags: [hiring, engineering-management, software-engineering, ai-agents]
---

Of the 297 questions in our customer service spreadsheet, the eighteen without answers tell you the most about the kind of engineer I want to hire.

I can get a coding agent to build a search tool for that spreadsheet. I want an engineer who’ll notice what happens when the search works perfectly and the answer is missing.

## The work I can specify completely

At Emlakjet the customer service team had collected those questions across fourteen sheets. They’d pasted 136 screenshots into the cells. The workbook was 36 MB. The text alone came to 97 KB.

Once we’d decided how the thing should work, the instructions for building it were fairly short. Convert each sheet to Markdown. Give each question an ID that takes a person back to the row. Put the questions in an index. Let the agent read the section it needs. Return the source ID with the answer.

These days I can hand those instructions to a coding agent. Writing them down now makes it look as if somebody handed them to us.

Before we could write them, somebody had to decide who was going to read the answer. We built [the assistant for the customer service team](/the-agents-joined-the-chat.html#temelreis-in-customer-service). A member of staff could see what to tell the customer and, separately, what to do inside the company. Giving the same answer directly to the customer would have been a very different product.

Then there were the blanks. A search can turn up a similar question on the next sheet. The agent can give a beautifully documented answer to the wrong question. We know the file has a gap. The person asking might be on the phone with a customer.

We kept the unanswered questions. The assistant tells the team when an answer is missing and the question goes on a list for the person responsible for the spreadsheet.

If I delete the empty rows in the import, I lose the only place in the file where the team has explicitly recorded a question it still needs to answer.

## How much domain knowledge I expect

I wrote in November that [I can’t hire enough engineers who know the business as well as the code](/beliefs-with-receipts.html). I should be more precise about what I mean by that.

I wouldn’t expect someone applying for a job here to know what a real estate listing in Türkiye has to go through before we can show it to a visitor. We can teach them that. I want to know how they go about finding the part of the process that nobody thought to put in the ticket.

In the spreadsheet example, one way to do that is to sit with the person who edits the file and watch them make a correction.

My first count was wrong because I’d included the header rows. We added a check against the number of filled question cells. The output goes into version control, so when the team sends a new file we can see what changed.

Now consider a perfectly ordinary edit. Someone inserts a row near the top of a sheet. Our source IDs include the row number. The count can be right, the importer can run successfully and a reference in yesterday’s answer can send someone to the wrong row in today’s file.

That’s a thought experiment about the design. I haven’t seen a misdirected reference in the field. We could keep a link to the exact version used for the answer. We could give the questions permanent IDs. Before I asked the team to change how they maintain fourteen sheets, I’d want to know how often anybody goes back to an old answer and what they need when they get there.

I can teach someone the layout of our workbook. Finding out whether a support rep needs the answer as it was yesterday or the policy as it stands today is the skill I want them to bring.

## I still want to see them read code

The same assistant once made 193 tool calls to answer a single question. Its prompt allowed ten searches and seven section reads. We ended up enforcing a smaller budget in a proxy in front of the documentation service.

Suppose someone shows me a patch that adds a counter. I want to see where it gets reset. If the counter belongs to one connection and the agent can open another, I need to know what happens to the limit. If it belongs to the whole process, somebody else’s question might use up my allowance.

That’s the part of a technical interview where I’d like to have the code open between us. We can trace two requests through it. The candidate can use the same tools they’d have at work. I want them to be able to point to the line that makes their explanation true.

That’s the idea behind [an interview that starts with a passing test](/an-interview-that-starts-with-a-passing-test.html). It’s a proposal using a fictional apartment shortlist.

## The junior position

The easiest way to turn this argument into a bad hiring plan is to conclude that everyone we hire should already know how to make these decisions on their own.

Take the importer. I can specify it well enough for an agent to build it now because we already made the mistakes. It would be a good first project for a junior engineer precisely because the person who can tell them they’ve got it wrong works here.

I’d give them the next spreadsheet update. They can run the import with an agent, inspect the diff, pick one answer that changed and follow it back to the person who changed it. A senior engineer can review the code with them. The customer service team can tell them whether they can find the row and use the answer.

That’s a small enough piece of the product for somebody new to own. It also gives them a second encounter with the consequences of their first decision, something a succession of unrelated coding tickets rarely does.

I’d keep the same engineer on the next import. If someone inserts a row, I want the person who chose the ID scheme to see where yesterday’s link goes.
