---
id: "4"
title: "Verbosity in Coding: What Teaching and Translating Taught Me About Readable Code"
excerpt: "How much should you spell out in code? A classroom instruction, a translation and a particularly unhelpful pull request."
homeBlurb: "How teaching and translation reveal when explicit code makes software easier to understand."
author: "William East"
tags:
  - Teaching
  - Web Development
  - Translation
images:
  [
    "https://images.unsplash.com/photo-1524178232363-1fb2b075b655?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
  ]
coverImage: ""
featured: false
publishedAt: 2026-02-19
updatedAt: 2026-08-21
status: published
---

“Be more concise” and “Could you explain that a bit more?” are both perfectly reasonable bits of feedback. Getting the two on the same piece of work is bloody annoying.

I’ve had much the same experience learning to code. Keep it short. Give things descriptive names. Comment your code. If you need a comment, you’ve written bad code.

Teaching gave me a fairly useful way out of that argument.

## What happens when you finish?

Imagine I’ve put a paragraph up on the board and asked a class to translate it in pairs. I give them ten minutes and leave them to it.

Three minutes in, one pair have finished. Now what?

I could spend another five minutes explaining the exercise and still leave those two sitting there. The bit I left out was what I wanted them to do with their translations.

“Once you’ve both finished, pick one sentence you translated differently and try to work out why.”

That’s the part of the lesson I’d be most interested in, and I’d managed to leave it out altogether.

## A little help from Korean

Take a line you might hear at the end of that class.

**수고하셨어요.**

Imagine a teacher saying it as everyone packs up. I might go with “Good work today, everyone.” Now imagine a colleague who’s stayed behind to help me put the room back together. “Thanks for your help” would feel much more natural coming out of my mouth.

Where did “today” come from? Or “help”, for that matter? We were both in the room. We knew what we’d just spent the last hour doing. A reader looking at a line of dialogue on its own has considerably less to go on.

I think about that quite a bit when I’m naming things.

## Who gets to see a pending account?

```js
const visibleUsers = users.filter(
  user => user.isActive || user.status === "pendingReview"
)
```

Fairly readable, I reckon. You can tell me exactly who’s in that list. Would you feel comfortable using it to populate a public directory?

I’d quite like to know who they’re visible **to** first.

```js
// Reviewers need to open an account before they can approve it.
const accountsForAdminReview = users.filter(
  user => user.isActive || user.status === "pendingReview"
)
```

I’ve left the filter alone. The name tells you where the list belongs. The comment tells you what would break if you tidied up the filter by taking the pending accounts out.

I’d happily lose the comment if that rule was already obvious from the surrounding code. I’d hang on to the name.

## An update from August

On a recent project, a colleague and I kept having to send pull requests back for fuller descriptions and clearer names. With a blank description, we’d read through the changes, work out what we thought the author was trying to do, then go and ask whether we’d guessed correctly.

For the example above, I’d be delighted to open a pull request and read this.

“Admins couldn’t approve new accounts because those accounts only appeared after approval. Pending accounts now appear in the admin queue. The public directory still shows active accounts only.”

Now I know where to look. In fact, the first thing I’d check is the public directory.

That’s also the sentence I’d want in front of a coding agent before it touched the filter. I’ll come back to that in the next piece on AI.
