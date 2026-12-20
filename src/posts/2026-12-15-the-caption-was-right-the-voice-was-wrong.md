---
layout: post
title: "The Caption Was Right. The Voice Was Wrong."
description: "Dora read a different percentage from the one on screen. Debugging a voice agent took us from tiny decimals to a 12.47-second wait, an interrupted answer and a call that outlived its server."
tags: [alp, dora, voice-agents, audio, verification]
---

On December 14 we asked Dora a question over a voice call. The answer on the screen was right. The answer coming out of the speaker was wrong.

We asked again. She put the decimal point in a different place.

If I'd reviewed the transcript of that call, I'd have passed it.

## Try saying this out loud

Dora is the agent I talk to in [Alp](/alp/). I can ask her to check a system, carry on talking while the check runs and ask a follow-up when the result comes back. On this call we were asking about a particular HTTP error as a percentage of external requests.

Here's a smaller example with invented traffic numbers. Three requests out of five million.

```text
3 / 5,000,000 × 100 = 0.00006%
```

Read that to someone, take the screen away and ask them to write down what they heard.

Now try "sixty millionths of one percent."

I prefer "three requests out of five million." It gives me a much better feel for the size of the problem. But if I specifically ask for the percentage I think I'm entitled to all the zeroes.

We used to compare the text we got back from the voice provider with the answer we wanted spoken. This is a surprisingly good test of whether two strings agree. It missed the thing that went wrong on the call.

For small percentages we now write the scale into the words we ask Dora to say. We check the number and the unit together. One of our tests even feeds back the correct decimal in the form we've decided is too easy to mispronounce. We expect a retry with the scale spelled out.

That still leaves me with a pair of headphones and a job to do before I'd sign off on the fix.

## Count to twenty

We had an easier way to hear the difference. In another English call that day the written answer counted all the way to twenty. The audio stopped in the middle of nine.

There was no difficult number to pronounce. We had simply thrown away the end of the recording.

The server was estimating how much audio it could play from the amount of text it had. A fast speaker fits a lot of words into a second. A slow count, with a little air between the numbers, is a fairly brutal test of that assumption. Of a 21.080-second answer, the server discarded 12.693 seconds. There was no rejected claim to find in the logs. Our safety check could be happy with every word and the caller could still lose more than half of them.

<figure data-plate="tape"><figcaption>A silent reconstruction at a faster pace. The caption reached twenty. The audio stopped during nine. The waveform is illustrative.</figcaption></figure>

We replayed the case locally in Chromium with a controlled provider.

| Where we counted | What we got |
|---|---:|
| Bytes sent by the original server | 402,566 |
| Bytes sent after the change | 1,011,840 |
| Mono samples that finished playing in Web Audio | 505,920 |

The last row is my favourite. At two bytes per sample, every byte in the second row is accounted for. At 24,000 samples a second, those samples give me the 21.08 seconds I started with. I can do the whole check on the back of an envelope.

I still have to listen for the decimal point. A recording of Dora saying the wrong number can have exactly the right length.

## Which requests?

We'd already had a different problem with the same sort of question. An error rate at the edge included internal cache lookups. Dora repeated it as the rate for traffic coming from outside.

She could have read every digit of that answer perfectly.

So the check has to carry a little more information than the number. Which site did we look at? Which time window? External requests or everything? All server errors or just 504s? How many requests went into the calculation?

That's straightforward until the next question is two words long.

> What percentage?

Imagine I've asked for two sites, one has replied, the other check is still running and I interrupt Dora halfway through the first answer. By the time my question gets transcribed, the second result has arrived.

"Use the latest result" makes the answer depend on how quickly I speak.

We keep the question with the sample it refers to. We exercise the follow-up after an interruption, change the site, change the status code and let the sample expire while the reply is playing. A result for all 5xx errors can't fill in for a count of 504s. If the sample still fits, there's no reason to send another agent off to collect it again.

## Twelve seconds of silence

In one English call **12.47 seconds** passed between the written report arriving and the first sound of the reply. That's one observation. It's also long enough to ask "are you still there?" and give a voice agent a second problem.

Our test provider was very helpful. It told us where the words fell in the audio. With timing information we could check a complete sentence and start playing it while the rest was being made.

On the calls that exposed the delay, the provider left those timings out. We'd put the count, the source, the time window and the percentage behind the same check. Generating the audio took roughly as long as saying it. We were making the caller wait for the end of a fairly long answer before hearing the beginning.

We split the answer where a caller might reasonably interrupt. Give the short, checked count with its attribution first. Follow it with the details they asked for in the same turn. If three errors is all I needed to hear, I can stop her there.

One of our regression tests now makes twelve seconds of audio with a simulated provider and a virtual clock. Another drops spaces between words, something the real provider did and our polite fake didn't. I can run those tests quickly. I still need a real call to find out how long a person waits today.

## Three clocks and a very patient caller

I went back through the measurements because I'd almost put several numbers on the same chart. Here are three of them, with the part I'd left off the axis.

| Start the clock | Stop it | Elapsed |
|---|---|---:|
| A written report reaches a thread | The first sound of that answer | 12.47 s |
| A first audio packet reaches the server in a different call | The caller gets audio | 14.72 s |
| The caller finishes speaking in a local browser trial | Playback of the short result starts | 5.33 s |

The browser trial used the real speech provider with synthetic service data. In that trial a follow-up that needed a correction took 17.76 seconds. In the next trial the shorter answer about which system we'd checked took 3.99 seconds with no correction. I'd love to subtract those last two and tell you how much faster we made it. They were different turns, and one of them had to be said again.

There's an even odder pair of numbers in the twelve-second regression test. The first packet waits zero milliseconds in the relay. The provider takes 750 milliseconds to start. Both are true. We advance a virtual clock by three quarters of a second before sending any audio. Then we emit 120 packets, 100 milliseconds apart, and check when each one reaches the client. If I reported just the zero, I'd be giving our voice agent credit for speaking before it had made a sound.

That test asks for a story in Turkish. I can let a story start while the provider is still figuring out how it ends. Try the same trick with "approve this card" and the first words out of the speaker could be "I've approved it." There's a separate test that feeds exactly that sort of claim into the stream. We check both that the claim didn't reach the listener and that no decision was recorded.

The reverse race is quite unpleasant too. In one check Dora said she couldn't verify the service. The written report arrived 3.646 seconds later. If I were sitting next to somebody waiting for a command to finish, I'd say "it's still running." To let Dora say that, we need to keep the question, the running job and the eventual reply together even after the first conversational turn is over.

## I moved the call

A written answer can sit in a thread until I open it. There's a stretch of time in a call when the server has sent the answer, my device has scheduled the audio and I haven't heard a word of it.

Move the call to another device in that interval. Should Dora repeat herself?

| Last thing we know | What I'd let the next device assume |
|---|---|
| The report arrived | We have something to say |
| The client scheduled audio | Playback might still be ahead of us |
| The caller cut in | The answer may be incomplete |
| The client confirmed playback finished | We can move on from that reply |

<figure data-plate="relay"><figcaption>The device schedules audio before it confirms playback. A handoff between the two leaves the answer in doubt.</figcaption></figure>

Even the last one can't tell us whether my headphones were on.

We had a rather good demonstration of how much of a call lived in the wrong place. A server change left a call summary without its transcript or charge. The process that ended the call wasn't the one that had the running totals in memory. Saving everything on a nice orderly hangup works beautifully if you always get a nice orderly hangup.

We now save progress during the call. The recovery tests distinguish a late playback confirmation from a timeout and an interruption. If a device takes over with a result still to be spoken, we have to check that it's still current and that the caller can still receive it.

The detail I hadn't expected to care about was the last heartbeat. When a new connection takes over, the database gives it a newer timestamp. Even if the clock has stepped backwards, we advance at least one microsecond past the old value. The old process has to present the value it was given to write progress. Once the new one has taken over, that comparison fails.

Now try hanging up *without* a takeover. The call can be marked ended while the last words are still on their way to storage. Rejecting all writes to an ended call loses those words. We let the process that still holds the last heartbeat finish its work once. That's a different case from letting an old process write over a newer conversation.

## How many calls did we have to learn from?

I counted bot call records on the live system for the first fourteen days of December, Istanbul time. I used the connection and end times, turn counters and links to tasks. I didn't read the transcripts.

I found around fifty records. All had a connection time and an end time. The median recorded duration was just under a minute. Roughly nine in ten had at least one recorded turn. About a third had a task attached. A few pointed back to another call through a transfer.

That's why I'm counting records. A transfer can give me another record for the same conversation. A connected call with zero turns could be a quick hangup or a gap in our accounting. And if you wanted to know how many of those people heard the right percentage, the answer isn't in any of those columns.

The incident reports and the replays above let me explain particular failures. Those call records don't let me estimate how often they happen. I'd like to keep the simple count-to-twenty call in the acceptance run even when we have thousands of calls to look at. It's wonderfully easy to grade.

## How I'd review the next call

I'd put two people on it. Give one the report and the captions. Give the other one headphones and turn their screen around. Ask both to write down the site, the error count and the percentage. Then try it in Turkish and English, interrupt halfway through and move the call.

I've spent a lot of time this year trying to get agents to [show me the evidence](/i-gave-my-company-a-brain-then-i-tested-it.html) for an answer. On this call I had it. I could see the right number the whole time.

Next time I'm going to close my eyes.
