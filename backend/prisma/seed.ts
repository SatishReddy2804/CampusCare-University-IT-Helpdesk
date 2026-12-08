import { PrismaClient, Role, IncidentState, ServiceStatus, ProblemState } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding CampusCare database...');

  const passwordHash = await bcrypt.hash('CampusCare@2026', 10);

  // 1. Seed Users (Demo accounts for all 4 roles)
  const student = await prisma.user.upsert({
    where: { email: 'student@adityauniversity.edu' },
    update: {},
    create: {
      email: 'student@adityauniversity.edu',
      passwordHash,
      name: 'Aarav Sharma',
      role: Role.STUDENT,
      department: 'Computer Science & Engineering',
      title: 'B.Tech Student',
    },
  });

  const faculty = await prisma.user.upsert({
    where: { email: 'faculty@adityauniversity.edu' },
    update: {},
    create: {
      email: 'faculty@adityauniversity.edu',
      passwordHash,
      name: 'Dr. Priya Nair',
      role: Role.STUDENT,
      department: 'Information Technology',
      title: 'Associate Professor',
    },
  });

  const agent1 = await prisma.user.upsert({
    where: { email: 'agent@adityauniversity.edu' },
    update: {},
    create: {
      email: 'agent@adityauniversity.edu',
      passwordHash,
      name: 'Vikram Reddy',
      role: Role.AGENT,
      department: 'Campus IT Operations',
      title: 'L2 Support Specialist',
    },
  });

  const agent2 = await prisma.user.upsert({
    where: { email: 'agent2@adityauniversity.edu' },
    update: {},
    create: {
      email: 'agent2@adityauniversity.edu',
      passwordHash,
      name: 'Sneha Patel',
      role: Role.AGENT,
      department: 'Network & Infrastructure',
      title: 'Network Support Engineer',
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@adityauniversity.edu' },
    update: {},
    create: {
      email: 'manager@adityauniversity.edu',
      passwordHash,
      name: 'Rajesh Kumar',
      role: Role.MANAGER,
      department: 'University IT Services',
      title: 'IT Service Delivery Manager',
    },
  });

  const admin = await prisma.user.upsert({
    where: { email: 'admin@adityauniversity.edu' },
    update: {},
    create: {
      email: 'admin@adityauniversity.edu',
      passwordHash,
      name: 'Ananya Verma',
      role: Role.ADMIN,
      department: 'Enterprise Systems',
      title: 'Platform Administrator',
    },
  });

  // 2. Seed SLA Risk Configuration (matches ServiceNow x_460303_campusc_0_risk_cfg)
  await prisma.slaRiskConfig.upsert({
    where: { name: 'Default CampusCare Risk Policy' },
    update: {},
    create: {
      name: 'Default CampusCare Risk Policy',
      active: true,
      slaWeight: 0.5,
      priorityWeight: 0.25,
      workloadWeight: 0.25,
      lowMax: 39,
      mediumMax: 69,
      highMax: 84,
      duplicateThreshold: 70,
      evalIntervalMinutes: 15,
    },
  });

  // 3. Seed 6 CampusPulse Services
  const servicesData = [
    {
      number: 'SVC0001',
      name: 'Campus Wi-Fi',
      slug: 'wifi',
      status: ServiceStatus.DEGRADED,
      description: 'Eduroam & Aditya-Campus wireless network across academic blocks, hostels, and labs.',
      icon: 'wifi',
      incidentCount: 3,
      order: 1,
    },
    {
      number: 'SVC0002',
      name: 'ERP System',
      slug: 'erp',
      status: ServiceStatus.OPERATIONAL,
      description: 'Student attendance, fee portal, gradebooks, and faculty academic administration.',
      icon: 'building',
      incidentCount: 1,
      order: 2,
    },
    {
      number: 'SVC0003',
      name: 'Learning Management System',
      slug: 'lms',
      status: ServiceStatus.OPERATIONAL,
      description: 'Course materials, assignment submissions, quizzes, and lecture recordings.',
      icon: 'book-open',
      incidentCount: 0,
      order: 3,
    },
    {
      number: 'SVC0004',
      name: 'VPN Service',
      slug: 'vpn',
      status: ServiceStatus.OPERATIONAL,
      description: 'Secure remote access to campus research databases, internal servers, and lab VMs.',
      icon: 'shield',
      incidentCount: 1,
      order: 4,
    },
    {
      number: 'SVC0005',
      name: 'Printing Services',
      slug: 'printing',
      status: ServiceStatus.OPERATIONAL,
      description: 'Cloud print stations across the Central Library, Innovation Hub, and departments.',
      icon: 'printer',
      incidentCount: 0,
      order: 5,
    },
    {
      number: 'SVC0006',
      name: 'Library Systems',
      slug: 'library',
      status: ServiceStatus.OPERATIONAL,
      description: 'Digital catalog search, IEEE/ACM journal proxy, and self-checkout kiosks.',
      icon: 'library',
      incidentCount: 0,
      order: 6,
    },
  ];

  const services: Record<string, any> = {};
  for (const svc of servicesData) {
    services[svc.slug] = await prisma.campusService.upsert({
      where: { slug: svc.slug },
      update: {},
      create: svc,
    });
  }

  // 4. Seed Problem Record
  const wifiProblem = await prisma.problem.upsert({
    where: { number: 'PRB0001001' },
    update: {},
    create: {
      number: 'PRB0001001',
      shortDescription: 'Intermittent RADIUS authentication drops in Block B Wi-Fi access points',
      description: 'Multiple students in Block B Lecture Halls reporting 802.1X authentication timeouts during peak morning lecture transitions.',
      state: ProblemState.ROOT_CAUSE_ANALYSIS,
      priority: 2,
      rootCause: 'Primary RADIUS controller experiencing connection pool exhaustion under concurrent 9:00 AM roaming bursts.',
      workaround: 'Reconnect to Aditya-Campus SSID or toggle Wi-Fi adapter off/on to force secondary controller handshake.',
      assignedToId: agent2.id,
    },
  });

  // 5. Seed Incidents (including Master + Duplicate pair + SLA Risk examples)
  const now = Date.now();
  const inc1 = await prisma.incident.upsert({
    where: { number: 'INC0010001' },
    update: {},
    create: {
      number: 'INC0010001',
      shortDescription: 'Campus Wi-Fi dropping in Block B Lecture Hall 204',
      description: 'Unable to stay connected to Eduroam / Aditya-Campus Wi-Fi in Block B Room 204. Authentication keeps timing out.',
      category: 'Network',
      subcategory: 'Wi-Fi',
      location: 'Block B - Room 204',
      impact: 1,
      urgency: 2,
      priority: 2,
      state: IncidentState.IN_PROGRESS,
      assignmentGroup: 'Network & Infrastructure',
      callerId: student.id,
      assignedToId: agent1.id,
      campusServiceId: services.wifi.id,
      problemId: wifiProblem.id,
      isMaster: true,
      dupCount: 1,
      slaTargetMinutes: 120,
      slaStartedAt: new Date(now - 95 * 60 * 1000),
      riskScore: 76,
      riskLevel: 'HIGH',
      riskReason: 'SLA: 79% elapsed (w:0.5), Priority: P2 (75/100, w:0.25), Workload: 70/100 (w:0.25)',
      lastRiskEval: new Date(),
    },
  });

  const inc2 = await prisma.incident.upsert({
    where: { number: 'INC0010002' },
    update: {},
    create: {
      number: 'INC0010002',
      shortDescription: 'Wi-Fi authentication timeout in Block B Lecture Hall 204',
      description: 'Campus Wi-Fi keeps dropping and timing out during lecture in Block B 204.',
      category: 'Network',
      subcategory: 'Wi-Fi',
      location: 'Block B - Room 204',
      impact: 2,
      urgency: 2,
      priority: 3,
      state: IncidentState.IN_PROGRESS,
      assignmentGroup: 'Network & Infrastructure',
      callerId: faculty.id,
      assignedToId: agent1.id,
      campusServiceId: services.wifi.id,
      problemId: wifiProblem.id,
      duplicateOfId: inc1.id,
      slaTargetMinutes: 240,
      slaStartedAt: new Date(now - 60 * 60 * 1000),
      riskScore: 42,
      riskLevel: 'MEDIUM',
      riskReason: 'SLA: 25% elapsed (w:0.5), Priority: P3 (50/100, w:0.25), Workload: 70/100 (w:0.25)',
      lastRiskEval: new Date(),
    },
  });

  await prisma.duplicateIncidentLink.upsert({
    where: { number: 'DUP0001001' },
    update: {},
    create: {
      number: 'DUP0001001',
      masterIncidentId: inc1.id,
      duplicateIncidentId: inc2.id,
      similarityScore: 86,
      categoryMatch: true,
      locationMatch: true,
      keywordScore: 65,
      matchDetails: 'Category: 100/100, Location/CI: 100/100, Keywords: 65/100, Total: 86/100',
    },
  });

  const inc3 = await prisma.incident.upsert({
    where: { number: 'INC0010003' },
    update: {},
    create: {
      number: 'INC0010003',
      shortDescription: 'ERP fee receipt PDF download returns 502 error',
      description: 'When clicking Download Receipt in the ERP Student Portal, the page hangs and shows 502 Bad Gateway.',
      category: 'Software',
      subcategory: 'ERP',
      location: 'Online Portal',
      impact: 2,
      urgency: 1,
      priority: 2,
      state: IncidentState.NEW,
      assignmentGroup: 'Enterprise Applications',
      callerId: student.id,
      assignedToId: agent2.id,
      campusServiceId: services.erp.id,
      slaTargetMinutes: 120,
      slaStartedAt: new Date(now - 110 * 60 * 1000),
      riskScore: 88,
      riskLevel: 'CRITICAL',
      riskReason: 'SLA: 92% elapsed (w:0.5), Priority: P2 (75/100, w:0.25), Workload: 90/100 (w:0.25)',
      lastRiskEval: new Date(),
    },
  });

  const inc4 = await prisma.incident.upsert({
    where: { number: 'INC0010004' },
    update: {},
    create: {
      number: 'INC0010004',
      shortDescription: 'VPN split-tunnel certificate expired on macOS Sequoia',
      description: 'Campus VPN client fails to connect from off-campus with TLS certificate verification warning.',
      category: 'Network',
      subcategory: 'VPN',
      location: 'Off-Campus / Remote',
      impact: 3,
      urgency: 2,
      priority: 3,
      state: IncidentState.RESOLVED,
      assignmentGroup: 'Network & Infrastructure',
      callerId: student.id,
      assignedToId: agent2.id,
      campusServiceId: services.vpn.id,
      resolvedAt: new Date(now - 3 * 60 * 60 * 1000),
      resolutionNotes: 'Issued updated root CA profile and verified Cisco AnyConnect handshake.',
      riskScore: 18,
      riskLevel: 'LOW',
      riskReason: 'Resolved prior to SLA breach',
      lastRiskEval: new Date(),
    },
  });

  // Add public comment & internal work note to inc1
  const existingComments = await prisma.incidentComment.count({ where: { incidentId: inc1.id } });
  if (existingComments === 0) {
    await prisma.incidentComment.createMany({
      data: [
        {
          incidentId: inc1.id,
          authorId: agent1.id,
          isWorkNote: false,
          content: 'We are investigating the Wi-Fi authentication timeouts in Block B Room 204 and have linked this to an active network problem record.',
        },
        {
          incidentId: inc1.id,
          authorId: agent1.id,
          isWorkNote: true,
          content: 'INTERNAL: Checked Aruba controller logs — RADIUS pool saturation observed at 09:05 IST. Escalated to Network team (PRB0001001).',
        },
      ],
    });
  }

  // 6. Seed Knowledge Articles (9 categories)
  const kbArticles = [
    {
      number: 'KB0010001',
      title: 'How to Connect to Aditya-Campus & Eduroam Wi-Fi',
      summary: 'Step-by-step setup guide for Windows, macOS, iOS, and Android devices using 802.1X credentials.',
      category: 'Wi-Fi',
      featured: true,
      viewCount: 1420,
      helpfulCount: 312,
      content: `## Connecting to Campus Wi-Fi\n\n1. Open your device's Wi-Fi settings and select **Aditya-Campus** or **eduroam**.\n2. Enter your university email (\`rollnumber@adityauniversity.edu\`) as the identity.\n3. Enter your SSO portal password.\n4. When prompted on iOS/macOS, trust the \`radius.adityauniversity.edu\` certificate.\n\n### Troubleshooting\n- Forget the network and re-enter credentials after a password reset.\n- Ensure Private MAC / Randomized MAC is disabled if you experience DHCP drops.`,
    },
    {
      number: 'KB0010002',
      title: 'Setting Up University VPN for Off-Campus Research Access',
      summary: 'Install and configure the campus VPN client to access IEEE journals, lab servers, and ERP off-campus.',
      category: 'VPN',
      featured: true,
      viewCount: 890,
      helpfulCount: 194,
      content: `## Campus VPN Setup\n\n1. Download the AnyConnect client from the Software Catalog.\n2. Connect to gateway \`vpn.adityauniversity.edu\`.\n3. Sign in with your university SSO credentials and approve the MFA push.`,
    },
    {
      number: 'KB0010003',
      title: 'Resetting Your University SSO & ERP Password',
      summary: 'Self-service password recovery and MFA re-enrollment instructions for students and faculty.',
      category: 'Password Reset',
      featured: true,
      viewCount: 2150,
      helpfulCount: 540,
      content: `## Password Reset Guide\n\n1. Visit the identity self-service portal.\n2. Verify via your registered mobile number or recovery email.\n3. Choose a passphrase of at least 12 characters.\n\nNote: Password changes sync to Wi-Fi, LMS, and ERP within 5 minutes.`,
    },
    {
      number: 'KB0010004',
      title: 'LMS Assignment Upload & Browser Compatibility Checklist',
      summary: 'Resolve file upload errors, session timeouts, and video playback issues in the Learning Management System.',
      category: 'LMS',
      featured: false,
      viewCount: 640,
      helpfulCount: 128,
      content: `## LMS Troubleshooting\n\n- Use Chrome, Edge, or Firefox (latest 2 versions).\n- Maximum single file upload size is 100 MB.\n- Clear cookies for \`lms.adityauniversity.edu\` if you see a 403 CSRF error.`,
    },
    {
      number: 'KB0010005',
      title: 'Using Campus Cloud Print Stations',
      summary: 'How to submit print jobs from your laptop and release them at any library or department kiosk.',
      category: 'Printing',
      featured: false,
      viewCount: 510,
      helpfulCount: 95,
      content: `## Cloud Printing\n\n1. Upload your PDF to the Print Portal.\n2. Walk up to any campus Ricoh/HP station.\n3. Tap your Student ID card to release the job.`,
    },
  ];

  for (const kb of kbArticles) {
    await prisma.knowledgeArticle.upsert({
      where: { number: kb.number },
      update: {},
      create: {
        ...kb,
        authorId: agent1.id,
      },
    });
  }

  // 7. Seed Service Catalog Items
  const catalogItems = [
    {
      name: 'Software Installation',
      category: 'Software',
      shortDescription: 'Request licensed academic software (MATLAB, AutoCAD, JetBrains, SPSS) on lab or personal devices.',
      description: 'Submit a request for university-licensed software provisioning or license key activation.',
      icon: 'download',
      order: 1,
      variablesSchema: [
        { name: 'software_name', label: 'Software Name & Version', type: 'text', required: true },
        { name: 'device_type', label: 'Device Type', type: 'select', options: ['Personal Laptop', 'University Lab PC', 'Faculty Workstation'], required: true },
        { name: 'justification', label: 'Course / Research Justification', type: 'textarea', required: true },
      ],
    },
    {
      name: 'University Account Access',
      category: 'Account and Access',
      shortDescription: 'Request new portal access, departmental shared drive permissions, or role updates.',
      description: 'Provision access to university academic systems, departmental repositories, or collaboration tools.',
      icon: 'user-check',
      order: 2,
      variablesSchema: [
        { name: 'system_name', label: 'Target System', type: 'select', options: ['ERP Portal', 'LMS Instructor Access', 'GitHub Enterprise', 'HPC Cluster'], required: true },
        { name: 'access_level', label: 'Requested Access Level', type: 'text', required: true },
      ],
    },
    {
      name: 'Password Reset',
      category: 'Account and Access',
      shortDescription: 'Assisted password or MFA reset when locked out of your university SSO account.',
      description: 'Use this request if self-service password recovery is unavailable or your MFA device was replaced.',
      icon: 'key-round',
      order: 3,
      variablesSchema: [
        { name: 'university_id', label: 'University Roll / Employee ID', type: 'text', required: true },
        { name: 'reason', label: 'Lockout Reason', type: 'select', options: ['Forgot Password', 'New Phone / Lost MFA', 'Account Locked'], required: true },
      ],
    },
    {
      name: 'Device Loaner',
      category: 'Hardware',
      shortDescription: 'Short-term laptop, projector, or webcam loaner for classes, exams, or hackathons.',
      description: 'Borrow IT equipment from the Campus Media & Equipment Desk for academic use.',
      icon: 'laptop',
      order: 4,
      variablesSchema: [
        { name: 'equipment', label: 'Equipment Needed', type: 'select', options: ['Laptop (Windows)', 'Laptop (macOS)', 'Portable Projector', 'USB-C Hub & Charger'], required: true },
        { name: 'duration_days', label: 'Needed Duration (Days)', type: 'text', required: true },
      ],
    },
    {
      name: 'VPN Access',
      category: 'Network',
      shortDescription: 'Request remote VPN provisioning for off-campus lab and research network access.',
      description: 'Enable secure SSL VPN access to internal university subnets.',
      icon: 'shield',
      order: 5,
      variablesSchema: [
        { name: 'operating_system', label: 'Operating System', type: 'select', options: ['Windows 11', 'macOS', 'Ubuntu / Linux'], required: true },
        { name: 'target_subnet', label: 'Required Resource (e.g., Library Proxy, CSE Lab)', type: 'text', required: true },
      ],
    },
    {
      name: 'Lab Equipment Support',
      category: 'Hardware',
      shortDescription: 'Request workstation imaging, dual-boot setup, or hardware repair in academic labs.',
      description: 'Schedule IT technician support for computer labs and classroom AV podiums.',
      icon: 'monitor',
      order: 6,
      variablesSchema: [
        { name: 'lab_location', label: 'Building & Lab Number', type: 'text', required: true },
        { name: 'details', label: 'Workstation / AV Details', type: 'textarea', required: true },
      ],
    },
  ];

  for (const item of catalogItems) {
    await prisma.serviceCatalogItem.upsert({
      where: { name: item.name },
      update: {},
      create: item,
    });
  }

  // 8. Seed Feedback on resolved incident inc4
  await prisma.feedback.upsert({
    where: { number: 'FBK0001001' },
    update: {},
    create: {
      number: 'FBK0001001',
      incidentId: inc4.id,
      userId: student.id,
      rating: 5,
      comments: 'Quick resolution! The updated VPN profile fixed the macOS certificate issue immediately.',
    },
  });

  // 9. Seed Notifications
  const notifCount = await prisma.notification.count({ where: { userId: student.id } });
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: student.id,
          title: 'Incident Update: INC0010001',
          message: 'Vikram Reddy added a comment on your Wi-Fi incident in Block B Room 204.',
          type: 'info',
          linkUrl: `/requests/${inc1.id}`,
        },
        {
          userId: student.id,
          title: 'Incident Resolved: INC0010004',
          message: 'Your VPN certificate incident has been resolved. Please share your feedback.',
          type: 'success',
          linkUrl: `/requests/${inc4.id}`,
        },
        {
          userId: agent1.id,
          title: 'High SLA Risk Alert: INC0010001',
          message: 'INC0010001 reached Risk Score 76 (HIGH). 79% of SLA elapsed.',
          type: 'warning',
          linkUrl: `/agent/incidents/${inc1.id}`,
        },
      ],
    });
  }

  console.log('CampusCare seed completed successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
