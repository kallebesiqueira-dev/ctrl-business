import {
  pgTable,
  pgEnum,
  text,
  timestamp,
  boolean,
  integer,
  numeric,
  jsonb,
  uuid,
  index,
  uniqueIndex,
} from "drizzle-orm/pg-core";
import { users } from "./auth";

/*
  CTRL Business domain schema (spec §21).
  Every tenant-scoped table carries organization_id with an index —
  row-level authorization is enforced in the data-access layer,
  never in the frontend.
*/

// ----- enums -----

export const memberRole = pgEnum("member_role", ["owner", "admin", "member"]);

export const planCode = pgEnum("plan_code", ["free", "pro", "premium"]);

export const subscriptionStatus = pgEnum("subscription_status", [
  "trialing",
  "active",
  "past_due",
  "canceled",
  "expired",
]);

export const creditTransactionType = pgEnum("credit_transaction_type", [
  "grant",
  "consume",
  "refund",
  "adjustment",
]);

export const leadStatus = pgEnum("lead_status", [
  "new",
  "to_verify",
  "qualified",
  "contacted",
  "interested",
  "negotiation",
  "customer",
  "not_interested",
]);

export const channel = pgEnum("channel", ["whatsapp", "email"]);

export const messageDirection = pgEnum("message_direction", ["inbound", "outbound"]);

export const messageStatus = pgEnum("message_status", [
  "draft",
  "queued",
  "sent",
  "delivered",
  "read",
  "failed",
]);

export const campaignStatus = pgEnum("campaign_status", [
  "draft",
  "scheduled",
  "sending",
  "sent",
  "paused",
  "canceled",
]);

export const jobStatus = pgEnum("job_status", [
  "pending",
  "running",
  "paused",
  "completed",
  "failed",
  "canceled",
]);

export const executionStatus = pgEnum("execution_status", [
  "pending",
  "running",
  "completed",
  "failed",
]);

export const ticketStatus = pgEnum("ticket_status", [
  "open",
  "in_progress",
  "resolved",
  "closed",
]);

// ----- tenancy -----

export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  country: text("country"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const organizationMembers = pgTable(
  "organization_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: memberRole("role").notNull().default("member"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("org_members_org_user_uq").on(t.organizationId, t.userId),
    index("org_members_user_idx").on(t.userId),
  ]
);

// ----- billing & credits -----

export const plans = pgTable("plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: planCode("code").notNull().unique(),
  name: text("name").notNull(),
  priceMonthlyCents: integer("price_monthly_cents").notNull(),
  currency: text("currency").notNull().default("EUR"),
  trialDays: integer("trial_days").notNull().default(0),
  monthlyAiCredits: integer("monthly_ai_credits").notNull(),
  // feature limits are admin-editable without code changes (spec §6)
  limits: jsonb("limits").notNull().default({}),
  features: jsonb("features").notNull().default([]),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const subscriptions = pgTable(
  "subscriptions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    planId: uuid("plan_id")
      .notNull()
      .references(() => plans.id),
    status: subscriptionStatus("status").notNull().default("trialing"),
    trialEndsAt: timestamp("trial_ends_at"),
    currentPeriodStart: timestamp("current_period_start").notNull().defaultNow(),
    currentPeriodEnd: timestamp("current_period_end"),
    canceledAt: timestamp("canceled_at"),
    externalCustomerId: text("external_customer_id"),
    externalSubscriptionId: text("external_subscription_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("subscriptions_org_idx").on(t.organizationId)]
);

export const creditBalances = pgTable(
  "credit_balances",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    balance: integer("balance").notNull().default(0),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("credit_balances_org_uq").on(t.organizationId)]
);

export const creditTransactions = pgTable(
  "credit_transactions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    type: creditTransactionType("type").notNull(),
    amount: integer("amount").notNull(), // positive = grant, negative = consume
    reason: text("reason").notNull(),
    // e.g. { agent: "qualification", executionId: "..." }
    metadata: jsonb("metadata").notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("credit_tx_org_created_idx").on(t.organizationId, t.createdAt)]
);

// ----- leads -----

export const leadSources = pgTable(
  "lead_sources",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    kind: text("kind").notNull(), // google_maps | manual | import | ...
    label: text("label").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("lead_sources_org_idx").on(t.organizationId)]
);

export const leads = pgTable(
  "leads",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    sourceId: uuid("source_id").references(() => leadSources.id, {
      onDelete: "set null",
    }),
    companyName: text("company_name").notNull(),
    industry: text("industry"),
    address: text("address"),
    city: text("city"),
    region: text("region"),
    country: text("country"),
    latitude: numeric("latitude", { precision: 9, scale: 6 }),
    longitude: numeric("longitude", { precision: 9, scale: 6 }),
    phone: text("phone"),
    email: text("email"),
    website: text("website"),
    rating: numeric("rating", { precision: 2, scale: 1 }),
    reviewCount: integer("review_count"),
    score: integer("score"), // AI qualification score 0-100
    status: leadStatus("status").notNull().default("new"),
    notes: text("notes"),
    // privacy (spec privacy §7): opposition & usage restrictions travel with the lead
    suppressed: boolean("suppressed").notNull().default(false),
    suppressionReason: text("suppression_reason"),
    acquiredAt: timestamp("acquired_at").notNull().defaultNow(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [
    index("leads_org_status_idx").on(t.organizationId, t.status),
    index("leads_org_city_idx").on(t.organizationId, t.city),
    index("leads_org_score_idx").on(t.organizationId, t.score),
  ]
);

export const leadActivities = pgTable(
  "lead_activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    type: text("type").notNull(), // status_change | note | message | ai_qualification | ...
    payload: jsonb("payload").notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("lead_activities_lead_idx").on(t.leadId, t.createdAt)]
);

// ----- messaging -----

export const conversations = pgTable(
  "conversations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    channel: channel("channel").notNull(),
    subject: text("subject"),
    lastMessageAt: timestamp("last_message_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("conversations_org_idx").on(t.organizationId, t.lastMessageAt)]
);

export const messages = pgTable(
  "messages",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    conversationId: uuid("conversation_id")
      .notNull()
      .references(() => conversations.id, { onDelete: "cascade" }),
    direction: messageDirection("direction").notNull(),
    status: messageStatus("status").notNull().default("draft"),
    body: text("body").notNull(),
    aiSuggested: boolean("ai_suggested").notNull().default(false),
    externalId: text("external_id"),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("messages_conversation_idx").on(t.conversationId, t.createdAt)]
);

// ----- campaigns & segments -----

export const segments = pgTable(
  "segments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    description: text("description"),
    // dynamic filter definition, e.g. { city: "Milano", status: ["qualified"] }
    filter: jsonb("filter").notNull().default({}),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("segments_org_idx").on(t.organizationId)]
);

export const campaigns = pgTable(
  "campaigns",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    segmentId: uuid("segment_id").references(() => segments.id, {
      onDelete: "set null",
    }),
    name: text("name").notNull(),
    channel: channel("channel").notNull().default("email"),
    subject: text("subject"),
    body: text("body"),
    status: campaignStatus("status").notNull().default("draft"),
    scheduledAt: timestamp("scheduled_at"),
    sentAt: timestamp("sent_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("campaigns_org_idx").on(t.organizationId, t.status)]
);

export const campaignRecipients = pgTable(
  "campaign_recipients",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    campaignId: uuid("campaign_id")
      .notNull()
      .references(() => campaigns.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id")
      .notNull()
      .references(() => leads.id, { onDelete: "cascade" }),
    status: messageStatus("status").notNull().default("queued"),
    sentAt: timestamp("sent_at"),
    openedAt: timestamp("opened_at"),
    unsubscribedAt: timestamp("unsubscribed_at"),
  },
  (t) => [
    uniqueIndex("campaign_recipients_uq").on(t.campaignId, t.leadId),
    index("campaign_recipients_campaign_idx").on(t.campaignId),
  ]
);

// ----- automations -----

export const automations = pgTable(
  "automations",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isEnabled: boolean("is_enabled").notNull().default(false),
    trigger: jsonb("trigger").notNull(), // { type: "lead_created", ... }
    conditions: jsonb("conditions").notNull().default([]),
    actions: jsonb("actions").notNull().default([]),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("automations_org_idx").on(t.organizationId)]
);

export const automationExecutions = pgTable(
  "automation_executions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    automationId: uuid("automation_id")
      .notNull()
      .references(() => automations.id, { onDelete: "cascade" }),
    status: executionStatus("status").notNull().default("pending"),
    context: jsonb("context").notNull().default({}),
    error: text("error"),
    startedAt: timestamp("started_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("automation_exec_automation_idx").on(t.automationId, t.createdAt)]
);

// ----- scraping -----

export const scrapingJobs = pgTable(
  "scraping_jobs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    createdByUserId: text("created_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    query: text("query").notNull(),
    // normalized search params interpreted by AI (spec §7 filters)
    params: jsonb("params").notNull().default({}),
    status: jobStatus("status").notNull().default("pending"),
    progress: integer("progress").notNull().default(0), // 0-100
    resultCount: integer("result_count").notNull().default(0),
    error: text("error"),
    startedAt: timestamp("started_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("scraping_jobs_org_idx").on(t.organizationId, t.createdAt)]
);

export const scrapingResults = pgTable(
  "scraping_results",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    jobId: uuid("job_id")
      .notNull()
      .references(() => scrapingJobs.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    // raw payload from the scraper, kept for dedup & audit
    raw: jsonb("raw").notNull(),
    dedupKey: text("dedup_key").notNull(),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("scraping_results_dedup_uq").on(t.organizationId, t.dedupKey),
    index("scraping_results_job_idx").on(t.jobId),
  ]
);

// ----- AI agents -----

export const aiAgents = pgTable("ai_agents", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(), // research | qualification | website_analysis | ...
  name: text("name").notNull(),
  purpose: text("purpose").notNull(),
  model: text("model").notNull(),
  provider: text("provider").notNull(),
  promptVersion: text("prompt_version").notNull().default("v1"),
  creditCost: integer("credit_cost").notNull().default(1),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const aiExecutions = pgTable(
  "ai_executions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    agentId: uuid("agent_id")
      .notNull()
      .references(() => aiAgents.id),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    status: executionStatus("status").notNull().default("pending"),
    input: jsonb("input").notNull().default({}),
    output: jsonb("output"),
    creditsConsumed: integer("credits_consumed").notNull().default(0),
    error: text("error"),
    startedAt: timestamp("started_at"),
    finishedAt: timestamp("finished_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("ai_executions_org_idx").on(t.organizationId, t.createdAt)]
);

// ----- calendar -----

export const calendarConnections = pgTable(
  "calendar_connections",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    provider: text("provider").notNull().default("google"),
    // OAuth tokens are stored encrypted at the application layer, never in plain text
    encryptedAccessToken: text("encrypted_access_token"),
    encryptedRefreshToken: text("encrypted_refresh_token"),
    tokenExpiresAt: timestamp("token_expires_at"),
    calendarId: text("calendar_id"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("calendar_conn_org_user_uq").on(t.organizationId, t.userId)]
);

export const calendarEvents = pgTable(
  "calendar_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    connectionId: uuid("connection_id")
      .notNull()
      .references(() => calendarConnections.id, { onDelete: "cascade" }),
    leadId: uuid("lead_id").references(() => leads.id, { onDelete: "set null" }),
    externalEventId: text("external_event_id"),
    title: text("title").notNull(),
    startsAt: timestamp("starts_at").notNull(),
    endsAt: timestamp("ends_at").notNull(),
    meetUrl: text("meet_url"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("calendar_events_org_idx").on(t.organizationId, t.startsAt)]
);

// ----- support & content -----

export const supportTickets = pgTable(
  "support_tickets",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    subject: text("subject").notNull(),
    body: text("body").notNull(),
    status: ticketStatus("status").notNull().default("open"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow(),
  },
  (t) => [index("support_tickets_org_idx").on(t.organizationId, t.status)]
);

export const tutorials = pgTable("tutorials", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  description: text("description"),
  category: text("category").notNull(),
  videoUrl: text("video_url"), // YouTube/Vimeo embed
  content: text("content"),
  locale: text("locale").notNull().default("it"),
  sortOrder: integer("sort_order").notNull().default(0),
  isPublished: boolean("is_published").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const notifications = pgTable(
  "notifications",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id")
      .notNull()
      .references(() => organizations.id, { onDelete: "cascade" }),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    type: text("type").notNull(),
    title: text("title").notNull(),
    body: text("body"),
    readAt: timestamp("read_at"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("notifications_user_idx").on(t.userId, t.createdAt)]
);

export const auditLogs = pgTable(
  "audit_logs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    organizationId: uuid("organization_id").references(() => organizations.id, {
      onDelete: "set null",
    }),
    userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
    action: text("action").notNull(), // e.g. lead.delete, settings.update
    entity: text("entity"),
    entityId: text("entity_id"),
    metadata: jsonb("metadata").notNull().default({}),
    ipAddress: text("ip_address"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [index("audit_logs_org_created_idx").on(t.organizationId, t.createdAt)]
);
