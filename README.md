# Chocolate and Art Show — Houston Lite

[![Deploy to Cloudflare Workers](https://github.com/odmustafa/choco-lite/actions/workflows/deploy.yml/badge.svg)](https://github.com/odmustafa/choco-lite/actions/workflows/deploy.yml)

A slimmed-down landing site for chocolateandartshow.com focused on the upcoming Houston show.

Tech (planned)

- Next.js (App Router) + Tailwind + shadcn/ui
- Cloudflare Pages (Functions)
- Cloudflare D1 for content/config
- Cloudflare R2 for media
- Eventbrite API (Houston event only)
- Mailchimp (newsletter)
- No Clerk / No Convex

Status

- Created Cloudflare Worker and Cloudflare API Token, which has been added to as a secret in the Github Action settings.

Do NOT commit secrets to the repo. Configure env vars and bindings in Cloudflare Pages..

[![Deploy to Cloudflare Workers](https://github.com/odmustafa/choco-lite/actions/workflows/deploy.yml/badge.svg)](https://github.com/odmustafa/choco-lite/actions/workflows/deploy.yml)
