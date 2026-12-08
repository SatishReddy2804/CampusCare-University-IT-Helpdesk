-- CreateEnum
CREATE TYPE "Role" AS ENUM ('STUDENT', 'AGENT', 'MANAGER', 'ADMIN');
CREATE TYPE "ServiceStatus" AS ENUM ('OPERATIONAL', 'DEGRADED', 'OUTAGE', 'UNKNOWN');
CREATE TYPE "IncidentState" AS ENUM ('NEW', 'IN_PROGRESS', 'ON_HOLD', 'RESOLVED', 'CLOSED', 'CANCELLED');
CREATE TYPE "RiskLevel" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');
CREATE TYPE "ProblemState" AS ENUM ('NEW', 'ASSESS', 'ROOT_CAUSE_ANALYSIS', 'FIX_IN_PROGRESS', 'RESOLVED', 'CLOSED');
CREATE TYPE "RequestState" AS ENUM ('SUBMITTED', 'IN_PROGRESS', 'FULFILLED', 'CANCELLED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'STUDENT',
    "department" TEXT,
    "title" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "themePreference" TEXT NOT NULL DEFAULT 'system',
    "accentPreference" TEXT NOT NULL DEFAULT 'indigo',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "CampusService" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "status" "ServiceStatus" NOT NULL DEFAULT 'OPERATIONAL',
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'server',
    "incidentCount" INTEGER NOT NULL DEFAULT 0,
    "order" INTEGER NOT NULL DEFAULT 0,
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "CampusService_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Problem" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "state" "ProblemState" NOT NULL DEFAULT 'NEW',
    "priority" INTEGER NOT NULL DEFAULT 2,
    "rootCause" TEXT,
    "workaround" TEXT,
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "assignedToId" TEXT,
    CONSTRAINT "Problem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Incident" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subcategory" TEXT,
    "location" TEXT,
    "impact" INTEGER NOT NULL DEFAULT 3,
    "urgency" INTEGER NOT NULL DEFAULT 3,
    "priority" INTEGER NOT NULL DEFAULT 3,
    "state" "IncidentState" NOT NULL DEFAULT 'NEW',
    "assignmentGroup" TEXT,
    "isMaster" BOOLEAN NOT NULL DEFAULT false,
    "dupCount" INTEGER NOT NULL DEFAULT 0,
    "riskScore" INTEGER,
    "riskLevel" "RiskLevel",
    "riskReason" TEXT,
    "lastRiskEval" TIMESTAMP(3),
    "slaTargetMinutes" INTEGER NOT NULL DEFAULT 240,
    "slaStartedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "callerId" TEXT NOT NULL,
    "assignedToId" TEXT,
    "campusServiceId" TEXT,
    "problemId" TEXT,
    "duplicateOfId" TEXT,
    CONSTRAINT "Incident_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "IncidentComment" (
    "id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "isWorkNote" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "authorId" TEXT NOT NULL,
    CONSTRAINT "IncidentComment_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "DuplicateIncidentLink" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "similarityScore" INTEGER NOT NULL,
    "categoryMatch" BOOLEAN NOT NULL DEFAULT false,
    "locationMatch" BOOLEAN NOT NULL DEFAULT false,
    "keywordScore" INTEGER NOT NULL DEFAULT 0,
    "matchDetails" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "masterIncidentId" TEXT NOT NULL,
    "duplicateIncidentId" TEXT NOT NULL,
    CONSTRAINT "DuplicateIncidentLink_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "SlaRiskConfig" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true,
    "slaWeight" DOUBLE PRECISION NOT NULL DEFAULT 0.5,
    "priorityWeight" DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    "workloadWeight" DOUBLE PRECISION NOT NULL DEFAULT 0.25,
    "lowMax" INTEGER NOT NULL DEFAULT 39,
    "mediumMax" INTEGER NOT NULL DEFAULT 69,
    "highMax" INTEGER NOT NULL DEFAULT 84,
    "duplicateThreshold" INTEGER NOT NULL DEFAULT 70,
    "evalIntervalMinutes" INTEGER NOT NULL DEFAULT 15,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "SlaRiskConfig_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "KnowledgeArticle" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "published" BOOLEAN NOT NULL DEFAULT true,
    "featured" BOOLEAN NOT NULL DEFAULT false,
    "viewCount" INTEGER NOT NULL DEFAULT 0,
    "helpfulCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "authorId" TEXT NOT NULL,
    CONSTRAINT "KnowledgeArticle_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServiceCatalogItem" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "shortDescription" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "icon" TEXT NOT NULL DEFAULT 'box',
    "active" BOOLEAN NOT NULL DEFAULT true,
    "order" INTEGER NOT NULL DEFAULT 0,
    "variablesSchema" JSONB NOT NULL DEFAULT '[]',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "ServiceCatalogItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ServiceRequest" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "state" "RequestState" NOT NULL DEFAULT 'SUBMITTED',
    "variablesData" JSONB NOT NULL DEFAULT '{}',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "catalogItemId" TEXT NOT NULL,
    "requestedForId" TEXT NOT NULL,
    CONSTRAINT "ServiceRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Feedback" (
    "id" TEXT NOT NULL,
    "number" TEXT NOT NULL,
    "rating" INTEGER NOT NULL,
    "comments" TEXT,
    "submittedOn" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "incidentId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    CONSTRAINT "Feedback_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'info',
    "read" BOOLEAN NOT NULL DEFAULT false,
    "linkUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "details" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "actorId" TEXT,
    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE INDEX "User_role_idx" ON "User"("role");
CREATE INDEX "User_email_idx" ON "User"("email");
CREATE UNIQUE INDEX "CampusService_number_key" ON "CampusService"("number");
CREATE UNIQUE INDEX "CampusService_name_key" ON "CampusService"("name");
CREATE UNIQUE INDEX "CampusService_slug_key" ON "CampusService"("slug");
CREATE INDEX "CampusService_order_idx" ON "CampusService"("order");
CREATE INDEX "CampusService_status_idx" ON "CampusService"("status");
CREATE UNIQUE INDEX "Problem_number_key" ON "Problem"("number");
CREATE INDEX "Problem_state_idx" ON "Problem"("state");
CREATE UNIQUE INDEX "Incident_number_key" ON "Incident"("number");
CREATE INDEX "Incident_callerId_idx" ON "Incident"("callerId");
CREATE INDEX "Incident_assignedToId_idx" ON "Incident"("assignedToId");
CREATE INDEX "Incident_state_idx" ON "Incident"("state");
CREATE INDEX "Incident_priority_idx" ON "Incident"("priority");
CREATE INDEX "Incident_campusServiceId_idx" ON "Incident"("campusServiceId");
CREATE INDEX "Incident_riskLevel_idx" ON "Incident"("riskLevel");
CREATE INDEX "Incident_createdAt_idx" ON "Incident"("createdAt");
CREATE INDEX "IncidentComment_incidentId_isWorkNote_idx" ON "IncidentComment"("incidentId", "isWorkNote");
CREATE UNIQUE INDEX "DuplicateIncidentLink_number_key" ON "DuplicateIncidentLink"("number");
CREATE UNIQUE INDEX "DuplicateIncidentLink_masterIncidentId_duplicateIncidentId_key" ON "DuplicateIncidentLink"("masterIncidentId", "duplicateIncidentId");
CREATE INDEX "DuplicateIncidentLink_masterIncidentId_idx" ON "DuplicateIncidentLink"("masterIncidentId");
CREATE INDEX "DuplicateIncidentLink_duplicateIncidentId_idx" ON "DuplicateIncidentLink"("duplicateIncidentId");
CREATE UNIQUE INDEX "SlaRiskConfig_name_key" ON "SlaRiskConfig"("name");
CREATE UNIQUE INDEX "KnowledgeArticle_number_key" ON "KnowledgeArticle"("number");
CREATE INDEX "KnowledgeArticle_category_published_idx" ON "KnowledgeArticle"("category", "published");
CREATE UNIQUE INDEX "ServiceCatalogItem_name_key" ON "ServiceCatalogItem"("name");
CREATE INDEX "ServiceCatalogItem_category_active_idx" ON "ServiceCatalogItem"("category", "active");
CREATE UNIQUE INDEX "ServiceRequest_number_key" ON "ServiceRequest"("number");
CREATE INDEX "ServiceRequest_requestedForId_idx" ON "ServiceRequest"("requestedForId");
CREATE UNIQUE INDEX "Feedback_number_key" ON "Feedback"("number");
CREATE UNIQUE INDEX "Feedback_incidentId_userId_key" ON "Feedback"("incidentId", "userId");
CREATE INDEX "Notification_userId_read_idx" ON "Notification"("userId", "read");
CREATE INDEX "AuditLog_entityType_entityId_idx" ON "AuditLog"("entityType", "entityId");
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- AddForeignKey
ALTER TABLE "Problem" ADD CONSTRAINT "Problem_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_callerId_fkey" FOREIGN KEY ("callerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_assignedToId_fkey" FOREIGN KEY ("assignedToId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_campusServiceId_fkey" FOREIGN KEY ("campusServiceId") REFERENCES "CampusService"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_problemId_fkey" FOREIGN KEY ("problemId") REFERENCES "Problem"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_duplicateOfId_fkey" FOREIGN KEY ("duplicateOfId") REFERENCES "Incident"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "IncidentComment" ADD CONSTRAINT "IncidentComment_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "IncidentComment" ADD CONSTRAINT "IncidentComment_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "DuplicateIncidentLink" ADD CONSTRAINT "DuplicateIncidentLink_masterIncidentId_fkey" FOREIGN KEY ("masterIncidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DuplicateIncidentLink" ADD CONSTRAINT "DuplicateIncidentLink_duplicateIncidentId_fkey" FOREIGN KEY ("duplicateIncidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "KnowledgeArticle" ADD CONSTRAINT "KnowledgeArticle_authorId_fkey" FOREIGN KEY ("authorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_catalogItemId_fkey" FOREIGN KEY ("catalogItemId") REFERENCES "ServiceCatalogItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "ServiceRequest" ADD CONSTRAINT "ServiceRequest_requestedForId_fkey" FOREIGN KEY ("requestedForId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_incidentId_fkey" FOREIGN KEY ("incidentId") REFERENCES "Incident"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Feedback" ADD CONSTRAINT "Feedback_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
