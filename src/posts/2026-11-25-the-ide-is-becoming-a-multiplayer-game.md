---
layout: post
title: "The IDE Is Becoming a Multiplayer Game"
description: "Two people joined the same thread in Alp and never met on the same branch. An SSH alias split one repository in two. Fixing it left us with a harder question about what two people should share."
tags: [alp, multiplayer, git, developer-tools, ai-agents]
---

On November 20 we tried sharing a coding session in Alp with two people on staging. One of them pushed. The other one carried on working on the old code.

Both could read the conversation.

I like this bug because you could have put the two people in front of a screen, asked them whether they were working together, and got two honest yeses. Git had a more interesting answer.

## Two addresses for one repository

Here are two ways of spelling the remote, with a made-up project name.

```text
https://bitbucket.org/example/catalog.git
git@ssh.bitbucket.org:example/catalog.git
```

We kept the latest commit for each repository in the share. We keyed it by the remote string. A push through the SSH alias gave us a second repository as far as the server was concerned. The entry the owner was following never advanced.

We changed how we identify a repository. The addresses our Git hosts accept for the same project now resolve to one key. We also had to deal with the shares we had already split. When we read one, we fold the entries together and keep the latest recorded head.

That still left the owner on the wrong branch.

The owner had a checkout before inviting the other person. We had been quite careful to tell the agent to stay on its branch. It did.

The useful question turned out to be very small. **Does the owner's checkout contain work the shared branch doesn't have?** For a clean checkout we can ask Git the history part of that question.

```sh
git merge-base --is-ancestor HEAD origin/shared
```

If that succeeds, the shared branch already contains the commit I'm standing on. We can move a clean checkout onto it. If I've made a commit of my own that hasn't made it there, I want Alp to leave it alone.

I tried the history part in a throwaway repository with three empty commits. A is where we started. B is your push to the shared branch. C is a commit I made on a separate branch starting at A.

```text
A ─┬─ B    shared
   └─ C    mine
```

I used a local branch called `shared` for the test and compared each of the three commits with B. Git returned zero for A, zero for B and one for C. All three working trees can be perfectly clean. A check for uncommitted changes alone gives the same answer for the three cases.

There's another catch in that one line of shell. The name `origin/shared` is my local idea of where the remote branch was when I last fetched it. If the fetch failed I might still have a perfectly valid name pointing at yesterday's commit. For the test I want the commit you just pushed written down somewhere outside my checkout. Then I can ask if I actually have it.

<figure data-plate="branch"><figcaption>A is already in the history of B. Switching away from C would leave a local commit behind.</figcaption></figure>

I had been thinking of inviting somebody as a change to the people in a conversation. It can also be a change to the working directory of the person who sent the invitation.

## Two ways to work together

There are two things I might mean when I ask a colleague to join me.

One is "take over here." I've got the failing test down to five lines, I have a meeting, and you know this part of the code better. We share the thread and take turns on one branch. When you push, I need to come back to your work. That was the case we broke on staging.

The other is "can you try it from your end?" I want both of us to carry on. That's the one we call Multiplayer in [Alp](/alp/).

| | Share a thread | Multiplayer |
|---|---|---|
| Who works now? | One person at a time | Several people at once |
| Where do changes go? | One branch | A checkout and branch per agent |
| How do I see your work? | My turn picks up the branch | You share a branch for review |
| Where does my turn run? | My own CLI and machine | My own agent or CLI on a cloud machine |

In both cases I can see what you asked and what came back. In both cases you choose which agents you bring. There's a wrinkle about what those agents can do for each other that I'll come to in a minute.

## What the second player gets

I drew the join sequence as two columns. Try reading the right-hand side first.

| Person who opened the thread | Person who just joined |
|---|---|
| Has a change locally | Can already see the discussion |
| Sends work to the shared branch | Asks an agent to run the failing test |
| Gets a result for each repository | Needs to know which version the test ran on |

The quickest way to close the gap is to hide the conversation until all the repositories are ready. That would annoy me. You could be reading the steps to reproduce the bug while my machine is still sending the work. The thing that needs to wait is your agent's first turn on that work.

There's a test for a joiner who arrives while publication is still running. We tell them the work is on its way. My favourite case is the joiner who gets there *after* the push has failed. The person who started the share might have seen a perfectly good error a minute ago. The new arrival missed it. We have to tell them in their own session that their turns will start from the branch without that change.

Consider a frontend and an API in separate repositories. The frontend push gets through, the API push fails. If I put a single green tick on the conversation, you may spend an hour debugging a response field that's missing because you have yesterday's API. A single red cross throws away something useful too. The frontend branch did arrive. We record the heads for the repositories that made it.

I would like that failure message to be as useful as a colleague leaning over and saying "you've got my UI, wait for the server." It took a fair amount of code to get that sentence right.

## A bug I'd like to play with two people

Take a search page that loses a filter when you hit Back. I'll take the browser. You take the API. This is an example of how I'd split it.

I ask my agent to record the query string on each navigation. You ask yours to replay the requests against the search endpoint. I find that the browser sends two requests. You find that either one, on its own, gives the right answer.

I write a note to everyone.

> Hold on to the first response for two seconds and let the second one finish.

<figure data-plate="requests"><figcaption>One possible reproduction. The browser displays B, then overwrites it when the earlier request A finally returns.</figcaption></figure>

In a team chat that's a perfectly ordinary sentence. In a room full of agents it looks remarkably like a prompt. Which agent did I just ask to change the test? Who pays for that turn?

In Alp, a note to everyone starts zero runs. You can read my suggestion, change it and send it to your agent. On its next turn your agent gets the activity it missed, including my note, quoted as context. Your request is separate. I would still enforce who can start a run in code even if the model were perfect at telling the two apart.

Now your agent can put the reproduction on a branch. A card in the conversation points at the branch, and I can ask my agent to review it. I particularly like that the review request lands in my composer. I can add "try it with the cache warm" before sending it.

The other thing I want to see in that conversation is your failed attempt to reproduce the bug with one request. That finding probably won't survive in the pull request. It saves me a trip through the backend.

## Whose terminal is this?

Open the same thread on two screens and click Terminal on each. Should you get the same terminal?

For the way we work, my answer is no. You should get your session in your folder on your machine. I should get mine. We had to fix the handoff to the terminal so that when one participant left for the CLI and came back, the other person's session pointer stayed where it was.

There's a less obvious version of the same problem with tools. My agent might have access to my mail in a private session. Everyone in a shared thread can read what it writes. We start with those tool servers off in the shared thread. I have to choose which ones my agent can bring.

That's quite a change from [putting agents in the team chat](/the-agents-joined-the-chat.html). There I was mostly worried about which agent should answer. Here two agents can be busy for ten minutes and I want both people to see the work without either of them inheriting the other's machine.

## What I meant by bringing an agent

Even though you can't type a prompt into my agent's session, your agent can ask one I've brought along for a second opinion. That's a separate operation with a fairly specific meaning.

Suppose I've brought a browser agent into the thread. Your agent can ask it to replay the two requests. The replay runs as my turn, on my machine, with the access I gave that agent here. I get a notice. I don't get an approval dialog for every question. My other agents stay out of reach. It's a good reason to think about which agent I add before I click the button.

The request gets an ID immediately. The agent that asked can wait for it, follow up with the same agent, or cancel it. There's a small family of commands behind the card in the thread. Here's how I'd use two of them, with example names.

```sh
alp collab ask --agent Browser "Replay the two requests in reverse order"
alp collab status "$delegation_id" --wait
```

The second command takes the ID returned by the first. I can see which files changed and which steps failed before a retry worked. That's worth quite a bit when the answer is "I can't reproduce it." Did the page load? Did the test fail to start? Did the agent try once and give up? Those are three different afternoons for the person reading the reply.

We limit the chain to two agents deep and won't send a question back to somebody already waiting in that chain. I'd love to say I put deep thought into the ideal size of an engineering team. Mostly I don't want the browser agent waiting for the API agent to finish asking the browser agent a question.

## How many people actually played?

*December 15 update.* I went back to the live database to see whether I could tell a story about adoption. I counted the records still there for November 20 through December 14, using Istanbul dates and leaving the conversations alone.

I found a handful of ordinary thread shares outside private channels and side chats. Most had a repository head recorded. I checked the collaboration rooms separately. I couldn't find one from that period with both a timed Multiplayer session and two distinct participants. In fact, none of the surviving rooms had a second participant on record.

There are several ways to make these numbers sound better. You could count every agent as a player, call every share a multiplayer session or count the staging trial. I'd be measuring something different each time. Rooms can be deleted, too. What I can say from those rows is that I couldn't find a production pair to time. The two people at the start of this piece were on staging.

## The part I'd keep

I don't have a figure for how much faster two people fix a bug this way. I'd like to try a few cross-team bugs and count the time between one person finding a reproduction and the other running it successfully. I'd count the ones where the second person has to ask how to get the branch, too.

For now I have a much cheaper test for a demo. Halfway through, ask the other person to push a change. Then go back to the person who started the session, open their terminal and type `git log -1`.

I'd happily give up the little typing indicator to get that line right.
