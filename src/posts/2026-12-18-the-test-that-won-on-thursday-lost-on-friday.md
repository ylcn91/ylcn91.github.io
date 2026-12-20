---
layout: post
title: "The Test That Won on Thursday Lost on Friday"
description: "On Thursday a rule that followed the Git diff got twelve decisions out of twelve right. On Friday a different rule caught more faults. I went back to see what we'd given the horses to run on."
tags: [testing, git, verification, ai-agents]
---

If you gave me a pull request and enough time to run one more check, I'd have given you a fairly confident answer on Thursday evening.

Look at the diff. Test the thing that changed.

By Friday I had a small collection of examples where that was an excellent way to miss the bug.

The irritating part was that I could still run Thursday's experiment and get a perfect score. I hadn't fixed a mistake in the script. I'd changed what I was asking the script to find.

## The price of another check

In [Exit Zero, Evidence Missing](/exit-zero-evidence-missing.html) I made a little Git hook reject a page with two commas in its title. A clean page passed. The same page with the commas in the wrong place failed for the reason I'd written down in advance.

There was a second rule in the hook. It concerned a canonical link and a setting called noindex. I could take that rule out entirely and my two runs would still give me a beautiful demonstration of the first rule.

On Wednesday I tried a smaller shell version of the same idea. I replaced the page with two lines, `title=OK` and `canonical=OK`. I could change either value to BAD. I also changed the question to a yes or no. Would I approve the whole check?

There were eight cases again, including two good copies and a working tree with an extra file. Reading the stages and checking the snapshot got five decisions right. Adding the title fault got seven. Trying both faults got eight, at the price of another run.

Those first two scores happen to match the ones in the earlier article. The fixtures are different. In particular, the earlier checker could tell me it didn't know what ran. Here I'd already decided to count anything short of a demonstrated pass as a refusal.

The third run bothered me. A lot of things I've tried with agents improve when I let them do more work. I wanted to keep the bill at two calls and find out whether I could spend the second one a little better.

## Wednesday, December 16

Start with the ordinary input. If that passes, make one deliberate mistake in a separate copy. See whether the hook rejects it at the right stage for the right reason.

I had two ways of picking the mistake. One always changed the title. The other looked at the requirement for the job. If somebody had asked for a change to the way we handled canonical links, that was the field I'd try to break.

<figure data-plate="probe"><figcaption>The clean run uses half the budget. The remaining run can challenge the title or the link rule. A pass on one leaves the other open.</figcaption></figure>

We used nine new cases. The harness ran both probes to score the alternatives. Each strategy could use the clean run and one probe. That was the decision budget. The full comparison took more calls.

| Two runs per case | Always try the title | Pick by requirement |
|---|---:|---:|
| Correct verdicts | 6 of 9 | 7 of 9 |
| Incorrect approvals | 3 | 1 |
| Valid approvals retained | 3 | 2 |

I would have liked to report just the middle row. That's the one I was hoping to improve. The bottom row is the one I had to explain.

One job had two requirements. Both were implemented correctly. My second run had room to challenge one of them. The more careful rule wouldn't approve the whole job on that evidence. I was quite happy with the reason and rather less happy with the idea of getting an extra review request every time a developer did two things at once.

The remaining bad approval was worse. The list of requirements had left the canonical rule out. The checker dutifully went looking for the fault we'd told it to look for. It couldn't tell that the list itself was incomplete.

If the same agent writes the change, chooses the requirements and tells me it has covered all of them, I've got three documents to read and one opinion about what matters.

## Thursday, December 17

A colleague reviewing a change has a rather useful document that costs almost nothing to produce. Git will tell them which files changed. I wanted to see how my idea did against somebody who used it.

We made twelve examples. Eight had a fault and four were sound. Every method got a common smoke check and one more command. One method spent that command on the title, one on the stated intent and one on a check selected from the changed file.

| Second command chosen by | Correct decisions | Faulty changes approved |
|---|---:|---:|
| Fixed title rule | 6 of 12 | 6 |
| Stated intent | 8 of 12 | 4 |
| Changed file | 12 of 12 | 0 |

It took me a minute to see how much information I'd built into that last row. Four files stood for the title, the redirect, the environment and an audit record. The smoke check just asked if all four files existed. They always did. The decision came down to which file the second command opened.

We staged the candidate and used `git diff --cached --name-only`. When the list was empty, the selector fell back to the title. There was a pleasant surprise hiding in there. A sound example wrote the expected value back into a file. There was nothing to stage, and almost any reasonable choice of second check would have got the right answer.

All three let the four sound changes through.

Take a job that says "change the redirect". The fault is in an environment file. The check selected from the request follows the redirect. The one selected from the diff goes straight to the file with the mistake. We had four cases where following the request led us away from the fault.

I like this result because I'd quite happily have spent another week making the description of the job more precise. I could have put the environment file in the description. I'd have been adding information I already had in Git.

Then I went back to the twelve examples. Each had a single changed file. We had already supplied a way to get from the file to its check. If I'd wanted to design a home game for the diff, I wouldn't have done much differently.

## Friday, December 18

Consider an application that builds a sitemap from its routes. I change a redirect. The redirect works. The code that makes the sitemap is untouched. The sitemap now contains a URL we meant to retire.

Which file do I ask Git about?

Friday's exercise gave each strategy two file queries. The commands actually ran. We used `git diff --quiet` on files whose contents represented outcomes we had prepared. The list of changed paths was synthetic. We didn't run a browser, build a sitemap or measure the duration of anyone's test suite.

One strategy always looked in the same places. Another prioritised the paths in the change. The third used the request together with a list of dependencies we had written down before running the cases.

| Where we looked | Regressions found out of 11 |
|---|---:|
| Fixed locations | 4 |
| Changed paths first | 6 |
| Request and known dependencies | 8 |

There was also a clean example. All three left it alone.

<figure data-plate="course"><figcaption>Switch courses on the mechanical race at the top of the page. Thursday counts correct decisions, including clean cases. Friday counts detected regressions. The third horse gets a dependency map on Friday.</figcaption></figure>

I can't subtract six from twelve and tell you how far the diff fell. We've changed the examples, the unit of scoring and what the third strategy knows. The claim I can defend is smaller. The order of the strategies changed when we made room for an effect away from the edited path and gave one strategy information about where to look.

That information has to come from somewhere. On a diagram, an arrow from routes to sitemap takes me about two seconds to draw. Keeping it true six months later, when a different team owns the generator, is a job.

## Run the race backwards

I went through Friday's cases one at a time. There were two jobs, checkout and notification. The map sent the first one to the API and ledger, the second to the API and delivery. The fixed pair always looked at the API and the interface. The path rule took the edited path first, then filled the other place from the API and the interface, skipping duplicates.

Here's the smallest comparison that explains the reversal. Keep the job at checkout. Keep the edit manifest pointing at the interface. Move the bad outcome from one file to another.

| Bad outcome | Fixed pair | Path first | Checkout map |
|---|---|---|---|
| Ledger | Miss | Miss | Find |
| Interface | Find | Find | Miss |

Both of those rows are in the experiment. I can make the map look as good as I like by adding more ledger failures. I can make it look quite daft by adding more interface failures. Before I spend any more time improving the selector, I'd like to know which of the two we actually pay for more often.

The download below now includes Friday's twelve examples as well. I reran the two queries for each strategy on each example, including the second query when the first had already found the fault. That's 72 file comparisons for the table. The methods all left the clean case alone.

## The three we missed

Two failures were visible in the interface. The other went through a connection that wasn't in our list of dependencies. The map had a blind spot very much like the missing requirement on Wednesday.

<figure data-plate="detour"><figcaption>A route can be correct and a consumer can still be wrong. A check on the sitemap won't tell me how the mobile page rendered.</figcaption></figure>

I kept thinking about the two interface failures. If the question is whether a person can still use the page on a phone, I might want to spend my second check opening the thing on a phone. A second file query can be very cheap. So can the third and the fourth. I can spend quite a long time getting cheap answers to the wrong question.

We've been here before. In [a performance exercise](/too-good-to-be-true.html) I had to work out which moment in the life of a photo gallery somebody had decided to call loaded. A faster check of the same moment wouldn't have helped.

## Try the experiment

Here's a smaller exercise I made for the page. You always check the redirect. The second check can look at the title, the environment file selected by a change manifest or the sitemap named in a dependency list.

<div data-lab="selection" hidden></div>

Leave the method alone and move the fault from the environment to the sitemap. Now switch the second check. Finally, pick the mobile layout. I haven't given any of the three methods a way of seeing that file. The sound example and the mobile fault give the checks exactly the same two answers.

The result panel can tell you the difference because you told it where you put the fault. The person looking at the two green checks wouldn't have that luxury.

<a href="/assets/lab/selection.py" download>Download the five-case exercise</a> and run `python3 selection.py` with Git installed. It creates a temporary repository with one file per outcome and runs both queries even when the first one finds a change. It uses a fixed manifest for the path strategy. The first five cases illustrate the selector in the browser. The second part reconstructs Friday's comparison.

## What I'd pay for on Monday

I'd pick a small group of changes with a clear owner and ask a second team to supply the failures. I'd give each strategy the information it could actually get at review time. Freeze the dependency list before anybody sees the new examples. Keep the direct check and spend the other one on a consumer that can fail independently.

Then I'd keep two clocks. On one, count the commands. On the other, record how long a developer had to wait for a useful answer. Two quick reads and a phone test are very different things to find room for between a push and a merge.

I'd log the places where the request and the diff disagree, even on the jobs that pass. I want to know whether the author forgot to mention a second change, whether the mapping has gone stale or whether the code has acquired a dependency that nobody on the team knew about. Each of those gets a different fix.

For now I'd keep the extra decision beside the existing review in Alp. I wouldn't let a horse race in twelve little repositories decide whether somebody can ship.

On Thursday I knew which test to run next. On Friday I had a better question for the person who made the change.

*Where would I see the damage if this file worked exactly as you intended?*
