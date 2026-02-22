export interface Signal {
  id: string;
  type: "funding" | "hiring" | "product" | "news" | "partnership";
  title: string;
  description?: string;
  date: string;
}

export interface Company {
  id: string;
  name: string;
  domain: string;
  description: string;
  foundedYear: number;
  location: string;
  stage: "Seed" | "Series A" | "Series B" | "Series C+" | "Public";
  fundingTotal: string;
  tags: string[];
  logoUrl?: string;
  enrichment?: EnrichmentData;
  notes?: string;
  signals?: Signal[];
}

export interface EnrichmentData {
  summary: string;
  what_they_do: string[];
  keywords: string[];
  derived_signals: string[];
  source_url: string;
  timestamp: string;
}

export interface List {
  id: string;
  name: string;
  description?: string;
  companyIds: string[];
  createdAt: string;
}

export interface SavedSearch {
  id: string;
  name: string;
  filters: Record<string, any>;
  query: string;
  createdAt: string;
}

export const MOCK_COMPANIES: Company[] = [
  {
    id: "1",
    name: "Vercel",
    domain: "vercel.com",
    description: "Develop. Preview. Ship. Vercel is the platform for frontend developers, providing the speed and reliability innovators need to create at the moment of inspiration.",
    foundedYear: 2015,
    location: "San Francisco, CA",
    stage: "Series C+",
    fundingTotal: "$313M",
    tags: ["DevTools", "Cloud", "Serverless"],
    logoUrl: "https://assets.vercel.com/image/upload/front/favicon/vercel/180x180.png",
    signals: [
      { id: "s1", type: "funding", title: "Raised $150M Series D", description: "Led by GV with participation from existing investors.", date: "2023-05-22" },
      { id: "s2", type: "product", title: "Launched Edge Config", description: "Ultra-low latency data store for edge functions.", date: "2023-02-10" },
      { id: "s3", type: "hiring", title: "Expanding engineering team", description: "30+ open roles across infrastructure and DX.", date: "2024-01-15" },
    ]
  },
  {
    id: "2",
    name: "Linear",
    domain: "linear.app",
    description: "Linear is a better way to build products. Meet the new standard for modern software development. Streamline issues, sprints, and product roadmaps.",
    foundedYear: 2019,
    location: "San Francisco, CA",
    stage: "Series B",
    fundingTotal: "$52M",
    tags: ["Productivity", "SaaS", "DevTools"],
    logoUrl: "https://linear.app/favicon.ico",
    signals: [
      { id: "s1", type: "product", title: "Linear Asks launched", description: "AI-powered async communication within projects.", date: "2024-03-01" },
      { id: "s2", type: "funding", title: "Raised $35M Series B", description: "Accel led the round with Sequoia participating.", date: "2022-07-12" },
      { id: "s3", type: "news", title: "Named fastest-growing devtool", description: "Featured in Forbes 30 under 30 list.", date: "2023-11-08" },
    ]
  },
  {
    id: "3",
    name: "Supabase",
    domain: "supabase.com",
    description: "Supabase is an open source Firebase alternative. Start your project with a Postgres database, Authentication, instant APIs, Edge Functions, Realtime subscriptions, Storage, and Vector embeddings.",
    foundedYear: 2020,
    location: "Singapore",
    stage: "Series B",
    fundingTotal: "$116M",
    tags: ["Database", "Open Source", "Backend"],
    logoUrl: "https://supabase.com/favicon/favicon-196x196.png",
    signals: [
      { id: "s1", type: "product", title: "Vector embeddings GA", description: "pgvector support now production-ready.", date: "2024-02-20" },
      { id: "s2", type: "hiring", title: "Remote-first expansion", description: "Hiring across APAC and EMEA regions.", date: "2023-09-05" },
      { id: "s3", type: "partnership", title: "AWS Partnership announced", description: "Available in AWS Marketplace.", date: "2023-06-14" },
    ]
  },
  {
    id: "4",
    name: "Ramp",
    domain: "ramp.com",
    description: "Ramp is the finance automation platform designed to save you time and money. With Ramp you get corporate cards, expense management, bill payments, accounting automation, and more.",
    foundedYear: 2019,
    location: "New York, NY",
    stage: "Series C+",
    fundingTotal: "$1.4B",
    tags: ["Fintech", "B2B", "SaaS"],
    logoUrl: "https://ramp.com/favicon.ico",
    signals: [
      { id: "s1", type: "product", title: "Ramp Plus launched", description: "Advanced analytics and AI insights for finance teams.", date: "2024-01-30" },
      { id: "s2", type: "funding", title: "Raised $300M at $5.8B valuation", description: "Growth round led by Thrive Capital.", date: "2023-08-16" },
      { id: "s3", type: "news", title: "Surpassed $10B in card spend", description: "Fastest corporate card to reach this milestone.", date: "2023-04-22" },
    ]
  },
  {
    id: "5",
    name: "Retool",
    domain: "retool.com",
    description: "Retool is the fast way to build internal tools. Visually design apps that interface with any database or API. Switch to code nearly anywhere to customize how your apps look and work.",
    foundedYear: 2017,
    location: "San Francisco, CA",
    stage: "Series C+",
    fundingTotal: "$135M",
    tags: ["Low Code", "DevTools", "Enterprise"],
    logoUrl: "https://retool.com/favicon.png",
    signals: [
      { id: "s1", type: "product", title: "Retool AI released", description: "Native LLM components for internal tooling.", date: "2023-11-02" },
      { id: "s2", type: "hiring", title: "Enterprise sales hiring surge", description: "15 AE positions open across NA and EMEA.", date: "2024-02-08" },
    ]
  },
  {
    id: "6",
    name: "Midjourney",
    domain: "midjourney.com",
    description: "Midjourney is an independent research lab exploring new mediums of thought and expanding the imaginative powers of the human species.",
    foundedYear: 2022,
    location: "San Francisco, CA",
    stage: "Seed",
    fundingTotal: "Bootstrapped",
    tags: ["AI", "Generative AI", "Design"],
    logoUrl: "https://www.midjourney.com/favicon.ico",
    signals: [
      { id: "s1", type: "product", title: "V6 model released", description: "Major quality jump with improved prompt adherence.", date: "2023-12-21" },
      { id: "s2", type: "news", title: "1M+ active subscribers", description: "Surpassed major milestone without external funding.", date: "2023-07-10" },
    ]
  },
  {
    id: "7",
    name: "Hugging Face",
    domain: "huggingface.co",
    description: "The AI community building the future. Build, train and deploy state of the art models powered by the reference open source in machine learning.",
    foundedYear: 2016,
    location: "New York, NY",
    stage: "Series C+",
    fundingTotal: "$396M",
    tags: ["AI", "Open Source", "Machine Learning"],
    logoUrl: "https://huggingface.co/favicon.ico",
    signals: [
      { id: "s1", type: "funding", title: "Raised $235M Series D", description: "Valued at $4.5B. Google, NVIDIA, Intel among investors.", date: "2023-08-24" },
      { id: "s2", type: "product", title: "HF Inference Endpoints", description: "One-click model deployment for any HF model.", date: "2023-05-15" },
      { id: "s3", type: "partnership", title: "AWS Deep Learning AMIs", description: "HF Transformers pre-installed in AWS DL containers.", date: "2023-03-07" },
    ]
  },
  {
    id: "8",
    name: "Notion",
    domain: "notion.so",
    description: "A new tool that blends your everyday work apps into one. It's the all-in-one workspace for you and your team.",
    foundedYear: 2013,
    location: "San Francisco, CA",
    stage: "Series C+",
    fundingTotal: "$343M",
    tags: ["Productivity", "SaaS", "Collaboration"],
    logoUrl: "https://www.notion.so/images/favicon.ico",
    signals: [
      { id: "s1", type: "product", title: "Notion AI generally available", description: "AI writing assistant rolled out to all users.", date: "2023-02-22" },
      { id: "s2", type: "news", title: "100M+ users milestone", description: "Announced at team all-hands.", date: "2024-01-10" },
      { id: "s3", type: "hiring", title: "Expanding design team", description: "Senior IC and manager roles open.", date: "2023-10-18" },
    ]
  }
];
