CREATE TYPE "CampaignStatus" AS ENUM ('DRAFT', 'QUEUED', 'ACTIVE', 'PAUSED', 'COMPLETED', 'CANCELLED', 'FAILED');
CREATE TYPE "CampaignGoal" AS ENUM ('PROFILE_VISITS', 'CONTENT_VIEWS', 'WEBSITE_CLICKS', 'CREATOR_AWARENESS');
CREATE TYPE "ActivityStatus" AS ENUM ('PENDING', 'CLAIMED', 'COMPLETED', 'REJECTED', 'NEEDS_REVIEW');

CREATE TABLE "User" (
  "id" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "displayName" TEXT NOT NULL,
  "role" TEXT NOT NULL DEFAULT 'CUSTOMER',
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ParticipantProfile" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "country" TEXT NOT NULL,
  "interests" TEXT[] NOT NULL,
  "bio" TEXT,
  "consentedAt" TIMESTAMP(3) NOT NULL,
  "isAvailable" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "ParticipantProfile_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Campaign" (
  "id" TEXT NOT NULL,
  "ownerId" TEXT NOT NULL,
  "title" TEXT NOT NULL,
  "platform" TEXT NOT NULL,
  "targetUrl" TEXT NOT NULL,
  "goal" "CampaignGoal" NOT NULL,
  "targetActions" INTEGER NOT NULL,
  "completedCount" INTEGER NOT NULL DEFAULT 0,
  "status" "CampaignStatus" NOT NULL DEFAULT 'DRAFT',
  "notes" TEXT,
  "targetCountry" TEXT,
  "audienceTags" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CampaignActivity" (
  "id" TEXT NOT NULL,
  "campaignId" TEXT NOT NULL,
  "participantId" TEXT NOT NULL,
  "action" TEXT NOT NULL,
  "status" "ActivityStatus" NOT NULL DEFAULT 'PENDING',
  "proofUrl" TEXT,
  "participantNote" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "completedAt" TIMESTAMP(3),
  CONSTRAINT "CampaignActivity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LoginThrottle" (
  "key" TEXT NOT NULL,
  "attempts" INTEGER NOT NULL DEFAULT 0,
  "windowStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "blockedUntil" TIMESTAMP(3),
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "LoginThrottle_pkey" PRIMARY KEY ("key")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "ParticipantProfile_userId_key" ON "ParticipantProfile"("userId");
CREATE INDEX "Campaign_ownerId_createdAt_idx" ON "Campaign"("ownerId", "createdAt");
CREATE INDEX "Campaign_status_createdAt_idx" ON "Campaign"("status", "createdAt");
CREATE UNIQUE INDEX "CampaignActivity_campaignId_participantId_action_key" ON "CampaignActivity"("campaignId", "participantId", "action");
CREATE INDEX "CampaignActivity_campaignId_status_idx" ON "CampaignActivity"("campaignId", "status");
CREATE INDEX "CampaignActivity_participantId_createdAt_idx" ON "CampaignActivity"("participantId", "createdAt");
CREATE INDEX "LoginThrottle_blockedUntil_idx" ON "LoginThrottle"("blockedUntil");

ALTER TABLE "ParticipantProfile" ADD CONSTRAINT "ParticipantProfile_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_ownerId_fkey"
  FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CampaignActivity" ADD CONSTRAINT "CampaignActivity_campaignId_fkey"
  FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CampaignActivity" ADD CONSTRAINT "CampaignActivity_participantId_fkey"
  FOREIGN KEY ("participantId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
