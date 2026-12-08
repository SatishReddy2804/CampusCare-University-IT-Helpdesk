export type Role = 'STUDENT' | 'AGENT' | 'MANAGER' | 'ADMIN';
export type ThemeMode = 'light' | 'dark' | 'system';
export type AccentTheme = 'indigo' | 'ocean' | 'emerald' | 'violet' | 'rose';
export type ServiceStatus = 'OPERATIONAL' | 'DEGRADED' | 'OUTAGE' | 'UNKNOWN';
export type IncidentState = 'NEW' | 'IN_PROGRESS' | 'ON_HOLD' | 'RESOLVED' | 'CLOSED' | 'CANCELLED';
export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type ProblemState = 'NEW' | 'ASSESS' | 'ROOT_CAUSE_ANALYSIS' | 'FIX_IN_PROGRESS' | 'RESOLVED' | 'CLOSED';

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
  department: string | null;
  title: string | null;
  themePreference?: ThemeMode;
  accentPreference?: AccentTheme;
  active?: boolean;
  createdAt?: string;
}

export interface CampusService {
  id: string;
  number: string;
  name: string;
  slug: string;
  status: ServiceStatus;
  description: string;
  icon: string;
  incidentCount: number;
  order: number;
  lastUpdated: string;
  openIncidents?: Incident[];
}

export interface IncidentComment {
  id: string;
  content: string;
  isWorkNote: boolean;
  createdAt: string;
  author: {
    id: string;
    name: string;
    role: Role;
  };
}

export interface DuplicateLink {
  id: string;
  number: string;
  similarityScore: number;
  categoryMatch: boolean;
  locationMatch: boolean;
  keywordScore: number;
  matchDetails: string;
  createdAt: string;
  masterIncident?: Partial<Incident>;
  duplicateIncident?: Partial<Incident> & { caller?: { name: string } };
}

export interface Incident {
  id: string;
  number: string;
  shortDescription: string;
  description: string;
  category: string;
  subcategory: string | null;
  location: string | null;
  impact: number;
  urgency: number;
  priority: number;
  state: IncidentState;
  assignmentGroup: string | null;
  isMaster: boolean;
  dupCount: number;
  riskScore: number | null;
  riskLevel: RiskLevel | null;
  riskReason: string | null;
  lastRiskEval: string | null;
  slaTargetMinutes: number;
  slaStartedAt: string;
  slaElapsedPct?: number;
  resolvedAt: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  caller?: { id: string; name: string; email: string; department?: string | null; title?: string | null };
  assignedTo?: { id: string; name: string; email: string; title?: string | null } | null;
  campusService?: { id: string; name: string; slug: string; status: ServiceStatus } | null;
  problem?: { id: string; number: string; shortDescription: string; state: ProblemState } | null;
  duplicateOf?: { id: string; number: string; shortDescription: string; state: IncidentState } | null;
  childDuplicates?: Array<{ id: string; number: string; shortDescription: string; state: IncidentState }>;
  comments?: IncidentComment[];
  masterLinks?: DuplicateLink[];
  duplicateLinks?: DuplicateLink[];
  feedbacks?: Array<{ id: string; rating: number; comments: string | null; submittedOn: string }>;
}

export interface Problem {
  id: string;
  number: string;
  shortDescription: string;
  description: string;
  state: ProblemState;
  priority: number;
  rootCause: string | null;
  workaround: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  updatedAt: string;
  assignedTo?: { id: string; name: string; email: string } | null;
  _count?: { incidents: number };
  incidents?: Partial<Incident>[];
}

export interface KnowledgeArticle {
  id: string;
  number: string;
  title: string;
  summary: string;
  content: string;
  category: string;
  published: boolean;
  featured: boolean;
  viewCount: number;
  helpfulCount: number;
  createdAt: string;
  updatedAt: string;
  author?: { id: string; name: string };
}

export interface CatalogVariable {
  name: string;
  label: string;
  type: 'text' | 'textarea' | 'select';
  options?: string[];
  required?: boolean;
}

export interface ServiceCatalogItem {
  id: string;
  name: string;
  category: string;
  shortDescription: string;
  description: string;
  icon: string;
  active: boolean;
  order: number;
  variablesSchema: CatalogVariable[];
}

export interface ServiceRequest {
  id: string;
  number: string;
  state: 'SUBMITTED' | 'IN_PROGRESS' | 'FULFILLED' | 'CANCELLED';
  variablesData: Record<string, string>;
  notes: string | null;
  createdAt: string;
  catalogItem: { id: string; name: string; category: string; icon: string };
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: string;
  read: boolean;
  linkUrl: string | null;
  createdAt: string;
}

export interface SlaRiskConfig {
  id: string;
  name: string;
  slaWeight: number;
  priorityWeight: number;
  workloadWeight: number;
  lowMax: number;
  mediumMax: number;
  highMax: number;
  duplicateThreshold: number;
  evalIntervalMinutes: number;
}

export interface AnalyticsOverview {
  kpis: {
    totalIncidents: number;
    openIncidents: number;
    resolvedIncidents: number;
    closedIncidents: number;
    highPriorityOpen: number;
    unassignedOpen: number;
    slaAtRisk: number;
    duplicateLinksCount: number;
    masterIncidentsCount: number;
    slaCompliancePct: number;
    myOpen: number;
  };
  byCategory: Array<{ category: string; count: number }>;
  byPriority: Array<{ priority: string; count: number }>;
  byRiskLevel: Array<{ level: string; count: number }>;
  agentWorkload: Array<{ id: string; name: string; department: string | null; openCount: number }>;
  campusPulse: CampusService[];
}
