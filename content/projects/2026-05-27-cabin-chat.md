---
id: "6"
title: "Cabin Chat"
description: "A self-hosted chat server in development, built with Go and PostgreSQL for a small group of friends."
tech:
  - Go
  - PostgreSQL
  - Docker
  - TypeScript
link: "https://github.com/wjbetech/cabin-chat"
repo: "https://github.com/wjbetech/cabin-chat"
images:
  - /images/assets/projects/cabin-chat/1.home.webp
featured: false
publishedAt: 2026-05-27
updatedAt: 2026-12-28
status: published
---

I grew up chatting on IRC. For my first Go project I wanted a place like that for a few friends, running on hardware I could look after at home.

### Building the server first

The Go server reads its configuration from the environment, responds to a health check and connects to PostgreSQL when a database URL is configured. I use Docker Compose to run the database locally, so I can restart the Go process independently while developing.

### What’s still in progress

I’ve separated the models for users, messages and reactions from the code that stores them. That lets me work with an in-memory store while I build out database persistence. Sign-in, live conversations, reactions and photo sharing are still part of the build plan.
