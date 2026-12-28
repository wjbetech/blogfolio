---
id: "7"
title: "The State of Models and Agentic Coding in 2026"
excerpt: "What I’d give a fast model, when I’d pay for a second opinion and why I’d check the RSS feed before approving a change to a blog."
homeBlurb: "A field report on today's models, agentic workflows, and what matters when you're shipping software."
author: "William East"
tags:
  - AI
  - Web Development
images:
  [
    "https://images.unsplash.com/photo-1758626052247-79003b45f802?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
  ]
coverImage: ""
featured: false
publishedAt: 2026-08-22
updatedAt: 2026-08-21
status: published
---

Back in February I promised I’d come back to AI and verbosity. It’s August. A fairly impressive turnaround on a follow-up about saving time.

Here’s a job I could give a coding agent on this very site.

“Hide draft posts from the blog.”

Imagine it comes back a couple of minutes later with a screenshot. There’s the blog, there are all the published posts and the draft’s gone. I can see the line it’s added to filter the list. Looks sensible. I’m half inclined to approve it.

Then I remember I’ve got an RSS feed.

## Which model would you give that job to?

I used to spend an embarrassing amount of time agonising over which model to use. In August 2026, the question I find more useful is how much of the job I’ve already worked out.

If I’ve got a function that selects published posts and I want a few more tests around it, I’ll usually start with a fast, cheaper model. Give it a published post and a draft with the same date. Check that only the published one comes back. I can read that test about as quickly as it can write it.

If I’m trying to work out how a draft could get out into the world in the first place, I’ll spend a little more on a model that’s good at following a problem across files. I want it to show me where the site gets its posts, what gets generated at build time and which bits of the site go looking for content on their own.

There’s a fair chance I’ll end up asking the cheaper model to make the actual edit. By then, somebody’s done the difficult bit of working out where it belongs.

## What can the agent actually see?

Try pasting the component that renders the blog list into a chat and asking for a fix. Filtering the list is a perfectly reasonable answer given what you’ve shown it. You could spend quite a lot of money getting a very good model to give you that answer.

A coding agent working in the repository can follow the imports back to the content loader, search for other places that read posts and run a production build. The software around the model that lets it do all that is often called the harness.

On this site there’s a short note for agents pointing them towards the shared content rules in `src/lib/content.ts`. It also spells out what “draft” means here. A draft should never get a public page, turn up in a listing or slip into the feed, sitemap or structured data.

That little paragraph saves me having to remember the sitemap every time I ask for something to change. You’ll notice I’d already forgotten it at the start of this post.

## Give the draft a ridiculous name

Here’s how I’d check the work. Make a temporary draft called **A Beginner’s Guide to Teaching My Keyboard Korean**. Give it a distinctive slug as well. Add a published post alongside it.

Build the site. Look for both titles and slugs in the public output, open the feed and try the draft URL directly. Check the published post still opens and appears where you’d expect it to.

That last bit matters. I can give you a beautifully draft-free RSS feed in about ten seconds if you’re happy for it to be completely empty.

Then I’d read the changes to the tests. Suppose a test used to check that visiting the draft URL returned a 404. Now it checks that the title is missing from the blog list. Both checks sound vaguely like “drafts are hidden”. Only one catches a reader opening a link to an unpublished article.

I’d want to know what happened to the first test.

## What I’d actually ask for

“Trace every way a post gets published on this site. Show me where the draft rule lives and flag anything that bypasses it. If you find a gap, write a failing test for it, make the smallest fix you can and show me the result for a draft and a published post.”

I’d be quite happy with an answer that said everything was already working, provided I could see how it had been checked.

Back in February I wrote about the work you leave for the next person when you give them a pull request with an empty description. I’ve come to think of a vague instruction to a coding agent as a particularly efficient way of doing that to yourself.

You save thirty seconds at the start. Then you’re sitting there with a perfectly good screenshot of your blog, trying to remember what else you’ve built.
