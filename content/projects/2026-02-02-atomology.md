---
id: "2"
title: "Atomology"
description: "A periodic table game for learning all 118 elements from their chemical symbols."
tech:
  - Vite
  - TailwindCSS
  - DaisyUI
  - Zustand
link: "https://atomology.vercel.app"
repo: "https://github.com/wjbetech/Atomology"
images:
  - /images/assets/projects/atomology/1.home.webp
  - /images/assets/projects/atomology/2.correct-answer.webp
  - /images/assets/projects/atomology/3.hangman-mode.webp
  - /images/assets/projects/atomology/4.toggles.webp
  - /images/assets/projects/atomology/5.HUD.webp
featured: false
publishedAt: 2025-09-15
updatedAt: 2026-12-28
status: published
---

If you recognise Fe as iron from a list of four answers, can you still name it when the list disappears? Atomology lets you switch between multiple choice, hangman and typing an answer from memory.

### Covering the whole table

Picking an element at random on every turn can bring the same handful of symbols back again and again. I use a shuffled queue so an element you answer correctly stays out of rotation until you’ve seen the full set. The periodic table doubles as a progress display, making gaps easy to spot.

### Picking up a round after a refresh

The game restores your session when the page reloads. I test round generation, saved progress and the way the game handles variations in typed answers. You can also play for a personal best when the optional online leaderboard is unavailable.
