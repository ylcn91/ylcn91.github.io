---
layout: post
draft: true
title: "An Interview That Starts With a Passing Test"
description: "A debugging exercise I’d like to try in an engineering interview. The feature works, the test passes and the candidate can use an AI coding agent."
tags: [hiring, debugging, testing, concurrency]
---

You're looking at an apartment. You tap the heart to save it, then tap again almost immediately to undo it. The heart is empty. You reload the page and the apartment is back on your shortlist.

Here's the test that came with the feature.

1. Open an unsaved listing.
2. Tap the heart and check that it fills in.
3. Tap again and check that it's empty.

It passes.

This is a fictional exercise. I'd give the candidate a small local app and a fake service with two controls. One holds a request just before the service writes it. The other holds a reply after the write. Using a coding assistant is optional.

I want to see what the candidate does after finding a perfectly good bug that doesn't explain the complaint.

## A late reply and a late write

The browser updates the heart immediately. It sends the new state to the service and redraws the heart whenever a reply arrives. For this exercise there's one tab, one signed-in visitor and every request eventually succeeds.

Hold the first reply. The service saves the apartment and then removes it. The reply to the remove arrives first. When the delayed save reply finally gets through, the heart fills back in.

<figure data-plate="reply"><figcaption>Delay the save reply and the browser shows a filled heart. The service has already removed the listing, so reloading clears the heart.</figcaption></figure>

That's a real bug. The person who reported the problem said reloading brought the apartment back.

Now hold the first request instead. The remove reaches the service while there's still nothing to remove. The save arrives last. The apartment is in the database.

<figure data-plate="write"><figcaption>Delay the save request and the service stores the apartment after processing the removal. The listing comes back on reload even if the browser ignores the late reply.</figcaption></figure>

## A test that can break a good fix

Here's a tempting way to reproduce the second failure in a test.

```js
const first = service.holdNextWrite()
ui.tapHeart()
await first.arrived

ui.tapHeart()
await service.waitForWrite("remove")
first.release()
await ui.idle()

assert.equal(await service.isSaved(listing), false)
```

Suppose the candidate allows only one write at a time per listing. The browser remembers the last choice and sends it as soon as the current write completes.

My test waits for the remove before releasing the save. Their code waits for the save before sending the remove. The test hangs.

The test needs to let any ready writes finish, release the save and run the remaining work. Then we can check the heart and read the stored shortlist.

## The second apartment

Hold the save on the first apartment and tap the heart on a second one. If that heart has to wait too, we've just found out how much of the application shares a queue.
