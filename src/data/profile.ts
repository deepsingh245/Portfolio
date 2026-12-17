import type { ChatbotKnowledge } from "../types/profile";

export const portfolioKnowledge: ChatbotKnowledge = {
  identity: {
    name: "Simrandeep Singh",
    title: "Software Engineer",
    location: "India",
    taglineWords: [
      "Software Engineer",
      "Building things",
      "Learning",
      "Creating",
      "Growing",
      "Making things",
      "Designing",
      "Crafting",
    ],
    headlineQuotes: [
      "Building software with purpose.",
      "Turning ideas into interfaces.",
      "From pixels to production.",
      "Made for people. Built to last.",
    ],
    intro:
      "Frontend engineer who loves turning ideas into sleek, interactive experiences.",
    summary:
      "Simrandeep Singh is a software engineer based in India with strong frontend depth and full-stack delivery experience across React, Angular, Next.js, TypeScript, Node.js, Firebase, and cloud-backed products.",
    aboutBullets: [
      "I'm a frontend engineer who loves turning ideas into sleek, interactive experiences.",
      "Skilled in React, Angular, Next.js, and Tailwind, with TypeScript, Node.js, and databases powering the backend.",
      "I enjoy bridging design and code, often sketching before bringing ideas to life in the browser.",
      "Always curious and always building, from dynamic UIs to full-stack applications.",
      "Based in India and open to exciting opportunities where creativity meets engineering.",
    ],
    focusAreas: [
      "Frontend engineering",
      "Full-stack product development",
      "Interactive UI systems",
      "Performance optimization",
      "Product-minded engineering",
    ],
    recruiterPitch:
      "Best suited for frontend-heavy or product engineering roles where polished UX, modern JavaScript frameworks, and end-to-end ownership matter.",
    links: [
      {
        label: "GitHub",
        url: "https://github.com/deepsingh245",
        kind: "github",
      },
      {
        label: "LinkedIn",
        url: "https://www.linkedin.com/in/simrandeep-singh-7bb74b234/",
        kind: "linkedin",
      },
      {
        label: "X",
        url: "https://x.com/DevSimrandeep",
        kind: "x",
      },
      {
        label: "Email",
        url: "mailto:simrandeep.dev@gmail.com",
        kind: "email",
      },
      {
        label: "Resume",
        url: "/assets/Simrandeep_Singh_Resume.pdf",
        kind: "resume",
        download: true,
      },
    ],
  },
  experience: [
    {
      role: "SDE",
      company: "Daffodils Software Pvt. Ltd.",
      period: "2024 - Present",
      description:
        "Developing scalable web applications using React, Next.js, and Node.js. Focused on performance optimization and modern UI architecture.",
      skills: ["React", "Angular", "Next.js", "Node.js", "TypeScript"],
      projects: [
        {
          title: "Core HRMS",
          tag: "ENTERPRISE SAAS",
          icon: "users",
          description: [
            "Engineered an enterprise HRMS SaaS platform covering recruitment, interview management, offer generation, onboarding, employee lifecycle, attendance, payroll, and performance management.",
            "Designed scalable, multi-tenant architecture with configurable modules, organization-level data isolation, granular RBAC, and dynamic dashboards.",
            "Integrated independently deployed services, including LMS, through REST APIs, and developed automated cron services for scheduled background operations.",
            "Built AI-enabled capabilities, dynamic reporting engines, reusable data-driven components, and configurable master-data systems to streamline HR operations.",
            "Implemented complex business workflows including multi-level approvals, employee transfers, resignation, clearance, and organizational hierarchy management.",
            "Developed privacy-aware workflows aligned with India's DPDP Act, EU GDPR, and US CCPA, incorporating permission-based access and audit-friendly data handling.",
            "Collaborated with cross-functional teams using Agile development practices to deliver features iteratively and maintain consistent engineering standards."
          ],
          tech: [
            "SAAS ARCHITECTURE",
            "MICROSERVICES",
            "AI INTEGRATION",
            "NEXT.JS",
            "NODE.JS",
            "MONGODB",
            "RBAC",
            "REST APIS"
          ],
        },

        {
          title: "OnTheSpotTradeFlex - On The Spot",
          tag: "REAL-TIME OPS",
          icon: "zap",
          description: [
            "Architected a cross-platform Ionic and Angular application used across multiple sites, optimizing Firebase data pipelines to reduce load latency and improve field-team responsiveness.",
            "Owned onboarding access controls through an IP-restricted authentication gate, eliminating unauthorized signups and strengthening multi-tenant security.",
            "Designed an NFC and QR-driven operational workflow engine that reduced manual check-in and check-out time by 90% and standardized site-level reporting.",
            "Led the migration of the entire mobile codebase from JavaScript to TypeScript, reducing runtime errors and bringing consistency across shared modules.",
            "Implemented an asset-recognition pipeline using Gemini AI plus Search API, automating metadata tagging for high-volume asset libraries.",
            "Built an interactive 2D and 3D spatial-mapping layer with coordinate-linked assets, improving facility-layout visualization and enabling faster inspection cycles.",
            "Delivered a fully optimized mobile build achieving 99% crash-free usage across iOS and Android through performance profiling and native-integration improvements.",
            "Implemented end-to-end deployment for TradeFlex using GCP services and integrated Firebase Analytics plus Crashlytics to support Play Store release monitoring.",
          ],
          tech: ["IONIC", "ANGULAR", "FIREBASE", "GCP", "TYPESCRIPT", "GEMINI AI"],
        },
        {
          title: "LDGERS Platform",
          tag: "SECURITY FIRST",
          icon: "shield",
          description: [
            "Engineered the LDGERS platform with SSL security and VAPT-compliant architecture, mitigating critical vulnerabilities and strengthening system integrity.",
            "Developed React Native mobile applications with optimized performance and consistent cross-platform behavior.",
            "Built end-to-end financial modules including reporting, account management, and invoice systems to automate business workflows.",
            "Enhanced platform reliability through secure API design, authentication, and data protection practices.",
          ],
          tech: ["REACT NATIVE", "SSL", "VAPT", "ENCRYPTION"],
        },
      ],
    },
    {
      role: "Web Developer",
      company: "Winsple",
      period: "2023 - 2023",
      description:
        "Delivered SEO and content-optimization workflows that increased client website visibility and improved search ranking and engagement across key pages.",
      skills: ["React", "Tailwind CSS", "JavaScript", "Redux"],
    },
    {
      role: "Intern Team Lead Front end",
      company: "NGO, GBSS",
      period: "2022 - 2022",
      description:
        "Led a 10-member engineering team to rebuild the NGO's web platform end-to-end, shipping a modern responsive experience with measurable engagement improvements. Redesigned the organization's legacy site with performant components, interactive flows, and modern UI patterns.",
      skills: ["HTML", "CSS", "JavaScript", "Leadership"],
    },
  ],
  projects: [
    {
      name: "Kryvex",
      category: "Web application",
      featured: true,
      description:
        "Kryvex is a privacy-focused digital vault designed to securely organize passwords, credentials, documents, and sensitive personal information across devices.",
      longDescription:
        "Kryvex is a cross-platform personal vault designed to replace scattered notes and insecure credential storage with a unified experience. Its architecture centers on Firebase-backed authentication and synchronization, offline accessibility, and responsive web and mobile interfaces. The product roadmap includes protected text, images, PDF documents, and future secure sharing capabilities, with a strong emphasis on privacy and usability.",
      timeline: "Sep 2026",
      techStack: [
        "React",
        "TypeScript",
        "Firebase",
        "Firestore",
        "PWA",
      ],
      liveHref: "https://kry-vex.netlify.app/welcome",
      sourceHref: "https://github.com/deepsingh245/Kryvex",
      visual: "kryvex",
      icon: "shield-check",
      featuredFor: [
        "Privacy-focused application architecture",
        "Cross-platform web and mobile experience",
        "Offline-first storage and cloud synchronization",
        "Secure credential and document management",
      ],
    },
    {
      name: "LinkedLoom",
      category: "SaaS",
      featured: true,
      description:
        "LinkedLoom is an AI-powered social media management SaaS that helps creators and professionals generate, schedule, and publish content through automated workflows.",
      longDescription:
        "LinkedLoom combines AI-assisted post creation, image generation, OAuth-based account connections, and automated social publishing in a modern SaaS dashboard. Built using Next.js, TypeScript, and Firebase, it uses Cloud Functions, Firestore, Cloud Scheduler, and Pub/Sub to manage scheduled content and publishing workflows. LinkedIn publishing is implemented, with a product architecture designed for additional social platforms, content management, and analytics.",
      timeline: "Jan 2026 – Present",
      techStack: [
        "React",
        "Next.js",
        "TypeScript",
        "Tailwind CSS",
        "Firebase",
        "Firestore",
        "Cloud Functions",
        "Cloud Scheduler",
        "Google Cloud Pub/Sub",
        "Gemini API",
        "OAuth 2.0",
      ],
      liveHref:
        "https://linkedloom-web--linkedloom.us-east4.hosted.app/",
      sourceHref:
        "https://github.com/deepsingh245/LinkedLoom",
      visual: "linkedloom",
      icon: "globe",
      featuredFor: [
        "Production SaaS architecture and dashboard design",
        "AI-assisted content and image generation",
        "Automated publishing with serverless background jobs",
        "OAuth integrations and secure API workflows",
        "Full-stack TypeScript and Firebase development",
      ],
    },
    {
      name: "MonWin",
      category: "Desktop utility",
      featured: true,
      description:
        "MonWin is a lightweight Windows desktop utility that brings real-time CPU, RAM, and GPU monitoring directly to the Windows taskbar.",
      longDescription:
        "MonWin provides an always-visible system performance overlay for Windows 10 and 11, allowing users to monitor essential hardware metrics without opening Task Manager. Built with a focus on low resource consumption, native desktop integration, and a clean, unobtrusive interface. Distributed as a standalone Windows executable.",
      timeline: "Sep 2026",
      techStack: ["C#", ".NET", "WPF", "Windows APIs"],
      liveHref: null,
      sourceHref: "https://github.com/deepsingh245/MonWin",
      downloads: {
        windows:
          "https://github.com/deepsingh245/MonWin/releases/download/v1.0.0/SystemMonitor.exe",
      },
      visual: "monwin",
      icon: "monitor",
      featuredFor: [
        "Windows desktop application development",
        "Real-time hardware performance monitoring",
        "Native system integration and lightweight UI",
        "Standalone executable distribution",
      ],
    },
    {
      name: "Attendify: Smart Attendance System",
      category: "Web application",
      featured: true,
      description:
        "A smart attendance system using face recognition to automatically identify students and mark attendance.",
      longDescription:
        "Attendify uses face recognition to automate classroom attendance and provides a dashboard for teachers to review reports and trends.",
      timeline: "Sep 2023",
      techStack: ["React", "Face Api", "Firebase", "NodeJS"],
      liveHref: "https://atttendify.netlify.app",
      sourceHref: "https://github.com/deepsingh245/attendify",
      visual: "attendify",
      icon: "scan-face",
      featuredFor: [
        "Applied AI features",
        "Dashboard product design",
        "Full-stack student tooling",
      ],
    },
    {
      name: "Billety",
      category: "Business software",
      featured: false,
      description:
        "Billety is a smart and easy-to-use billing software that helps businesses create invoices, track payments, and manage customers effortlessly across desktop and mobile.",
      longDescription:
        "Billety is a comprehensive billing solution designed for modern businesses. It streamlines invoicing, allows real-time payment tracking, and provides centralized customer management with cross-platform support.",
      timeline: "Jan 2024 - Present",
      techStack: ["React", "Electron", "Capacitor", "Firebase", "TypeScript"],
      liveHref: "https://billety.netlify.app/",
      sourceHref: "https://github.com/deepsingh245/billety",
      downloads: {
        windows:
          "https://github.com/deepsingh245/billety/releases/download/v0.0.1/Billety.Setup.0.0.0.exe",
        mac: "",
        linux: "",
        android: "",
      },
      visual: "billety",
      icon: "file-text",
      featuredFor: [
        "Cross-platform product delivery",
        "TypeScript application architecture",
        "Business workflow tooling",
      ],
    },
    {
      name: "Client Trace - NPM",
      category: "Developer tool",
      featured: false,
      description:
        "NPM package for tracking client IP addresses and user agents.",
      longDescription:
        "Client Trace is a lightweight NPM package that helps developers track client IP addresses and user agent strings for analytics and security workflows in Node.js applications.",
      timeline: "Dec 2024",
      techStack: ["JavaScript", "Node.js", "NPM"],
      liveHref: "https://npmjs.com/package/client-trace",
      sourceHref: "https://github.com/deepsingh245/client-trace",
      visual: "client-trace",
      icon: "npm",
      featuredFor: [
        "Open-source packaging",
        "Node.js utility development",
        "Developer tooling",
      ],
    },
    {
      name: "Hukumnama",
      category: "Web application",
      featured: false,
      description:
        "Hukumnama AI is an AI-powered Sikh scripture app that delivers the daily Hukumnama with translations, voice playback, quotes, and social sharing templates — powered by Gemini 2.5.",
      longDescription:
        "Hukumnama AI is a spiritual productivity app built with modern web technologies and Gemini 2.5. It delivers the daily Hukumnama (Sikh daily scripture) with multi-language support (Gurmukhi, Punjabi, English), voice narration, AI-generated summaries, sharable quote cards, status images, and video content. Designed for both personal reflection and social sharing workflows.",
      timeline: null,
      techStack: ["React", "Firebase", "Gemini AI", "TypeScript"],
      liveHref: "https://hukumnama-ai.web.app/",
      sourceHref: "https://github.com/deepsingh245/gurmat-vision",
      visual: "hukumnama",
      icon: "book-open",
      featuredFor: [
        "Independent product development",
        "AI-powered spiritual application",
        "Multi-language and voice interface design",
      ],
    },
    {
      name: "CSSGrid Playground",
      category: "Developer tool",
      featured: false,
      description:
        "Interactive CSS Grid playground where users can build grids by clicking controls and see changes instantly.",
      longDescription:
        "A hands-on CSS Grid playground that lets users customize rows, columns, and gaps, preview the result immediately, and export clean CSS code.",
      timeline: "Nov 2025",
      techStack: ["HTML", "CSS", "JavaScript"],
      liveHref: "https://css-grid-playround.netlify.app/",
      sourceHref: "https://github.com/deepsingh245/css-grid-playground",
      visual: "css-grid-playground",
      icon: "globe",
      featuredFor: [
        "Frontend fundamentals",
        "Interactive learning tools",
        "Vanilla web engineering",
      ],
    },
  ],
  skillCategories: [
    {
      title: "LANGUAGES",
      skills: [
        { name: "TypeScript", rating: 4.0, icon: "typescript" },
        { name: "JavaScript", rating: 4.0, icon: "js" },
        { name: "Python", rating: 3.0, icon: "python" },
        { name: "HTML/CSS", rating: 5.0, icon: "html5" },
        { name: "C++", rating: 3.7, icon: "cpp" },
      ],
    },
    {
      title: "LIBRARIES & FRAMEWORKS",
      skills: [
        { name: "React", rating: 4.1, icon: "react" },
        { name: "Next.js", rating: 4.0, icon: "nextjs" },
        { name: "React Native", rating: 3.9, icon: "reactnative" },
        { name: "Angular", rating: 3.9, icon: "angular" },
        { name: "Node.js", rating: 4.6, icon: "nodejs" },
        { name: "Tailwind CSS", rating: 5.0, icon: "tailwindcss" },
        { name: "Redux", rating: 4.0, icon: "redux" },
        { name: "Ionic", rating: 4.8, icon: "ionic" },
      ],
    },
    {
      title: "PLATFORMS & AI TOOLS",
      skills: [
        { name: "Firebase", rating: 4.5, icon: "firebase" },
        { name: "Git", rating: 4.8, icon: "git" },
        { name: "Figma", rating: 4.0, icon: "figma" },
        { name: "Claude Code", rating: 4.0, icon: "claude" },
        { name: "Antigravity", rating: 4.4, icon: "antigravity" },
        { name: "Copilot", rating: 4.5, icon: "copilotgithub" },
        { name: "Cursor", rating: 3.8, icon: "cursor" },
      ],
    },
    {
      title: "DATABASES & CLOUD",
      skills: [
        { name: "MongoDB", rating: 4.5, icon: "mongodb" },
        // { name: "PostgreSQL", rating: 3.6, icon: "postgresql" },
        { name: "MySQL", rating: 3.2, icon: "mysql" },
        { name: "GCP", rating: 3.8, icon: "gcloud" },
        { name: "Netlify", rating: 4.7, icon: "netlify" },
        { name: "Vercel", rating: 4.8, icon: "vercel" },
      ],
    },
  ],
  achievements: [
    {
      title: "2nd Runner Up - Disrupt Hackathon, Unthinkable Solutions",
      description:
        "Ranked 2nd Runner Up out of 17 teams for delivering a production-ready AI travel-planning engine under 30 hours, combining real-time data aggregation, recommendations, and automated decision logic.",
      headline: { lead: "2nd", accent: "Runner Up" },
      event: "Disrupt Hackathon · Unthinkable Solutions",
      detail: "AI travel planner · 17 teams · Built in under 30 hours",
      art: "route",
    },
    {
      title: "National Finalist, Jawaharlal Nehru National Science Exhibition",
      description:
        "Selected as a national candidate for engineering innovation; designed a kinetic-energy harvesting module enabling on-the-go mobile charging through mechanical-to-electrical conversion for cyclists.",
      headline: { lead: "National", accent: "Finalist" },
      event: "Jawaharlal Nehru National Science Exhibition",
      detail: "Kinetic energy harvesting for bicycle charging",
      art: "bike",
    },
    {
      title: "500+ DSA Questions Solved",
      description:
        "Solved 500+ data structures and algorithms questions across platforms like LeetCode and GeeksforGeeks, demonstrating strong problem-solving capability.",
      headline: { lead: "500+", accent: "DSA Questions Solved" },
      event: "LeetCode and GeeksforGeeks",
      art: "dsa",
    },
  ],
  resumeFacts: [
    { label: "Resume", value: "/assets/Simrandeep_Singh_Resume.pdf" },
    { label: "Primary focus", value: "Frontend and product-oriented software engineering" },
    { label: "Open to", value: "Exciting engineering opportunities where creativity meets execution" },
  ],
  faqSeeds: [
    "What kind of engineer is Simrandeep?",
    "What projects best show his frontend skills?",
    "What experience does he have with React and TypeScript?",
    "What achievements stand out most?",
    "What roles is Simrandeep best suited for?",
  ],
};
