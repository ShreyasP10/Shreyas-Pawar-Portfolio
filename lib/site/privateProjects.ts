import type { Collaborator, Project } from './types'

const ATHARVA: Collaborator = {
  name: 'Atharva Mahajan',
  href: 'https://github.com/mahajanatharva1042',
  avatar: 'https://avatars.githubusercontent.com/u/293110789?v=4',
}

const MAAZ: Collaborator = {
  name: 'Maaz',
  href: 'https://github.com/The-Deep-99',
  avatar: 'https://avatars.githubusercontent.com/u/165475741?v=4',
}

const privateProject = (
  name: string,
  title: string,
  description: string,
  topics: string[],
  extra: Partial<Project> = {},
): Project => ({
  name,
  title,
  description,
  topics,
  full_name: 'private project',
  html_url: '',
  homepage: null,
  language: null,
  stargazers_count: 0,
  forks_count: 0,
  fork: false,
  archived: false,
  pushed_at: '',
  created_at: '',
  license: null,
  category: 'Private',
  featured: true,
  links: [],
  icon: null,
  status: 'private',
  isPrivate: true,
  ...extra,
})

export const PRIVATE_PROJECTS: Project[] = [
  privateProject(
    'cropiq',
    'CropIQ',
    'AI-powered crop disease detection platform with an Android app built in Java and a Next.js web portal. A TensorFlow Lite CNN identifies crop diseases on-device, recommends treatment and prevention, and syncs updates through Firebase.',
    ['android', 'tensorflow', 'firebase', 'computer-vision'],
    {
      language: 'Java',
      category: 'Mobile',
      html_url: 'https://github.com/ShreyasP10/CropIQ-Crop-Disease-Detection-App',
      homepage: 'https://cropiq-web-portal.vercel.app',
      collaborators: [ATHARVA, MAAZ],
    },
  ),
  privateProject(
    'samp-chat-in',
    'Samp.Chat.In',
    'Private communication and productivity platform with whitelisted access. It combines chat, records, sharing, meetings, schedules and AI assistance on a personal server, with strong privacy and access-control defaults.',
    ['privacy', 'chat', 'meetings', 'ai'],
    {
      collaborators: [ATHARVA],
      readme: {
        title: 'Samp.Chat.In',
        tagline: 'Private communication and productivity, on your own server.',
        sections: [
          {
            heading: 'Overview',
            paragraphs: [
              'Samp.Chat.In is a private communication and productivity platform with whitelisted access. It brings chat, records, sharing, meetings, schedules and AI assistance together in one place, hosted on a personal server with strong privacy and access-control defaults.',
              'Most everyday collaboration leaks into public platforms — chats in one app, files in another, schedules in a third, all on someone else\u2019s cloud. Samp.Chat.In takes the opposite approach: private by default, hosted on infrastructure you control, for a trusted circle only.',
            ],
          },
          {
            heading: 'Core modules',
            table: {
              headers: ['Module', 'What it does'],
              rows: [
                ['Chat', 'Direct and group conversations inside the private workspace'],
                ['Records', 'Personal and shared records, searchable and organized'],
                ['Sharing', 'Share files, notes and links only with whitelisted people'],
                ['Meetings', 'Plan and run meetings without leaving the platform'],
                ['Schedules', 'Calendars and reminders for the people and work that matter'],
                ['AI assistance', 'Summarize, search and organize across your workspace'],
                ['Stryva', 'Pattern-based DSA learning, integrated alongside Samp.Chat.In'],
              ],
            },
          },
          {
            heading: 'Access and privacy model',
            bullets: [
              'Whitelisted access only — no public sign-ups, no strangers',
              'Invite-based entry — you join because someone vouched for you',
              'Least-access defaults — people see only what they need to see',
              'Personal-server hosting — data stays on infrastructure the community controls',
              'Privacy first — access control is a design principle, not a settings afterthought',
            ],
          },
          {
            heading: 'Development timeline',
            table: {
              headers: ['Period', 'Phase'],
              rows: [
                ['Jan – Apr 2026', 'Foundations — whitelisted access, chat, records and sharing on a personal server'],
                ['Jun – Oct 2026', 'Expansion — meetings, schedules and AI assistance across the workspace'],
                ['Dec 2026', 'Contributions — continued refinement of the private platform'],
              ],
            },
          },
          {
            heading: 'Design principles',
            bullets: [
              'Private by default — exposure is opt-in, never the starting point',
              'Own your server — your community\u2019s data should not live on rented clouds by default',
              'One workspace, not ten apps — communication and productivity belong together',
              'Calm over noisy — built for a trusted circle, not an audience',
            ],
          },
          {
            heading: 'Status',
            paragraphs: ['Samp.Chat.In is a private project in active development. Access is by invitation.'],
          },
        ],
      },
    },
  ),
  privateProject(
    'stryva',
    'Stryva',
    'Private DSA practice desktop app that works standalone and as part of Samp.Chat.In. It is designed around focused problem solving, progress tracking and clear visual explanations of data structures and algorithms.',
    ['dsa', 'algorithms', 'visualization', 'education', 'desktop'],
    {
      category: 'Desktop',
      categories: ['Desktop', 'Private'],
      cover: '/projects/stryva-cover.png',
      collaborators: [ATHARVA],
      readme: {
        title: 'Stryva',
        tagline: 'Learn DSA by pattern, not by count.',
        sections: [
          {
            heading: 'Why Stryva?',
            paragraphs: [
              'Grinding random problems just to watch a counter go up doesn\u2019t build real intuition. Stryva flips the order: learn the concept and understand why a pattern works before touching a submission, practice it with intention, then apply it on LeetCode under real constraints.',
              'LeetCode tracks the milestones. Stryva builds the foundation. The biggest shift was not speed — it was becoming comfortable with being stuck.',
            ],
          },
          {
            heading: 'Inside the app',
            bullets: [
              'Dashboard — concepts learned vs problems solved, per month',
              'Problems — structured, pattern-wise practice sets',
              'Visualizer — see the pattern, don\u2019t just read the answer',
              'Roadmap — a clear path through concepts',
              'Progress — accuracy, first-attempt correctness, hints used',
              'Settings — learning preferences',
            ],
          },
          {
            heading: 'The workflow',
            bullets: [
              'Learn the concept first — understand how a pattern works and why it\u2019s needed before touching a single submission',
              'Practice with intention on Stryva — structured examples and interactive quizzes: identifying which pattern fits a given problem, recognizing hidden patterns, and implementing the core logic from a given pattern',
              'Apply it on LeetCode — solve related problems one by one to reinforce the pattern under real constraints',
            ],
          },
          {
            heading: 'Features',
            bullets: [
              'Pattern-first lessons — concept before code, every time',
              'Interactive pattern quizzes for pattern identification, hidden-pattern recognition and core-logic implementation',
              'Visual explanations that make the pattern click',
              'Progress that means something — accuracy, first-attempt correctness and hints used, not just green checkmarks',
              'Desktop app that works standalone and alongside Samp.Chat.In',
            ],
          },
          {
            heading: 'Progress snapshot',
            paragraphs: [
              'On Stryva: 6 of 19 concepts learned, 194 problems solved, 76.12% accuracy, 77% correct approach on the 1st try, and only 7 hints taken.',
            ],
            table: {
              headers: ['Month', 'Concepts learned', 'Problems solved'],
              rows: [
                ['Jun', '2', '50'],
                ['Jul', '2', '41'],
                ['Aug', '0', '33'],
                ['Sep', '1', '23'],
                ['Oct', '0', '23'],
                ['Nov', '0', '11'],
                ['Dec', '1', '13'],
                ['Total', '6', '194'],
              ],
            },
          },
          {
            heading: 'On LeetCode',
            bullets: [
              '236 problems solved — 84 Easy, 114 Medium, 38 Hard',
              '100 Days Badge 2026',
              '81-day streak',
            ],
          },
          {
            heading: 'Who it is for',
            bullets: [
              'Learners who can solve problems but struggle to recognize patterns in new ones',
              'Interview-prep grinders who want depth over volume',
              'Anyone moving from \u201cI solved it\u201d to \u201cI understand why it works\u201d',
            ],
          },
          {
            heading: 'Credits',
            paragraphs: [
              'Developed by Atharva Mahajan, with Shreyas Pawar collaborating to shape the learning experience. Still learning. Still getting stuck. Still building.',
            ],
          },
        ],
      },
    },
  ),
  privateProject(
    'tactiq',
    'TactIQ',
    'Private B2B procurement negotiation platform. Next.js and FastAPI front the experience while LangGraph agents model negotiation strategy, supplier trade-offs and structured deal recommendations for procurement teams.',
    ['nextjs', 'fastapi', 'langgraph', 'procurement'],
    {
      language: 'TypeScript',
      html_url: 'https://github.com/The-Deep-99/TactIQ',
      hideRepository: true,
      collaborators: [ATHARVA, MAAZ],
      readme: {
        title: 'TactIQ — Autonomous B2B Procurement Negotiator',
        tagline:
          'Enterprise-grade multi-agent negotiation that audits quotes, exposes hidden fees, enforces policy, and negotiates like a seasoned CPO.',
        sections: [
          {
            heading: 'Overview',
            paragraphs: [
              'TactIQ audits vendor quotations, exposes hidden fees and predatory terms, cross-references corporate procurement policy handbooks via semantic RAG, and conducts real-time autonomous bot-to-vendor negotiations to secure optimized pricing, SLAs, and commercial payment terms.',
              'Built with a high-performance FastAPI backend orchestrating LangGraph workflows, paired with an executive Next.js 16 / React 19 dashboard, a token-authenticated vendor portal, cryptographically signed checkpoints (SQLite/PostgreSQL), execution telemetry, and automated ERP Purchase Order integrations (SAP S/4HANA / Coupa).',
            ],
          },
          {
            heading: 'Architecture',
            code: `Frontend (Next.js 16 / React 19)
  CPO Dashboard + Token-Authenticated Vendor Portal
        | HTTP REST / JSON / Multipart
Backend API (FastAPI)
  Auth (Bearer Token) - Rate Limits - Streaming
        |
LANGGRAPH ORCHESTRATION
  Local Extraction -> PII Sanitization -> Evaluation & Retry Loop
  -> Forensic Price Audit -> Tactical Counter / Blind Reverse Auction
  -> CPO Exec Report & ERP PO Webhook (SAP / Coupa)
State & Memory: PostgreSQL + persistent checkpointer
Observability: LangSmith / Langfuse (live tracing & tokens)
Knowledge / RAG: pgvector / ChromaDB (8 enterprise policies)`,
          },
          {
            heading: 'Core capabilities',
            bullets: [
              'Executive CPO dashboard — portfolio overview, quote analysis, policy compliance, forensic audit, reverse auction, deals pipeline with human-in-the-loop sign-off, contract redline diff, checkpoints, counter-offers, negotiation sandbox, purchasing rules and telemetry',
              'Vendor portal — tokenized magic-link sessions where vendors negotiate with the autonomous agent while buyer reserves, targets and BATNA logic stay redacted',
              'Dual-role RBAC — Procurement Owner governance vs isolated Vendor Representative access',
              'Automated contract redlining — clause audit vs POL-SEC-101 to POL-OPS-501 with risk scores, visual strike/add diffs and clean counter-agreement export',
              '3-way invoice match — Quote vs PO vs Invoice reconciliation, stealth surcharge detection and formal dispute-letter generation',
              'BATNA and concession analytics — concession velocity, price/terms/setup-fee/SLA elasticity and walkaway-floor prediction',
              '1-click e-signature package — SHA-256 tamper-evident envelope with term sheet/PO, NDA, W-9/ACH form and proof certificate',
              'Forensic multi-quote audit — historical benchmarks, hidden-fee detection and multi-currency normalization with tax modelling',
              'Policy vector RAG — 8 enterprise procurement policies enforced semantically',
              'Presidio-grade local PII scrubbing — credit cards, SSNs, Tax IDs, phones and emails redacted before any LLM call; zero PII at rest in checkpoints',
              'Autonomous bot-to-vendor negotiation — multi-variable bargaining with a code-level hard walkaway ceiling and instant contract closure',
              'Security hardening — bearer-token auth, anti-session-fixation, rate limits and 20MB streaming uploads with PDF magic-byte verification',
            ],
          },
          {
            heading: 'Enterprise policies enforced',
            table: {
              headers: ['Policy', 'Rule'],
              rows: [
                ['POL-SEC-101', '15.0% maximum gross markup ceiling over historical benchmarks'],
                ['POL-SEC-201', '100% waiver of unbundled setup and onboarding surcharges'],
                ['POL-SEC-301', 'Strike down predatory evergreen auto-renewal rollover traps'],
                ['POL-SEC-401', 'Net 60 payment terms on commitments exceeding $50,000 USD'],
                ['POL-SEC-501', 'Mission-critical >= 99.9% SLA availability with liquidated credits'],
                ['POL-SEC-601', 'Minimum 12% discount for multi-year commitment locks'],
                ['POL-SEC-701', 'Intellectual property & customer data ownership protection'],
                ['POL-SEC-801', 'Subcontractor & third-party security auditing / SOC 2 Type II'],
              ],
            },
          },
          {
            heading: 'Quickstart',
            code: `git clone https://github.com/The-Deep-99/TactIQ.git
cd TactIQ
pip install -r requirements.txt   # Python 3.11-3.13
npm install                       # Node.js 20+
python server.py                  # FastAPI on http://127.0.0.1:8000/docs
npm run dev                       # Dashboard on http://localhost:3000`,
          },
          {
            heading: 'Configuration',
            bullets: [
              'GROQ_API_KEY — primary LLM provider (required)',
              'GEMINI_API_KEY — secondary LLM fallback (optional)',
              'APP_AUTH_TOKEN — bearer token for email/ERP actions',
              'CHECKPOINT_SECRET_KEY — checkpoint signing secret',
              'LANGCHAIN_TRACING_V2 / LANGCHAIN_API_KEY / LANGCHAIN_PROJECT — optional tracing',
              'RESEND_API_KEY — counter-offer email dispatch',
              'ERP_WEBHOOK_URL — SAP/Coupa Purchase Order webhook',
            ],
          },
          {
            heading: 'API highlights',
            table: {
              headers: ['Endpoint', 'Method', 'Description'],
              rows: [
                ['/api/health', 'GET', 'Health check, LLM readiness, SQLite status'],
                ['/api/pipeline/run', 'POST', 'Ingest PDF quotes or demo IDs; execute LangGraph (5/min)'],
                ['/api/pipeline/state/{thread_id}', 'GET', 'Session state and isolated telemetry'],
                ['/api/deals', 'GET', 'Active and historical negotiated deals'],
                ['/api/deals/review', 'POST', 'Approve or reject a deal pending executive review'],
                ['/api/deals/esign/dispatch', 'POST', 'Dispatch SHA-256 sealed signing package'],
                ['/api/contracts/redline', 'POST', 'Clause-by-clause redlining and visual diff'],
                ['/api/invoice/reconcile', 'POST', '3-way invoice match audit (Quote vs PO vs Invoice)'],
                ['/api/analytics/concessions', 'GET', 'Concession elasticity & BATNA analytics'],
                ['/api/negotiation/session', 'POST', 'Initialize autonomous negotiation session'],
                ['/api/negotiation/turn', 'POST', 'Vendor offer -> bot counter-decision'],
                ['/api/actions/email', 'POST', 'Dispatch counter-offer via Resend (Bearer)'],
                ['/api/actions/erp-po', 'POST', 'Post Purchase Order payload to ERP (Bearer)'],
              ],
            },
          },
          {
            heading: 'Testing',
            bullets: [
              'pytest tests/test_extended_features.py -v',
              'pytest tests/test_server.py -v',
              'pytest tests/test_currency.py -v',
              'pytest tests/test_negotiation_sandbox.py -v',
              'npm run build',
            ],
          },
          {
            heading: 'Demo benchmarks',
            table: {
              headers: ['Demo', 'Vendor', 'Quoted', 'Target counter', 'Approx. savings'],
              rows: [
                ['acme', 'Acme Cloud Solutions Inc.', '$97,200.00', '$67,045.00', '$30,155.00 (31.0%)'],
                ['nimbus', 'NimbusTech Solutions LLC', '$54,650.00', '$39,490.00', '$15,160.00 (27.7%)'],
                ['northstar', 'Northstar Digital Systems LLC', '$88,400.00', '$67,045.00', '$21,355.00 (24.2%)'],
              ],
            },
          },
          {
            heading: 'Technology stack',
            table: {
              headers: ['Layer', 'Technology'],
              rows: [
                ['Frontend UI', 'Next.js 16 · React 19 · Tailwind CSS'],
                ['Backend API', 'FastAPI · Uvicorn (ASGI)'],
                ['Orchestration', 'LangGraph · LangChain Core'],
                ['LLM inference', 'Groq (GPT-OSS-120B) · Google Gemini 2.5 Flash'],
                ['Security & privacy', 'Presidio pattern-matching · Luhn · NeMo-style guardrails'],
                ['Authentication & RBAC', 'Firebase Auth (Buyer CPO vs Vendor) + vendor tokens'],
                ['Persistence', 'SQLite WAL + PostgreSQL, HMAC-SHA256 signed checkpoints'],
                ['Enterprise RAG', 'pgvector / ChromaDB semantic vector index'],
                ['Integrations', 'Resend · SAP S/4HANA / Coupa webhooks'],
              ],
            },
          },
        ],
      },
    },
  ),
]
