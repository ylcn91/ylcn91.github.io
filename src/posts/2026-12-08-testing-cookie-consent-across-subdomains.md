---
layout: post
draft: true
title: "The Cookie Test That Passed Without a Choice"
description: "Our QA agent approved a change to cross-subdomain cookie consent. Its own report said it had never selected a preference."
tags: [qa, browser-testing, ai-agents, cookies]
---

On September 16, our QA agent marked a requirement as satisfied. A visitor's cookie preferences were supposed to carry over from one subdomain to another. This is what the agent recorded in two parts of the same report.

<table>
<caption>September 16 QA report, paraphrased in English</caption>
<thead><tr><th scope="col">Field</th><th scope="col">Finding</th></tr></thead>
<tbody>
<tr><th scope="row">Result</th><td>Satisfied</td></tr>
<tr><th scope="row">Evidence</th><td>No choice was made in the banner, so the transfer between subdomains was never measured.</td></tr>
</tbody>
</table>

The PASS moved the ticket forward. To find out what the agent had skipped, someone had to open the report and read the evidence for that particular requirement.

Two days later, during user acceptance testing, someone opened the site in a private window. The banner didn't appear on the branch under test. The link in the footer didn't open the settings either. They checked another environment and sent the change back.

## Why the automated check missed it

Our layout tests block some third-party requests so widgets don't move the page between screenshots. The consent integration was on that list. The instructions told the agent to block it, and the browser harness could stop the request at the network layer.

That explained a blind spot in our automated checks. It didn't explain why the banner behaved differently in the two environments during the manual check.

We let the integration through for the relevant tests and added a dedicated browser check. We also changed the validator that decides whether a report can move a ticket forward. A required check marked as unmeasured now rules out a PASS, even when the agent has ticked the box next to it.

On September 20 we ran the old verdict through the new validator. It rejected the report. A control report with the required measurements passed.

## How to test whether a cookie preference carried over

There's another way to get a false pass here. Accept the default on the first site. Open the second. The default is selected there too.

The second site could have done that all by itself.

For a test of the transfer, I'd choose a preference on the first subdomain that differs from the default on the second. Then I'd open the second subdomain twice, once in the same browser session and once in a fresh session. Only the original session should show the changed setting.

The fresh browser gets no clicks at all. It tells us what the second site would have done without the first.
