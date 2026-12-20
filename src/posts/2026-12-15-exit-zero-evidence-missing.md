---
layout: post
title: "Exit Zero, Evidence Missing"
description: "I ran a real Git hook against eight little repositories. Reading the exit status got two verdicts right. Giving the hook a bad input got seven. The eighth one changed what I was willing to claim."
tags: [git, verification, software-testing, ai-agents]
---

I added two commas to a page title and Git refused the change. Excellent.

I turned off the rule I was trying to test, ran the hook on the original page and got a pass. I turned the rule back on and got a pass again.

If that were all the information a coding agent brought me, how would I know which version of the hook I had installed?

## The smallest page I could get away with

I had a specific reason to be interested in the difference. On a website with a lot of pages you can go looking for a title problem and quite easily end up discussing the command somebody ran instead. Was it the hook from this checkout? Did the change fall inside its scope? Did it get as far as the bit that reads the title?

I wanted to be able to answer those questions without a web application, a remote repository or a live deployment. So I reduced the page to three fields in a JSON file.

```json
{
  "title": "Flat 12500000 TL",
  "canonical": "https://example.invalid/a",
  "noindex": false
}
```

The little company that owns this imaginary page has two house rules. The number in the title mustn't have grouping commas. If you mark the page as noindex, you can't keep the canonical URL on it. Those are rules I chose for the experiment. Please don't use this paragraph as SEO advice.

The title change I want the hook to catch looks like this.

```diff
- "title": "Flat 12500000 TL"
+ "title": "Flat 12,500,000 TL"
```

On the little carousel at the top of this page I printed the two commas on a rubber duck. Try adding them, then take the rule away and watch the very same duck sail through.

The canonical stays where it is for the entire experiment. For the second rule I change one boolean.

## Who actually ran the hook?

The download at the end makes a new local repository for each case. It writes an executable pre-push hook, tells Git where to find it, commits a base and then commits the candidate. The hook runs a small Node program against the file in the working tree.

I use `git hook run pre-push`. Git starts a real process. There is no push and no remote. I don't get to make any claims here about what a remote server would have accepted, what a particular developer has installed or which files their CI ran against.

That working tree detail is worth a detour. In a separate Git exercise we committed a file called `a`, changed it, created `b` and staged only `b`. Here are the two perfectly good answers we got to “What changed?”

```text
git diff --cached --name-only     b
git diff --name-only              a
```

An agent looking only at the first list could give me a very accurate account of the next commit. A program opening files in that directory could still be reading the changed version of `a`. That's why I check the working tree in the hook exercise. I don't want the second run to fail because somebody left another experiment lying around.

## The first pass through the machine

The hook announces six stages. The first few are deliberately boring. They give me a way to simulate a check quietly disappearing from the middle of a run. Both of my actual rules live in the stage called contracts.

<figure data-plate="stages"><figcaption>The grouped title should reach contracts and stop there. If types runs afterwards, the fixture didn't follow the rejection path I expected.</figcaption></figure>

I made three readers for the output.

The first reader knows what a shell script often knows. Zero means pass. Anything else means fail. You can make this one very happy by installing a hook that does absolutely nothing.

The second reader also sees the stages in order and the final record. It recognises a skip. To accept a pass it wants the full sequence and a single result saying pass. A hook that exits happily without printing anything now leaves me with an unknown.

The third reader has a question for the second one. *If you think it passed, would the same hook reject this particular mistake?*

Only a clean pass buys a second run. A skipped page stays skipped. An ordinary title failure stays a failure. There's no point injecting my commas into a title that already has them.

## Give it something to reject

For the second run the harness rewrites the candidate commit in its disposable repository. Same parent, different head. It checks that the hook and its Node program haven't changed, that the working tree is clean and that we're still on the same base. Then it asks Git to run the hook again.

I want to see the stages in order up to contracts. I want the process to exit with the rejection code. And I want this particular reason.

```json
{"status":"fail","stage":"contracts","reason":"TITLE_GROUPING"}
```

I made another version of the hook that gets to exactly the same place and rejects the price with `OTHER`. Same exit status. Same sequence of stages. For a person watching red and green lights on a screen, it looks like a very successful experiment.

<figure data-plate="rejection"><figcaption>Both runs reject the changed page. Only one gives me the reason I picked before I ran the experiment.</figcaption></figure>

The reason matters because I've been bitten by tests that started failing for a completely unrelated reason and stayed red after I fixed the thing they were meant to catch. A missing file would be quite capable of protecting us from every bad title we could ever write. It would also protect us from publishing a good one.

## Eight repositories

Before I looked at the results I gave each case a verdict. I needed more words than pass and fail. A skip says the check deliberately declined the job. Unknown means I couldn't establish what ran. Unproven means I saw a normal pass and still couldn't demonstrate the behaviour I was interested in.

| Fixture | Expected | What the title pair said |
|---|---|---|
| Ordinary page and intact hook | Pass | Pass |
| Page outside the check's scope | Skip | Skip |
| Original title already grouped | Fail | Fail |
| Title rule removed | Unproven | Unproven |
| Rejected for another reason | Unproven | Unproven |
| Heading stage missing | Unknown | Unknown |
| Old hook that just exits zero | Unknown | Unknown |
| Canonical rule removed | Unproven | Pass |

<figure data-plate="scores"><figcaption>The exit code gets two verdicts right. Reading the stages gets five. A matched title fault gets seven. Marks show totals, not the order of the cases.</figcaption></figure>

That sounds like a fairly dramatic improvement. I picked the cases. Six of the expected answers are words the first reader doesn't even know how to say. It could have been the world's finest implementation of a two-way decision and still scored at most two out of eight.

I care more about the step from five to seven. The middle reader already knows when a stage is missing. The two extra cases tell me what I buy with another process invocation. I can find a missing rule inside a stage that ran, and I can catch a rejection for the wrong reason.

## Try the experiment

I left the selector on the case I got wrong. Keep the hook exactly as it is and change the fault from the title to the canonical combination. Then try the reverse with the missing title check.

<div data-lab="hook" hidden></div>

The browser runs the decision logic on the fixtures. It doesn't run Git. To do the second half, <a href="/assets/lab/hook.mjs" download>download the standalone harness</a>. I used Node and Git on a machine with a POSIX shell. It needs no packages or network connection.

```sh
node hook.mjs
```

I ran this version twice locally and compared the output files byte for byte. The verdicts matched. Each run started eight original hooks and four title probes. The separate follow-up added two more invocations. The harness also compares what Git returned with the browser calculation on those cases.

## The eighth one was my fault

When I first read the table I wanted to fix the last row by adding another probe. That works. Slide `noindex` from false to true, keep the canonical URL and the broken hook lets the candidate through. The checker correctly withholds a pass for that rule.

I knew which probe to write because I'd already seen the failure. I'm leaving the score at seven.

There's a better objection to my table. If the question had been "can this hook reject a grouped title?", the title probe on the eighth repository would have given me exactly the right answer. I scored it against a broader question about the page checks. I let evidence about one field stand in for two.

Here's the wording I'd use in a review now.

> The installed hook accepted the original page. It rejected the grouped price at contracts with TITLE_GROUPING. We haven't tested the noindex rule.

That's a little longer than “all checks passed”. It's quite a bit shorter than the conversation I'd have after somebody discovered the missing rule.

## A passing test with an empty guest list

*December 20 update.* I tried the same idea with the test runner I used to build this example. I put exactly one test in a file called `check.cjs`. It always throws.

```js
const test = require('node:test')
test('acceptance', () => { throw Error('positive control') })
```

Then I ran it twice, changing just the name I asked for.

```sh
node --test --test-name-pattern '^DoesNotExist$' check.cjs
node --test --test-name-pattern '^acceptance$' check.cjs
```

The first run told me one test had passed. Zero failures. Zero skipped. Exit zero. The line with the tick on it named the **file**. The second run named **acceptance**, printed my exception and exited one.

We saw that in the original run on Node 24.24.0. I repeated it on 26.13.1 and got the same distinction. The little throw is doing quite a lot of work here. Without it I'd have had to take the runner's word for what the green line meant. With it I know that executing that particular body would have made the run fail.

I went back to the label on the hook. “Contracts ran” has exactly the same problem as “check.cjs passed”. Which contract? Which test? I want the name on the receipt to be at least as specific as the thing I asked somebody to check.

## Where I'd spend the extra run

I'd start when a team changes a check, moves it to another runner or replaces the script that installs the hooks. Pick a rule the team actually cares about and a bad example small enough for a reviewer to understand without reading the implementation. Put the example in a separate checkout. Record what should go wrong before you start.

I'd also keep the normal check and the probe together in the report. If the ordinary page failed, the second failure tells me very little. If the implementation changed between runs, I've tested two different machines.

This is still a cooperative test. The same program that performs the check announces its own stages. The fixtures don't establish what a dishonest program could get away with. They do give me a cheap way to notice that a perfectly honest one has stopped doing part of its job.

In [an earlier experiment](/the-agent-said-done-what-did-we-verify.html) I wanted a worker to bring me evidence for the work it claimed. This time I had to bring evidence for the checker. The nicest part is that the example fits in a code review comment.

What do you expect to happen if I put those two commas back?
