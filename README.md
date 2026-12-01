# CampusCare-University-IT-Helpdesk
# 🏫 CampusCare
### University IT Helpdesk Modernization & Student Tech Support

**One Campus. One Helpdesk. One Intelligent Support Experience.**

<p align="center">
  <strong>A centralized, ServiceNow-native IT support ecosystem designed to simplify campus technology support, improve incident visibility, and make university IT operations more proactive.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HACKNOW-2026-6C63FF?style=for-the-badge" alt="HACKNOW 2026"/>
  <img src="https://img.shields.io/badge/Team-Agentic%20Minds-0EA5E9?style=for-the-badge" alt="Agentic Minds"/>
  <img src="https://img.shields.io/badge/Platform-ServiceNow-293E40?style=for-the-badge&logo=servicenow&logoColor=white" alt="ServiceNow"/>
  <img src="https://img.shields.io/badge/Project-University%20ITSM-16A34A?style=for-the-badge" alt="University ITSM"/>
  <img src="https://img.shields.io/badge/Documentation-README-181717?style=for-the-badge&logo=github" alt="GitHub README"/>
</p>

<p align="center">
  <strong>Developed for HACKNOW 2026</strong><br/>
  Aditya University | Team Agentic Minds
</p>

---

## 📑 Table of Contents

- [1. Project Overview](#-1-project-overview)
- [2. Problem Statement](#-2-problem-statement)
- [3. Our Solution](#-3-our-solution)
- [4. Key Highlights](#-4-key-highlights)
- [5. Innovation Portfolio](#-5-innovation-portfolio)
  - [CampusPulse](#-innovation-1--campuspulse)
  - [Duplicate Ticket Linking](#-innovation-2--deterministic-duplicate-ticket-linking)
  - [SLA Risk Engine](#-innovation-3--workload-weighted-sla-risk-flagging)
- [6. Platform Architecture](#-6-platform-architecture)
- [7. System Architecture](#-7-system-architecture)
- [8. Technology Stack](#-8-technology-stack)
- [9. Core Modules](#-9-core-modules)
- [10. User Roles](#-10-user-roles--access-control)
- [11. End-to-End Workflow](#-11-end-to-end-workflow)
- [12. Database Architecture](#-12-database-architecture)
- [13. Automation and Business Logic](#-13-automation-and-business-logic)
- [14. Security Architecture](#-14-security-architecture)
- [15. Reporting and Analytics](#-15-reporting-and-analytics)
- [16. Screenshots and User Interface](#-16-screenshots-and-user-interface)
- [17. Installation and Configuration](#-17-installation-and-configuration)
- [18. Project Structure](#-18-project-structure)
- [19. Testing and Validation](#-19-testing-and-validation)
- [20. Future Enhancements](#-20-future-enhancements)
- [21. Team Agentic Minds](#-21-team-agentic-minds)
- [22. Acknowledgements](#-22-acknowledgements)
- [23. References](#-23-references)

---

## 🎯 1. Project Overview

**CampusCare** is a proposed ServiceNow-native university IT helpdesk modernization platform that brings student support, faculty assistance, incident management, service requests, knowledge management, campus service visibility, and intelligent rules-based automation into one centralized ecosystem.

Universities depend on technology for almost every academic and administrative activity. Students use campus Wi-Fi, learning management systems, ERP portals, virtual private networks, printing facilities, and digital library services every day.

When these services experience disruptions, users need a reliable way to report issues, receive updates, find solutions, and track their support requests.

CampusCare aims to make this experience more organized, transparent, and efficient.

### 🎓 Who Benefits?

| User | How CampusCare Helps |
|---|---|
| Students | Submit issues, track incidents, discover services, and access troubleshooting articles |
| Faculty | Report technical problems and monitor support requests |
| University Staff | Access centralized technology support |
| IT Support Agents | Manage incidents, investigate problems, and resolve requests |
| IT Managers | Monitor service performance, SLA risks, and workload |
| Administrators | Configure platform functionality, roles, and access |

### 🌟 Our Vision

Transform traditional university IT support into a connected, measurable, and proactive service management experience.

---

## 🚨 2. Problem Statement

University technology support often operates through disconnected communication channels such as:

- Phone calls.
- Emails.
- Walk-in complaints.
- Informal messages.
- Separate support processes.

This creates challenges for both users and IT support teams.

### Existing Challenges

| Challenge | Operational Impact |
|---|---|
| Disconnected support channels | Requests are difficult to centralize |
| No unified ticket visibility | Users struggle to track progress |
| Repeated incident reporting | Agents investigate similar issues repeatedly |
| Limited SLA visibility | Delays may not be identified early |
| Reactive outage communication | Users may report the same disruption independently |
| Recurring technical issues | Root causes can remain unresolved |
| Limited workload visibility | Ticket distribution may become unbalanced |

### Proposal Baseline Assumptions

The original HACKNOW proposal uses the following assumptions to describe the university support environment:

| Parameter | Proposal Assumption |
|---|---:|
| University community | Approximately 6,000 students, faculty, and staff |
| L1 IT helpdesk team | Approximately 5 members |
| Formal SLA tracking | Not available in the assumed baseline |
| Similar disruption reports | 25–40% of first-hour tickets may describe the same underlying issue |

> **Important:** These values are proposal assumptions, not verified university operational measurements or demonstrated project results.

### Why This Matters

A campus-wide Wi-Fi disruption can generate dozens of similar complaints. Without centralized visibility and duplicate awareness, support agents may spend valuable time handling repeated reports instead of resolving the underlying problem.

CampusCare addresses this challenge through centralized service management and three targeted innovations.

---

## 💡 3. Our Solution

CampusCare introduces a centralized support journey powered by ServiceNow.

### The Support Lifecycle

```text
Student / Faculty / Staff
          |
          v
   CampusCare Portal
          |
          v
    Knowledge Search
          |
          v
 Incident / Service Request
          |
          v
 Automated Triage
          |
          v
 Duplicate Detection
          |
          v
   Ticket Assignment
          |
          v
    SLA Monitoring
          |
          v
  Agent Investigation
          |
          v
      Resolution
          |
          v
  User Notification
          |
          v
     Feedback
          |
          v
  Reporting & Analytics
```

### How ServiceNow Powers CampusCare

| ServiceNow Capability | Intended Responsibility |
|---|---|
| Incident Management | Centralized incident tracking |
| Problem Management | Root-cause investigation |
| Knowledge Management | Reusable troubleshooting guidance |
| Service Catalog | Structured service requests |
| Flow Designer | Workflow automation |
| Business Rules | Server-side business logic |
| Script Includes | Reusable server-side logic |
| CMDB | Campus service and CI relationships |
| Task SLA | SLA tracking |
| ACLs and Roles | Access control |
| Reports and Dashboards | Operational visibility |

The exact availability and configuration of these capabilities depend on the target ServiceNow instance, licensing, and implementation.

---

## ✨ 4. Key Highlights

| Capability | Description | Business Value |
|---|---|---|
| Unified Support Intake | Centralized issue and request submission | Better request visibility |
| Incident Management | Structured incident lifecycle | Organized resolution |
| Problem Management | Recurring issue investigation | Root-cause visibility |
| Knowledge Management | Searchable troubleshooting content | Better self-service |
| Service Catalog | Standardized service requests | Consistent fulfillment |
| CampusPulse | Campus IT service status board | Improved service awareness |
| Duplicate Ticket Linking | Similar incident identification | Reduced repetitive investigation |
| SLA Risk Center | Workload-aware risk classification | Earlier intervention |
| Virtual Assistant | Guided support, subject to availability | Easier self-service |
| Reporting Dashboard | Operational metrics and trends | Better management decisions |
| Role-Based Access | Controlled access to records | Improved data protection |

---

# 🚀 5. Innovation Portfolio

CampusCare focuses on three signature innovations designed specifically for university IT support environments.

## 🟣 Innovation 1 — CampusPulse

### Smart Campus Status Board

**CampusPulse** is a centralized campus IT service visibility concept designed to show the operational condition of important university technology services.

### Six Monitored Campus Services

<p align="center">
  <img src="https://img.shields.io/badge/01-Wi--Fi-2563EB?style=for-the-badge" alt="Wi-Fi"/>
  <img src="https://img.shields.io/badge/02-ERP-7C3AED?style=for-the-badge" alt="ERP"/>
  <img src="https://img.shields.io/badge/03-LMS-0891B2?style=for-the-badge" alt="LMS"/>
  <img src="https://img.shields.io/badge/04-VPN-0D9488?style=for-the-badge" alt="VPN"/>
  <img src="https://img.shields.io/badge/05-Printing-D97706?style=for-the-badge" alt="Printing"/>
  <img src="https://img.shields.io/badge/06-Library%20Systems-475569?style=for-the-badge" alt="Library Systems"/>
</p>

### Intended Capabilities

- Maintain service Configuration Items in the CMDB.
- Associate incidents with affected campus services.
- Aggregate qualifying open incidents.
- Calculate service status using deterministic rules.
- Display service health to portal users.
- Reflect recovery when qualifying incidents are resolved or closed.

### Service Status Model

| Status | Meaning |
|---|---|
| 🟢 Operational | No qualifying outage condition |
| 🟡 Degraded | Service has qualifying issues requiring attention |
| 🔴 Outage | Outage threshold has been reached |

### Example Outage Rule

Two or more open Priority 1 incidents associated with the same service CI can trigger the Outage state.

This threshold is a configurable demonstration rule, not a claim of actual network availability.

### CampusPulse Workflow

```mermaid
flowchart TD
    A["Incident Created or Updated"] --> B["Identify Affected Service CI"]
    B --> C["Retrieve Related Open Incidents"]
    C --> D["Aggregate Qualifying Priorities"]
    D --> E{"Two or More Open P1 Incidents?"}
    E -->|Yes| F["Set Service Status: Outage"]
    E -->|No| G["Evaluate Degraded / Operational"]
    F --> H["Update Service CI"]
    G --> H
    H --> I["Refresh CampusPulse Board"]
    I --> J["Evaluate Recovery on Future Updates"]
```

> **Technical distinction:** CampusPulse is designed as rules-based aggregation of ServiceNow records. It does not represent live network telemetry or automatic infrastructure monitoring unless a separate monitoring integration is implemented.

---

## 🔵 Innovation 2 — Deterministic Duplicate Ticket Linking

### Intelligent Incident Relationship Management

During a campus-wide technical disruption, many users may submit incidents describing the same underlying problem.

CampusCare proposes a deterministic duplicate detection mechanism that compares a newly submitted incident with eligible existing incidents.

Instead of deleting or merging records, the mechanism links related incidents to a master incident.

### Technical Components

| Component | Responsibility |
|---|---|
| Before-insert Business Rule | Initiates duplicate evaluation |
| Script Include | Reusable matching and scoring logic |
| GlideRecord | Retrieves eligible incidents |
| Tokenization | Prepares description keywords |
| Jaccard Similarity | Measures keyword overlap |
| Weighted Scoring | Calculates match confidence |
| Master-Child Relationship | Links related incidents |

### Matching Signals

| Signal | Weight |
|---|---:|
| Category / Subcategory | 30 |
| Location / CI | 30 |
| Description Keyword Similarity | 40 |
| **Total** | **100** |

### Jaccard Similarity

Jaccard similarity compares the intersection of two keyword sets with their union.

\[
J(A,B)=\frac{|A\cap B|}{|A\cup B|}
\]

Where:

- \(A\) = Keyword set from the new incident.
- \(B\) = Keyword set from an existing incident.
- \(A \cap B\) = Shared keywords.
- \(A \cup B\) = All unique keywords.

### Weighted Duplicate Score

\[
\text{Duplicate Score}
=
C + L + (J(A,B)\times40)
\]

Where:

- \(C\) = Category and subcategory score, up to 30.
- \(L\) = Location / CI score, up to 30.
- \(J(A,B)\) = Jaccard similarity, between 0 and 1.

### Initial Threshold

<kbd>70 / 100</kbd>

The initial threshold is a configurable demonstration default.

### Decision Logic

| Score | Action |
|---|---|
| Below 70 | Continue normal incident processing |
| 70 or above | Link to an eligible master incident |

### Duplicate Detection Architecture

```mermaid
flowchart TD
    A["New Incident"] --> B["Before-insert Business Rule"]
    B --> C["Duplicate Detection Script Include"]
    C --> D["Retrieve Eligible Open Incidents"]
    D --> E["Compare Category / Subcategory"]
    E --> F["Compare Location / CI"]
    F --> G["Calculate Jaccard Similarity"]
    G --> H["Calculate Weighted Score"]
    H --> I{"Score >= 70?"}
    I -->|Yes| J["Link to Master Incident"]
    I -->|No| K["Continue Normal Assignment"]
    J --> L["Preserve Child Incident"]
    K --> M["Complete Incident Processing"]
    L --> M
```

### Why This Innovation Matters

- Helps identify repeated reports.
- Provides agents with a consolidated view of related incidents.
- Preserves individual user submissions.
- Supports coordinated handling of campus-wide disruptions.
- Reduces unnecessary repeated investigation.

---

## 🟠 Innovation 3 — Workload-Weighted SLA Risk Flagging

### Proactive SLA Risk Intelligence

Traditional SLA monitoring focuses heavily on elapsed time.

However, elapsed time alone may not describe the actual operational risk of an incident.

An incident approaching its SLA deadline may be assigned to an agent handling many other open tickets. Another incident may have more available support capacity.

CampusCare proposes a workload-aware risk calculation that considers three factors.

### Risk Inputs

| Input | Purpose |
|---|---|
| SLA Elapsed Percentage | Measures how much of the SLA duration has passed |
| Incident Priority | Represents incident urgency |
| Agent Open-Ticket Workload | Represents assigned agent workload |

### Weighted Risk Formula

\[
\begin{aligned}
\text{Risk Score} =\;&
(\text{Elapsed SLA Percentage}\times0.50)\\
&+(\text{Priority Weight}\times0.25)\\
&+(\text{Agent Workload Weight}\times0.25)
\end{aligned}
\]

All inputs must be normalized to a 0–100 scale before applying the formula.

### Initial Risk Classification

| Risk Score | Classification |
|---:|---|
| 0–39 | 🟢 Low |
| 40–69 | 🟡 Medium |
| 70–84 | 🟠 High |
| 85–100 | 🔴 Critical |

These are configurable demonstration defaults, not universal ServiceNow SLA standards.

### Evaluation Frequency

The proposed evaluation runs every **15 minutes** through a scheduled Flow Designer process.

### SLA Risk Evaluation Workflow

```mermaid
flowchart TD
    A["Scheduled Flow - Every 15 Minutes"] --> B["Retrieve Active SLA Records"]
    B --> C["Retrieve Associated Incident"]
    C --> D["Calculate Elapsed SLA Percentage"]
    D --> E["Calculate Priority Weight"]
    E --> F["Retrieve Assigned Agent Workload"]
    F --> G["Calculate Workload Weight"]
    G --> H["Calculate Weighted Risk Score"]
    H --> I["Classify Risk"]
    I --> J["Update Risk Information"]
    J --> K{"High or Critical Risk?"}
    K -->|Yes| L["Trigger Escalation / Notification"]
    K -->|No| M["Continue Monitoring"]
    L --> N["Management Visibility"]
    M --> N
```

### Operational Benefits

- Highlights incidents that need attention.
- Helps managers identify overloaded agents.
- Supports proactive intervention.
- Improves workload visibility.
- Provides an explainable risk score.

> **Technical distinction:** This is a deterministic, rules-based calculation. It is not machine learning, predictive AI, or ServiceNow Predictive Intelligence.

---

# 🏗️ 6. Platform Architecture

CampusCare is organized into five logical architecture layers.

### 1. Presentation Layer

The interfaces through which university users and IT teams interact with the platform.

- Student Self-Service Portal.
- Faculty and Staff Support Interface.
- IT Agent Experience.
- Administrator Dashboard.
- CampusPulse Status Board.
- Knowledge Base.
- Virtual Assistant, if available.

### 2. Application Layer

Responsible for core service management capabilities.

- Incident Management.
- Problem Management.
- Knowledge Management.
- Service Catalog.
- SLA Management.
- Reporting and Analytics.

### 3. Automation Layer

Responsible for workflow execution and business logic.

- Flow Designer.
- Business Rules.
- Script Includes.
- Client Scripts.
- Notifications.
- Scheduled Evaluations.

### 4. Data Layer

Stores and manages service management records.

- Incidents.
- Problems.
- Requests.
- Requested Items.
- Catalog Tasks.
- Knowledge Articles.
- CMDB Configuration Items.
- Users.
- Task SLA Records.
- Verified custom application tables.

### 5. Security Layer

Controls access to data and platform functionality.

- Authentication.
- Roles.
- ACLs.
- Record-level authorization.
- Server-side validation.
- Auditability.

---

# 🧩 7. System Architecture

The following diagram represents the intended logical architecture. Actual components and integrations should be aligned with the deployed implementation.

```mermaid
flowchart TB
    subgraph USERS["University Community"]
        S["Students"]
        F["Faculty"]
        ST["University Staff"]
    end

    subgraph PRESENTATION["Presentation Layer"]
        P["CampusCare Self-Service Portal"]
        A["IT Agent Experience"]
        D["Management Dashboard"]
        CP["CampusPulse"]
    end

    subgraph APPLICATION["ServiceNow Application Layer"]
        IM["Incident Management"]
        PM["Problem Management"]
        KM["Knowledge Management"]
        SC["Service Catalog"]
        SLA["SLA Management"]
    end

    subgraph AUTOMATION["Automation and Innovation Layer"]
        FD["Flow Designer"]
        BR["Business Rules"]
        SI["Script Includes"]
        DUP["Duplicate Ticket Linking"]
        RISK["Workload-Weighted SLA Risk"]
        PULSE["CampusPulse Aggregation"]
    end

    subgraph DATA["ServiceNow Data Layer"]
        INC["Incident Records"]
        PROB["Problem Records"]
        CI["CMDB / Service CIs"]
        KB["Knowledge Records"]
        REQ["Request Records"]
        TASKSLA["Task SLA Records"]
    end

    S --> P
    F --> P
    ST --> P

    P --> IM
    P --> KM
    P --> SC

    A --> IM
    A --> PM
    D --> SLA
    D --> RISK
    CP --> CI

    IM --> INC
    PM --> PROB
    KM --> KB
    SC --> REQ
    SLA --> TASKSLA

    INC --> BR
    BR --> SI
    SI --> DUP
    FD --> PULSE
    FD --> RISK

    DUP --> INC
    PULSE --> CI
    RISK --> TASKSLA
```

---

# 🛠️ 8. Technology Stack

CampusCare is designed around the ServiceNow platform.

The following table describes the intended technology areas. Confirm the actual technologies, versions, plugins, and modules against the project implementation before treating this as a verified deployment inventory.

| Category | Technology | Purpose |
|---|---|---|
| Enterprise Platform | ServiceNow | Central application platform |
| ITSM | Incident Management | Incident lifecycle |
| ITSM | Problem Management | Root-cause investigation |
| ITSM | Knowledge Management | Self-service knowledge |
| ITSM | Service Catalog | Service request fulfillment |
| Backend Scripting | GlideRecord | Server-side record operations |
| Backend Scripting | GlideAggregate | Aggregation operations, where used |
| Scripting | JavaScript / GlideScript | Business logic |
| Automation | Flow Designer | Workflow automation |
| Automation | Business Rules | Server-side record logic |
| Reusable Logic | Script Includes | Shared server-side functions |
| Frontend | Service Portal / UI Builder | User-facing interfaces, depending on implementation |
| Data Management | ServiceNow Tables | Record storage |
| Configuration Management | CMDB | Service and CI relationships |
| Security | Roles and ACLs | Access control |
| Reporting | Reports and Dashboards | Operational visibility |
| Development | ServiceNow Studio / App Engine Studio | Application development, depending on access |
| Source Control | GitHub | Repository management |

### Technology Badges

<p align="center">
  <img src="https://img.shields.io/badge/ServiceNow-Platform-293E40?style=for-the-badge&logo=servicenow&logoColor=white" alt="ServiceNow"/>
  <img src="https://img.shields.io/badge/JavaScript-Scripting-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript"/>
  <img src="https://img.shields.io/badge/HTML5-Markup-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5"/>
  <img src="https://img.shields.io/badge/CSS3-Styling-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3"/>
  <img src="https://img.shields.io/badge/GitHub-Source%20Control-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub"/>
</p>

---

# 🧱 9. Core Modules

## 🎓 9.1 Student Self-Service Portal

A centralized interface for students, faculty, and staff to access IT support.

**Intended capabilities:**

- Personalized support dashboard.
- Incident submission.
- Request tracking.
- Knowledge article search.
- Campus service status visibility.
- Support request history.
- Notifications and updates.

**Business value:** Makes support more accessible and reduces dependence on disconnected communication channels.

## 🎫 9.2 Incident Management

Manages reported technology disruptions through a structured lifecycle.

**Intended capabilities:**

- Incident creation.
- Category and subcategory selection.
- Impact and urgency evaluation.
- Priority assignment.
- Assignment group routing.
- Agent investigation.
- Resolution and closure.
- User notifications.

**Business value:** Creates a consistent and traceable incident handling process.

## 🔍 9.3 Problem Management

Supports the investigation of recurring incidents and underlying technical causes.

**Intended capabilities:**

- Problem record creation.
- Related incident association.
- Root-cause investigation.
- Workaround documentation.
- Known error management, where configured.
- Resolution tracking.

**Business value:** Helps move support from repeatedly addressing symptoms toward identifying underlying problems.

## 📚 9.4 Knowledge Management

Provides reusable troubleshooting resources.

**Intended capabilities:**

- Searchable knowledge articles.
- Categorized troubleshooting guides.
- Resolution instructions.
- Article feedback.
- Knowledge reuse during incident handling.

**Business value:** Encourages self-service and consistent support guidance.

## 🛒 9.5 Service Catalog

Provides a structured way to request university IT services.

**Potential request categories:**

- Account and access assistance.
- Software installation.
- Hardware support.
- Network access.
- Printing support.
- Other university technology services.

**Intended capabilities:**

- Request forms.
- Required information validation.
- Approval workflows, where applicable.
- Request fulfillment.
- Status tracking.

**Business value:** Standardizes service requests and makes fulfillment more transparent.

## ⏱️ 9.6 SLA Management

Tracks service commitments and supports escalation.

**Intended capabilities:**

- SLA definitions.
- SLA attachment.
- Timer tracking.
- Breach monitoring.
- Escalation notifications.
- Risk classification.

**Business value:** Improves visibility into service commitments and potential delays.

## 📡 9.7 CampusPulse

Provides a consolidated view of the six selected campus IT services.

**Business value:** Helps users understand reported service conditions before submitting additional incidents.

## 🔗 9.8 Duplicate Detection

Identifies potentially related incidents through weighted similarity scoring.

**Business value:** Supports coordinated investigation of repeated reports.

## 📊 9.9 SLA Risk Center

Displays risk classifications using elapsed SLA percentage, incident priority, and agent workload.

**Business value:** Helps IT managers identify incidents that may require intervention.

## 🤖 9.10 Virtual Assistant

A guided support experience intended to help users discover knowledge articles and submit requests.

Its implementation depends on Virtual Agent availability and licensing. A guided self-service alternative can be used if the required capability is unavailable.

## 📈 9.11 Reporting Dashboard

Provides operational visibility into incidents, workload, SLA performance, and campus service conditions.

**Business value:** Supports informed decisions by IT leadership.

---

# 👥 10. User Roles & Access Control

CampusCare is designed around role-based access.

| Role | Main Responsibilities | Intended Access |
|---|---|---|
| Student | Submit and track support requests | Own authorized records |
| Faculty / Staff | Submit and track support requests | Own authorized records |
| IT Agent | Manage incidents and problems | Authorized operational records |
| IT Manager | Monitor SLA and workload | Management dashboards |
| Administrator | Configure the platform | Authorized administrative access |

### Security Principle

Access must be enforced on the server side through ServiceNow roles and ACLs.

Hiding a button or interface element in the frontend is not a substitute for record-level authorization.

Internal work notes and restricted operational information must not be exposed to unauthorized portal users.

---

# 🔄 11. End-to-End Workflow

### Example: Student Reports a Wi-Fi Problem in the Hostel

Consider a student who cannot connect to the university Wi-Fi.

1. The student opens CampusCare.
2. The student checks CampusPulse.
3. The status board displays the current service condition based on available ServiceNow records.
4. The student searches the Knowledge Base for troubleshooting guidance.
5. If the issue remains unresolved, the student submits an incident.
6. The incident enters the incident processing workflow.
7. The duplicate detection mechanism evaluates eligible existing incidents.
8. If the configured threshold is reached, the new incident is linked to an eligible master incident.
9. Otherwise, the incident continues through normal assignment.
10. The assigned support agent investigates the issue.
11. SLA monitoring tracks the associated service commitment.
12. The workload-aware risk engine evaluates the incident.
13. The support team resolves the underlying issue.
14. The student receives a status update.
15. Feedback can be collected.
16. Management can review relevant operational records and reports.

### Normal Incident vs Duplicate-Linked Incident

| Normal Incident | Duplicate-Linked Incident |
|---|---|
| Continues through normal assignment | Linked to an eligible master incident |
| Investigated through the normal workflow | Supports coordinated investigation |
| Maintains its own incident record | Maintains its own incident record |
| Follows configured SLA handling | Follows the configured relationship and SLA rules |

---

# 🗄️ 12. Database Architecture

CampusCare is intended to use ServiceNow's native data model wherever possible.

### Potential Standard ServiceNow Tables

The following are candidate platform tables. Their actual use and relationships must be verified in the implementation.

| Table | Purpose |
|---|---|
| `incident` | Incident records |
| `problem` | Problem management records |
| `sc_request` | Service requests |
| `sc_req_item` | Requested items |
| `sc_task` | Catalog fulfillment tasks |
| `kb_knowledge` | Knowledge articles |
| `cmdb_ci` | Configuration items |
| `sys_user` | User records |
| `task_sla` | SLA records |

### Logical Entity Relationship Diagram

```mermaid
erDiagram
    SYS_USER ||--o{ INCIDENT : reports
    SYS_USER ||--o{ INCIDENT : assigned_to
    INCIDENT }o--o| CMDB_CI : affects
    INCIDENT }o--o| PROBLEM : related_to
    SYS_USER ||--o{ SC_REQUEST : submits
    SC_REQUEST ||--o{ SC_REQ_ITEM : contains
    SC_REQ_ITEM ||--o{ SC_TASK : fulfilled_by
    INCIDENT ||--o{ TASK_SLA : monitored_by
    PROBLEM }o--o{ INCIDENT : investigates
```

> This is a logical illustration of potential platform relationships, not a verified physical schema. Confirm actual reference fields and cardinalities before using it as an implementation diagram.

### Custom Tables

Any custom tables introduced for CampusCare should be documented with their actual names, fields, references, and purpose.

| Table | Purpose | Important Fields | Relationships |
|---|---|---|---|
| To be verified | Document actual custom table | Document actual fields | Document actual references |

---

# ⚙️ 13. Automation and Business Logic

CampusCare's automation model separates record-level logic from multi-step workflow orchestration.

| Technology | Intended Responsibility |
|---|---|
| Business Rules | Record-triggered server-side logic |
| Script Includes | Reusable server-side functions |
| Flow Designer | Multi-step workflow orchestration |
| Client Scripts | Form-side behaviour and validation |
| Scheduled Flows | Periodic evaluations |
| Notifications | User and agent communications |

### Automation Inventory

| Automation | Trigger | Processing | Intended Outcome |
|---|---|---|---|
| Incident Intake | Incident submission | Validate and process record | Centralized incident |
| Duplicate Detection | Before insert | Weighted matching | Master-child linking |
| CampusPulse | Relevant incident update | Aggregate service incidents | Updated service status |
| SLA Risk Evaluation | Scheduled execution | Calculate risk score | Risk classification |
| Notifications | Configured record or flow events | Generate messages | Timely communication |
| Catalog Fulfillment | Request submission | Approval and task processing | Request fulfillment |

The actual trigger conditions, script names, flow names, and activation states should be added after inspecting the application artifacts.

---

# 🔐 14. Security Architecture

Security is an essential part of a university support platform because it may process personal information and internal operational records.

### Security Considerations

- Authentication through the configured ServiceNow identity mechanism.
- Role-based access to application functionality.
- ACL-based record and field authorization.
- Student record isolation.
- Controlled agent access.
- Manager-specific reporting permissions.
- Protected internal work notes.
- Server-side input validation.
- Auditability of important record changes.
- Protection of credentials and configuration secrets.

### Security Design Principle

**Users should only access the information and operations authorized for their role.**

Never commit passwords, personal access tokens, private student data, or instance secrets to the GitHub repository.

---

# 📊 15. Reporting and Analytics

CampusCare is intended to provide operational visibility to university IT management.

### Potential Dashboard Metrics

| Metric | Purpose |
|---|---|
| Total Incidents | Overall support demand |
| Open Incidents | Current unresolved workload |
| Resolved Incidents | Resolution activity |
| Priority Distribution | Incident urgency |
| Category Distribution | Common issue types |
| SLA Compliance | Service commitment visibility |
| At-Risk Incidents | Early intervention |
| Agent Workload | Work distribution |
| Duplicate Trends | Repeated issue visibility |
| Recurring Problems | Root-cause opportunities |
| Campus Service Health | Service condition visibility |
| Customer Satisfaction | User experience measurement |

These are proposed dashboard indicators. Only metrics backed by configured reports and available data should be described as implemented.

### Management Benefits

- Better workload awareness.
- Improved incident visibility.
- Easier identification of recurring issues.
- More informed prioritization.
- Better understanding of campus service disruptions.

---

# 🖥️ 16. Screenshots and User Interface

A visual showcase should be maintained using genuine screenshots captured from the CampusCare instance.

### Recommended Screenshot Gallery

| Screen | What to Capture |
|---|---|
| Student Portal | Personalized support dashboard |
| Incident Submission | New incident form |
| Incident Workspace | Agent incident handling |
| Problem Management | Related problem records |
| Service Catalog | Available university services |
| Knowledge Base | Search and article experience |
| CampusPulse | Six-service status board |
| Duplicate Detection | Master-child incident relationship |
| SLA Risk Center | Risk classifications |
| Management Dashboard | Operational reports |

### Screenshot Directory

Recommended location:

```text
assets/
└── screenshots/
    ├── student-portal.png
    ├── incident-submission.png
    ├── agent-workspace.png
    ├── problem-management.png
    ├── service-catalog.png
    ├── knowledge-base.png
    ├── campuspulse.png
    ├── duplicate-detection.png
    ├── sla-risk-center.png
    └── management-dashboard.png
```

Add the images to the repository only after capturing the real interfaces. Do not use mock screenshots as evidence of a completed implementation.

---

# 🚀 17. Installation and Configuration

CampusCare is designed as a ServiceNow-native application.

The exact deployment procedure depends on the application scope, source-control configuration, instance permissions, installed plugins, and exported application artifacts.

### Prerequisites

- Access to the authorized ServiceNow instance.
- Appropriate application development permissions.
- Access to the relevant application scope.
- GitHub repository access, if source control is used.
- Required ServiceNow plugins and licenses, where applicable.
- Appropriate roles for configuration and testing.

### Configuration Workflow

#### Step 1 — Access the ServiceNow Instance

Log in to the authorized ServiceNow development instance.

#### Step 2 — Inspect Application Scope

Identify the CampusCare application scope and confirm that development is occurring in the intended application.

#### Step 3 — Configure Application Components

Review and configure the required:

- Tables and fields.
- Business Rules.
- Script Includes.
- Client Scripts.
- Flow Designer workflows.
- Service Catalog items.
- Roles and ACLs.
- Notifications.
- Portal components.
- Reports and dashboards.

#### Step 4 — Configure the Three Innovations

Configure and validate:

1. CampusPulse service aggregation.
2. Duplicate incident matching and linking.
3. Workload-weighted SLA risk evaluation.

#### Step 5 — Configure Source Control

If the application uses ServiceNow Source Control:

- Connect the authorized GitHub repository.
- Verify repository access permissions.
- Select the correct branch.
- Configure the supported authentication method.
- Review update-set handling and source-control history.
- Commit and retrieve changes according to the supported workflow.

> Connecting a repository to ServiceNow Source Control is not automatically equivalent to deploying every application component into another instance. Verify the supported transfer and deployment process for the actual application.

#### Step 6 — Activate and Validate

- Confirm the required configurations.
- Activate applicable flows.
- Verify Business Rules and Script Includes.
- Validate ACL behaviour.
- Test portal access.
- Execute the documented test scenarios.

### Configuration Security

Never place access tokens, passwords, or private credentials in this README or in source-controlled configuration files.

---

# 📁 18. Project Structure

The exact repository structure must reflect the files actually committed to GitHub.

The following is a recommended organizational example, not a claim about the current repository:

```text
CampusCare/
│
├── README.md
│
├── docs/
│   ├── architecture/
│   ├── workflows/
│   ├── database/
│   ├── security/
│   └── testing/
│
├── assets/
│   └── screenshots/
│
├── servicenow/
│   ├── business-rules/
│   ├── script-includes/
│   ├── client-scripts/
│   ├── flows/
│   ├── service-catalog/
│   ├── portal/
│   ├── security/
│   └── reports/
│
└── tests/
    ├── functional/
    ├── integration/
    └── user-acceptance/
```

Replace this example with the actual GitHub repository tree when the repository contents are available.

---

# 🧪 19. Testing and Validation

A reliable university support platform requires functional, integration, security, and user-acceptance testing.

### Recommended Test Coverage

| Test ID | Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| CC-001 | Create incident | Incident record is created | Not recorded | NOT TESTED |
| CC-002 | Calculate priority | Expected priority is assigned | Not recorded | NOT TESTED |
| CC-003 | Assign incident | Correct assignment logic runs | Not recorded | NOT TESTED |
| CC-004 | Detect duplicate | Matching incident is identified | Not recorded | NOT TESTED |
| CC-005 | Calculate Jaccard similarity | Similarity is calculated correctly | Not recorded | NOT TESTED |
| CC-006 | CampusPulse aggregation | Service status follows configured rules | Not recorded | NOT TESTED |
| CC-007 | Service recovery | Status is recalculated after recovery | Not recorded | NOT TESTED |
| CC-008 | Attach SLA | Applicable SLA is attached | Not recorded | NOT TESTED |
| CC-009 | Calculate SLA risk | Weighted score is calculated | Not recorded | NOT TESTED |
| CC-010 | Agent workload | Workload is evaluated correctly | Not recorded | NOT TESTED |
| CC-011 | Submit catalog request | Request is created | Not recorded | NOT TESTED |
| CC-012 | Approval workflow | Configured approval is triggered | Not recorded | NOT TESTED |
| CC-013 | Knowledge search | Relevant articles are discoverable | Not recorded | NOT TESTED |
| CC-014 | Role-based access | Unauthorized access is denied | Not recorded | NOT TESTED |
| CC-015 | Notifications | Configured notification is generated | Not recorded | NOT TESTED |
| CC-016 | Responsive portal | Interface adapts to supported screens | Not recorded | NOT TESTED |

**Testing policy:** Mark a scenario PASS only after executing it and recording supporting evidence. Do not treat proposed test cases as completed tests.

---

# 🔮 20. Future Enhancements

CampusCare can be extended with additional university technology integrations and capabilities.

| Enhancement | Potential Benefit |
|---|---|
| University LMS Integration | Better visibility into learning platform issues |
| ERP Integration | Connected administrative support |
| Campus Identity Directory | Simplified identity and access workflows |
| Email-to-Incident Integration | Centralized email-based support intake |
| Network Monitoring Integration | Actual infrastructure health signals |
| Mobile-First Enhancements | Easier access from mobile devices |
| Advanced Knowledge Recommendations | More relevant self-service guidance |
| Expanded Service Analytics | Better operational insights |
| Now Assist Integration | AI-assisted workflows, subject to licensing |
| Performance Analytics | Advanced performance measurement, subject to availability |

These are potential future enhancements, not claims of current functionality.

---

# 👨‍💻 21. Team Agentic Minds

<p align="center">
  <img src="https://img.shields.io/badge/Team-Agentic%20Minds-6C63FF?style=for-the-badge" alt="Agentic Minds"/>
  <img src="https://img.shields.io/badge/Event-HACKNOW%202026-0EA5E9?style=for-the-badge" alt="HACKNOW 2026"/>
</p>

**Institution:** Aditya University  
**Project:** CampusCare  
**Hackathon:** HACKNOW 2026  
**Team:** Agentic Minds

### Our Team

| Team Member | Responsibility |
|---|---|
| **L. Sarath Sai Kiran** | Team Lead & Solution Architect |
| **K. Naga Venkata Durga Tejaswini** | Workflow Automation & Rules Engineering Lead |
| **T. Chandra Moulika** | Service Portal & Knowledge Management Lead |
| **K. Satish Reddy** | Incident & Problem Management Lead |
| **V. Nani** | Reporting & SLA Analytics Lead |
| **Y. Vinay Kumar** | Service Catalog & Request Fulfillment Lead |

### Our Goal

To demonstrate how ServiceNow can be used to modernize university IT support through structured service management, explainable automation, and practical operational innovation.

---

# 🙏 22. Acknowledgements

We would like to express our appreciation to:

- **Aditya University** for providing the academic environment and opportunity to work on an industry-oriented project.
- **HACKNOW 2026 organizers** for creating a platform to explore practical technology solutions.
- **ServiceNow** for its enterprise service management platform and developer resources.
- Our faculty, mentors, and supporters for their guidance and encouragement.

---

# 📚 23. References

The following official resources provide a starting point for understanding the platform technologies used in the CampusCare design.

| Resource | Link |
|---|---|
| ServiceNow Developer Portal | https://developer.servicenow.com/dev.do |
| ServiceNow Product Documentation | https://docs.servicenow.com |
| ServiceNow Flow Designer Documentation | https://docs.servicenow.com |
| ServiceNow Community | https://www.servicenow.com/community/ |

---

<p align="center">
  <h2>🏫 CampusCare</h2>
  <strong>One Campus. One Helpdesk. One Intelligent Support Experience.</strong>
  <br/><br/>
  Built with dedication by <strong>Team Agentic Minds</strong>
  <br/>
  HACKNOW 2026 | Aditya University
  <br/><br/>
  <em>Modernizing university IT support, one incident at a time.</em>
</p>
