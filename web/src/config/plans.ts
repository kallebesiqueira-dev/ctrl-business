/*
  Default plan definitions (spec §6). These are SEED values only:
  at runtime the source of truth is the `plans` table, which the
  admin panel can edit without code changes.
*/

export interface PlanLimits {
  scrapingJobsPerMonth: number;
  resultsPerScrapingJob: number;
  leadQualificationsPerMonth: number;
  campaignsPerMonth: number;
  campaignRecipientsPerSend: number;
  automationsActive: number;
  segments: number;
  teamMembers: number;
}

export interface PlanDefinition {
  code: "free" | "pro" | "premium";
  name: string;
  priceMonthlyCents: number;
  trialDays: number;
  monthlyAiCredits: number;
  limits: PlanLimits;
}

export const PLAN_DEFINITIONS: PlanDefinition[] = [
  {
    code: "free",
    name: "Free",
    priceMonthlyCents: 0,
    trialDays: 3,
    monthlyAiCredits: 50,
    limits: {
      scrapingJobsPerMonth: 2,
      resultsPerScrapingJob: 25,
      leadQualificationsPerMonth: 25,
      campaignsPerMonth: 1,
      campaignRecipientsPerSend: 20,
      automationsActive: 1,
      segments: 2,
      teamMembers: 1,
    },
  },
  {
    code: "pro",
    name: "Pro",
    priceMonthlyCents: 2700,
    trialDays: 0,
    monthlyAiCredits: 1000,
    limits: {
      scrapingJobsPerMonth: 30,
      resultsPerScrapingJob: 200,
      leadQualificationsPerMonth: 500,
      campaignsPerMonth: 20,
      campaignRecipientsPerSend: 500,
      automationsActive: 10,
      segments: 20,
      teamMembers: 3,
    },
  },
  {
    code: "premium",
    name: "Premium",
    priceMonthlyCents: 4700,
    trialDays: 0,
    monthlyAiCredits: 3000,
    limits: {
      scrapingJobsPerMonth: 100,
      resultsPerScrapingJob: 500,
      leadQualificationsPerMonth: 2000,
      campaignsPerMonth: 100,
      campaignRecipientsPerSend: 2000,
      automationsActive: 50,
      segments: 100,
      teamMembers: 10,
    },
  },
];
