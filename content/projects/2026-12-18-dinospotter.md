---
id: "7"
title: "dinospotter"
description: "An interactive fossil atlas for exploring Paleobiology Database records by country and geological era."
tech:
  - TypeScript
  - Vite
  - MapLibre GL JS
  - TailwindCSS
  - Vercel
link: "https://dinospotter.vercel.app/"
repo: "https://github.com/wjbetech/dinospotter"
images:
  - /images/assets/projects/dinospotter/1.home.webp
  - /images/assets/projects/dinospotter/2.atlas.webp
  - /images/assets/projects/dinospotter/3.united-states.webp
featured: false
publishedAt: 2026-12-18
updatedAt: 2026-12-28
status: published
---

What fossils have been found near where you live? I built dinospotter so you can start with a place you know, choose an era and follow a find back to its source in the Paleobiology Database.

### What the map shows

The MapLibre globe plots finds at their present-day coordinates. Modern borders make it easy to look up a country, but they can also be misleading. A marine fossil in the middle of a landlocked country makes a good case for looking at the age and rock formation alongside the pin.

### From a database record to a field guide

Vercel functions validate and cache responses from the database. I put the rules for turning scientific records into labels, categories and illustrations in a shared TypeScript package. That keeps the map and the field guide consistent when you move between them.

The atlas shows a sample. You can inspect an occurrence count, follow the source link to check the evidence and save a find in your browser without creating an account.
