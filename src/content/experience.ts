import { claims } from './claims'

export const experience = [
  {
    slug: 'bnp-paribas', category: 'Professional', period: 'Jul to Dec 2026',
    role: claims.bnpRole, org: 'BNP Paribas, Wealth Management', live: true, featured: true,
    summary: 'Built MCP servers that connect the bank\'s LLM agents to internal enterprise platforms, and modernised the service behind them.',
    bullets: [
      'Built three Python MCP servers connecting the bank\'s LLM agents to internal project, document and architecture platforms over OIDC single sign-on, and owned each from open-source evaluation to dev deployment behind a Helm-managed ingress.',
      'Re-architected a monolithic MCP server into modular auth, data and tool layers, migrated it to PostgreSQL, containerised it with Docker, and cleared SonarQube and network-security build blockers.',
      'Building a knowledge graph over legacy core-banking codebases and scripting conventions, so developers can query data models and reuse working scripts without trawling old documents.',
      'Drove the evaluation and onboarding of an enterprise AI coding assistant across internal engineering teams.',
    ],
  },
  {
    slug: 'worldquant-brain', category: 'Professional', period: 'Jun 2026 to present',
    role: `Research Consultant, ${claims.worldQuantTier}`, org: 'WorldQuant BRAIN', live: true, featured: true,
    summary: 'Alpha research in the top ~5% of consultants globally, ranked in the top 15 in Singapore at the 2026 International Quant Championship.',
    bullets: [
      `Ranked ${claims.iqcResult} in the WorldQuant International Quant Championship 2026.`,
      'Built a Python batch-simulation pipeline (session auth, parameterised FastExpr templates, pre-filtering, sequential API submission) and a local Zipline backtester that re-implements BRAIN operators for offline screening.',
      'Ported the 101 Formulaic Alphas to FastExpr and blended fundamental, options and network signals into composites, using cross-sectional normalisation to keep pairwise correlation under the submission cutoff.',
    ],
  },
  {
    slug: 'ntu-research-datasite', category: 'Professional', period: 'Feb to Mar 2026',
    role: 'Web Development Intern', org: 'Wee Kim Wee School of Communication and Information, NTU', live: false, featured: true,
    summary: 'Delivered a four-page faculty research website in React, from requirements to deployment.',
    bullets: [
      'Delivered a four-page faculty research website in React, from requirements gathering through deployment.',
      'Built a responsive, university-branded front end with data visualisations that faculty update themselves.',
    ],
  },
  {
    slug: 'qfa-development', category: 'Campus leadership', period: 'Sep 2026 to present',
    role: 'Head of Development', org: 'NTU Quant Finance Academy', live: true, featured: true,
    summary: 'Leads the development arm that turns the research team\'s ideas into executable, backtestable strategies.',
    bullets: [
      'Selected from 50 applicants to lead the development arm, turning research into executable, backtestable strategies.',
      'Teach the 50-member cohort and shape the AY2026/27 programme of lessons, events and a trading competition.',
    ],
  },
  {
    slug: 'scds-club', category: 'Campus leadership', period: '',
    role: 'Community Development Lead', org: 'SCDS Club, NTU', live: true, featured: false,
    summary: 'Community Development Lead at the SCDS Club, after a term as Programmes and Events Officer.',
    bullets: ['Lead community development for the SCDS Club.', 'Previously served a term as Programmes and Events Officer.'],
  },
  {
    slug: 'nbs-banking-finance-club', category: 'Campus leadership', period: '',
    role: 'PR Associate', org: 'NTU NBS Banking and Finance Club', live: true, featured: false,
    summary: 'Public relations associate for the NTU NBS Banking and Finance Club.',
    bullets: ["Support the club's public relations work."],
  },
  {
    slug: 'ntu-indian-society', category: 'Campus leadership', period: 'Aug 2025 to May 2026',
    role: 'Head of Events', org: 'NTU Indian Society', live: false, featured: false,
    summary: 'Led the events portfolio for the NTU Indian Society.',
    bullets: ['Led the society\'s events portfolio from August 2025 to May 2026.'],
  },
] as const
