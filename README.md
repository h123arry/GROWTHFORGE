# GROWTHFORGE

A campaign workspace and opt-in creator-promotion community. The product is designed for real people, relevant sharing, clear disclosure, and transparent evidence review.

## Included in this build
- Next.js App Router + TypeScript
- PostgreSQL + Prisma schema for users, campaign owners, participant profiles, campaigns, and submissions
- Email/password registration and login with HTTP-only signed session cookies
- Campaign draft creation, listing, and queue/pause/resume/cancel controls
- Participant profile with country, interests, availability, and explicit consent
- Campaign discovery for eligible creator-awareness briefs
- One-time opt-in campaign participation, with participant capacity checks and pre-submission withdrawal
- Submission of a public link to a participant's own disclosed promotional post
- Campaign-owner evidence review with approve/reject decisions
- Dashboard links to the community and campaign review screens
- Persistent per-email login throttling after repeated failed attempts
- HTTPS-only campaign destination and evidence links
- Security response headers and a database-aware `/api/health` endpoint
- GitHub Actions workflow for Prisma validation, TypeScript checking, and Next.js build

## Local setup
1. Install Node.js 20.9+ and PostgreSQL.
2. Copy `.env.example` to `.env`.
3. Set `DATABASE_URL` and a random `AUTH_SECRET` of at least 32 characters.
4. Run `npm install`.
5. Run `npx prisma generate && npx prisma db push`.
6. For a fresh database, run `npx prisma migrate deploy`.
7. Run `npm run dev` and open http://localhost:3000.

## Participant flow
1. Register or sign in.
2. Open **Community** and create a participant profile.
3. Give explicit consent to voluntary participation.
4. Browse available creator-awareness campaigns and choose whether to join.
5. If you independently choose to share a relevant campaign, submit the public link to your own disclosed post.
6. The campaign owner reviews the evidence and approves or rejects it.

A queued campaign is not proof that distribution has happened. An approved submission records a reviewed promotional share only. It is not a follower, like, view, comment, or guaranteed conversion.

## Integrity boundaries
This platform does not create or operate fake accounts, collect social-media passwords, automate follows/likes/views/comments, bypass platform protections, or guarantee artificial follower delivery. Do not use campaign participation to manipulate platform engagement metrics. Promotion should be relevant, voluntary, and disclosed where required.

## Still required before production
- Run and verify the CI build against this exact commit.
- Provision PostgreSQL and apply the checked-in Prisma migration (`npx prisma migrate deploy`).
- Add email verification, password reset, abuse reporting, moderation, and audit logs.
- Add admin review roles and secure operational controls.
- Add a real background worker only for compliant notification/distribution tasks.
- Add approved provider integrations where their terms and APIs permit them.
- Add privacy policy, terms, retention/deletion controls, backups, and monitoring.
- Configure production secrets and hosting; no deployment is currently configured by this repository.

## Environment
See `.env.example`. Never commit real secrets.
