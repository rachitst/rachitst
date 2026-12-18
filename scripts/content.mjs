// All profile copy lives here. Edit, then run: node scripts/build-static.mjs
export const profile = {
  name: 'Rachit Chheda',
  eyebrow: 'COMPUTER ENGINEERING  /  MUMBAI, INDIA',
  role: 'Software Engineer  ·  Full-Stack Developer',
  tagline:
    'I build production-grade web platforms, from fintech ledgers and fraud engines to AI-powered developer tools.',
  about:
    'Computer Engineering graduate who likes taking an idea all the way to a deployed product. Lately that has meant Finora, a simulated retail bank with a real fraud engine behind every payment, and a summer on the technology side of Barclays in Pune.',
  chips: ["SPIT '27 · CGPA 9.3", "Barclays Tech Intern '26", '6x hackathon podiums'],
};

export const sections = [
  ['journey', 'Journey', 'From a diploma classroom to Barclays'],
  ['projects', 'Featured projects', 'Every card opens a live product'],
  ['hackathons', 'Hackathons', 'Six podiums, one national win'],
  ['skills', 'Toolbox', 'Everything here has shipped'],
  ['activity', 'GitHub activity', 'Fresh from the GitHub API'],
  ['connect', 'Connect', 'Always up for a good conversation'],
];

export const glance = [
  ['9.3', 'CGPA, B.E. Computer Engineering at SPIT Mumbai'],
  ['96.33%', 'Diploma in Computer Engineering, GP Mumbai'],
  ['6x', 'Hackathon podiums, including a national-level win'],
  ['Barclays', 'Technology Intern in Pune, summer 2026'],
];

export const quote = {
  lines: ['Hackathons taught me to ship in 24 hours.', 'Production taught me why the 25th hour matters.'],
  by: 'RACHIT CHHEDA  /  HOW I BUILD',
};

export const timeline = [
  {
    when: '2021 - 2024',
    title: 'Diploma in Computer Engineering',
    body: 'Government Polytechnic Mumbai. Graduated with 96.33%.',
  },
  {
    when: '2023 - 2025',
    title: 'First industry internships',
    body: 'Pineapple Design, then Brave AI Labs (frontend for the Talent AQ hiring platform) and KnitKnot Technologies (full-stack on CureNet, a hospital management system, with Docker and Kubernetes).',
  },
  {
    when: 'Aug 2024',
    title: 'Joined SPIT, Mumbai',
    body: 'B.E. Computer Engineering at Sardar Patel Institute of Technology. Current CGPA 9.3, graduating in 2027.',
  },
  {
    when: '2025',
    title: 'Six hackathon podiums',
    tag: 'NATIONAL WIN',
    body: 'Winner at the national-level TechHorizon 2025 with HopeBridge, domain wins at Technova and SE Hack, plus three runner-up finishes.',
  },
  {
    when: '2025 - 2026',
    title: 'From hackathon builds to products',
    body: 'Shipped SpectraGuard, FinSync, KindHearts and ExamShield, then Finora: a simulated retail bank with a double-entry ledger and a hybrid fraud engine.',
  },
  {
    when: 'Jun - Aug 2026',
    title: 'Technology Intern, Barclays',
    hot: true,
    body: 'Enterprise software engineering in Pune with Angular, Node.js, Docker and OpenShift.',
  },
];

export const projects = [
  {
    slug: 'finora',
    flagship: true,
    kicker: 'FLAGSHIP  /  FINTECH',
    name: 'Finora',
    sub: 'PBIP: Personal Banking Intelligence Platform',
    body: 'A simulated retail bank engineered like a regulated product: a double-entry ledger with idempotent payments, a hybrid fraud engine (explainable rules, LightGBM and Isolation Forest), an MFA-protected staff console and an AI assistant. Synthetic data only.',
    stack: ['FastAPI', 'React', 'TypeScript', 'PostgreSQL', 'LightGBM', 'Docker', 'Oracle Cloud'],
    cta: 'Open the live demo  ->  pbip.duckdns.org',
  },
  {
    slug: 'hopebridge',
    win: true,
    kicker: 'NATIONAL-LEVEL WINNER  /  TECHHORIZON 2025',
    name: 'HopeBridge',
    body: 'Goods-based donations with zero direct fund transfers. Born as HopeBridge in a hackathon, rebuilt as KindHearts with a multi-agent LLM system, geospatial matching and LLM observability.',
    stack: ['MERN', 'TypeScript', 'Multi-agent LLM', 'Opik'],
    cta: 'Live as KindHearts  ->',
  },
  {
    slug: 'spectraguard',
    kicker: 'AI CODE SECURITY AUDITOR',
    name: 'SpectraGuard',
    body: 'Connects to GitHub and runs four-layer security scans: secrets and pattern analysis, OSV dependency checks, AI code review and commit health, with scored PDF reports.',
    stack: ['React', 'Node.js', 'Express', 'PostgreSQL'],
    cta: 'Open the live demo  ->',
  },
  {
    slug: 'examshield',
    kicker: 'LOCAL-FIRST EXAM PLATFORM',
    name: 'ExamShield',
    body: 'Keeps exams fair on bad networks: server-authoritative timing, local-first answer persistence, session recovery, face verification and full audit logging.',
    stack: ['React', 'TypeScript', 'Supabase', 'IndexedDB'],
    cta: 'Open the live demo  ->',
  },
  {
    slug: 'finsync',
    kicker: 'M&A DEAL SCREENING',
    name: 'FinSync',
    body: 'Scores potential mergers between public companies with a Financial Synergy Score and an HHI-based Regulatory Risk Score, on cached, rate-limited market data.',
    stack: ['React', 'FastAPI', 'Python', 'PostgreSQL'],
    cta: 'Open the live demo  ->',
  },
];

export const skills = [
  ['Languages', ['TypeScript', 'JavaScript', 'Python', 'Java', 'Kotlin', 'SQL']],
  ['Frontend', ['React', 'Next.js', 'Angular', 'Redux', 'Tailwind CSS']],
  ['Backend', ['Node.js', 'Express', 'FastAPI', 'Spring Boot', 'GraphQL', 'Socket.IO']],
  ['Data', ['PostgreSQL', 'MongoDB', 'MySQL', 'Redis']],
  ['AI / ML', ['LightGBM', 'scikit-learn', 'PyTorch', 'LangGraph', 'RAG']],
  ['DevOps', ['Docker', 'Kubernetes', 'OpenShift', 'GitHub Actions', 'Jenkins', 'SonarQube']],
];

export const links = [
  ['portfolio', 'Portfolio', 'rachit-chheda.netlify.app'],
  ['linkedin', 'LinkedIn', 'in/rachit-chheda'],
  ['github', 'GitHub', '@rachitst'],
  ['email', 'Email', 'rachitchheda16@gmail.com'],
];

// rank: 1 = winner (trophy), 2 and 3 = runner-up places
export const hackathons = [
  { slug: 'techhorizon', rank: 1, event: 'TechHorizon 2025', result: 'WINNER / NATIONAL LEVEL', built: 'HopeBridge, donation platform' },
  { slug: 'technova', rank: 1, event: 'Technova', result: 'DOMAIN WINNER', built: 'WealthWise, AI finance advisor' },
  { slug: 'sehack', rank: 1, event: 'SE Hack, SPIT', result: 'DOMAIN WINNER / WEB DEV', built: 'Doraemon, live inventory system' },
  { slug: 'err404', rank: 2, event: 'Err 404 6.0', result: '1ST RUNNER-UP', built: 'HealthMate, medical chatbot' },
  { slug: 'odyssey', rank: 3, event: 'Frontend Odyssey', result: '2ND RUNNER-UP', built: 'CodeCore, gamified DSA learning' },
  { slug: 'codefolio', rank: 3, event: 'CodeFolio, SPIT', result: '2ND RUNNER-UP', built: 'Developer portfolio showcase' },
];
