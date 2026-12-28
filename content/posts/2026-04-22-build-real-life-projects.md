---
id: "6"
title: "Build Your Own Solutions"
excerpt: "One of my projects needs to show me more information. The other needs to get out of my way. Playing World of Warcraft helped me work out the difference."
homeBlurb: "Why the most motivating software projects often begin with a personal frustration or hobby."
author: "William East"
tags:
  - Tech
  - Web Dev
  - Programming
images:
  [
    "https://images.unsplash.com/photo-1545665277-5937489579f2?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
  ]
coverImage: ""
featured: false
publishedAt: 2026-04-22
updatedAt: 2026-08-17
status: published
---

You’ve got a full raid, everyone’s happy with the group and somebody asks if they can bring their other character.

Of course you can, mate. Give me a second.

Who else brings that buff?

If you’ve never played World of Warcraft, some characters make everyone around them a little stronger. You can have two people providing the same benefit, in which case losing one of them might be fine. Lose the only person providing it and you’ve just made life a little bit harder for the entire group.

There are quite a few of these to keep track of. I enjoy this game enough to spend my spare time building software for it. Even I draw the line at doing all that in my head.

## A very elaborate way to answer a small question

I built **wowcomps**, a raid planner for the Classic expansions. Pick an expansion and a raid size, drop character specialisations into the grid and you can see which buffs and debuffs the group covers. You can give the slots names as well, which is handy when you’re trying to remember which of your mates is which.

From a web development point of view, dragging a little square into another little square is quite satisfying. You get the positioning right, the square lands where you expect it to and you can spend a thoroughly enjoyable evening fiddling with how it all feels.

Then you come back to our mate who wants to swap characters.

Try taking one of two people providing the same buff out of the group. The buff should still be there. Take the other one out and it should disappear. Put either of them back and it should return.

There’s a lovely little programming problem in there. If I simply cross a buff off a list when someone leaves, I get the first swap wrong. I’d be much happier working out what the group covers from whoever’s currently in it. As a bonus, I’ve just described three tests I actually care about.

I doubt I’d have got that far with a drag-and-drop tutorial. I’d have been quite pleased with the little squares.

## And then there’s Orbit

I’ve spent enough time in Notion and Jira to know how easy it is for me to start tinkering with the way I organise work. This is particularly dangerous when the alternative is getting on with the work.

Orbit is my attempt at a smaller project management tool. Here’s the sort of job I want it to handle.

I’m halfway through something else when I notice the raid planner loses a buff too early. I want to jot down “Remove the second player before hiding the buff”, put it somewhere I’ll see it tomorrow and go back to what I was doing.

Tomorrow morning, can I find it? And does it still make enough sense to get me started?

Reading that back, I’d probably change the task to “Keep the buff until the last player who provides it leaves”. That’s already a fairly useful improvement to my workflow and I haven’t had to build anything.

I find that mildly irritating as someone who’d quite like an excuse to build things.

## Give yourself something to come back to

I use AI quite a bit for this kind of work. Once I’ve got the player swap in mind, I can ask for a few ways to calculate coverage, try one and have it suggest cases I’ve missed. I’m also quite capable of getting it to help me spend all evening building a settings page for Orbit when I could have just rewritten a sentence.

So if you’re stuck for a project, try finishing this sentence the next time something winds you up.

“I wish I could just…”

Build enough to finish the job once. Leave it alone until the next time you need it. That second go is where things get interesting.

If you open it up, swap a character, tell your mate he’s fine to bring his alt and go back to playing WoW, I’d call that a finished project.
