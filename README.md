GROWTHFORGE
===========

A campaign management workspace for genuine, opt-in creator and audience promotion. This project does not generate fake accounts, automate follows or likes, bypass platform protections, or promise artificial follower delivery.

Foundation included:
- Next.js App Router and TypeScript
- PostgreSQL data model with Prisma
- Email/password registration and login using an HTTP-only signed session cookie
- Campaign draft creation, listing, and queue/pause/resume/cancel state transitions
- No payments or external provider credentials required for local development

Local setup:
1. Install Node.js 20.9+ and PostgreSQL.
2. Copy .env.example to .env and set DATABASE_URL and a random AUTH_SECRET (32+ characters).
3. Run npm install.
4. Run npx prisma generate && npx prisma db push.
5. Run npm run dev and open http://localhost:3000.

Important: queued currently means saved to the campaign queue state only. It does not mean participants have been reached or any social action completed. Participant onboarding, consent, assignment, evidence review, provider adapters, worker execution, admin roles, email verification, password reset, rate limiting, and production hardening remain to be built.
