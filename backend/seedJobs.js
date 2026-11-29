require("dotenv").config({ path: require("path").join(__dirname, ".env") });
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Job = require("./models/Job");

const DEMO_COMPANIES = [
  {
    name: "Google Recruiter",
    email: "chandunaik2107@gmail.com",
    password: "DemoPassword@123",
    role: "employer",
    companyName: "Google LLC",
    companyDescription:
      "Google is a global technology company specializing in internet-related products and services across search, cloud computing, AI, and developer platforms.",
    companyIndustry: "Software Development",
    companySize: "500+ employees",
    companyLocation: "Bengaluru, India",
    companyFoundedYear: "1998",
    companyWebsite: "https://www.google.com",
    companyLinkedIn: "https://www.linkedin.com/company/google/",
    verificationStatus: "approved",
  },
  {
    name: "Microsoft Talent Team",
    email: "careers.microsoft@demo.com",
    password: "DemoPassword@123",
    role: "employer",
    companyName: "Microsoft India",
    companyLogo: "https://www.google.com/s2/favicons?domain=microsoft.com&sz=128",
    companyDescription:
      "Microsoft empowers every person and every organization on the planet to achieve more through cloud infrastructure (Azure), AI, and productivity software.",
    companyIndustry: "Cloud & Enterprise Software",
    companySize: "500+ employees",
    companyLocation: "Hyderabad, India",
    companyFoundedYear: "1975",
    companyWebsite: "https://www.microsoft.com",
    companyLinkedIn: "https://www.linkedin.com/company/microsoft/",
    verificationStatus: "approved",
  },
  {
    name: "Razorpay Hiring",
    email: "careers.razorpay@demo.com",
    password: "DemoPassword@123",
    role: "employer",
    companyName: "Razorpay",
    companyLogo: "https://www.google.com/s2/favicons?domain=razorpay.com&sz=128",
    companyDescription:
      "Razorpay is India's leading full-stack financial solutions company enabling businesses to accept, process, and disburse payments seamlessly.",
    companyIndustry: "FinTech",
    companySize: "500+ employees",
    companyLocation: "Bengaluru, India",
    companyFoundedYear: "2014",
    companyWebsite: "https://razorpay.com",
    companyLinkedIn: "https://www.linkedin.com/company/razorpay/",
    verificationStatus: "approved",
  },
  {
    name: "Flipkart Careers",
    email: "careers.flipkart@demo.com",
    password: "DemoPassword@123",
    role: "employer",
    companyName: "Flipkart",
    companyLogo: "https://www.google.com/s2/favicons?domain=flipkart.com&sz=128",
    companyDescription:
      "Flipkart is one of India's largest e-commerce marketplaces, building high-scale distributed systems, supply-chain tech, and personalized shopping experiences.",
    companyIndustry: "E-Commerce",
    companySize: "500+ employees",
    companyLocation: "Bengaluru, India",
    companyFoundedYear: "2007",
    companyWebsite: "https://www.flipkart.com",
    companyLinkedIn: "https://www.linkedin.com/company/flipkart/",
    verificationStatus: "approved",
  },
];

const DEMO_JOBS = [
  // Google LLC
  {
    companyEmail: "chandunaik2107@gmail.com",
    title: "Senior Frontend Engineer (React & TypeScript)",
    location: "Bengaluru, India",
    category: "Engineering",
    type: "Full-Time",
    salaryMin: 24,
    salaryMax: 24,
    salaryType: "lpa",
    vacancies: 3,
    description:
      "Join our core web platform team to architect fast, accessible, and responsive user interfaces used by millions of users worldwide. You will collaborate closely with product designers, backend engineers, and UX researchers to deliver high-impact features.",
    requirements:
      "1. 4+ years of production experience with React, TypeScript, and modern JavaScript (ES6+)\n2. Strong understanding of web performance optimization, accessibility (a11y), and state management\n3. Experience with Tailwind CSS, REST APIs, and automated testing (Jest / Playwright)\n4. Bachelor's degree in Computer Science or equivalent practical experience",
  },
  {
    companyEmail: "chandunaik2107@gmail.com",
    title: "Machine Learning Engineer — Generative AI",
    location: "Hyderabad, India",
    category: "IT & Software",
    type: "Full-Time",
    salaryMin: 28,
    salaryMax: 28,
    salaryType: "lpa",
    vacancies: 2,
    description:
      "Work on large-scale LLM fine-tuning, retrieval-augmented generation (RAG), and evaluation pipelines powering next-generation developer and consumer AI experiences.",
    requirements:
      "1. 3+ years of hands-on experience in Python, PyTorch, or TensorFlow\n2. Experience building RAG pipelines, vector search, and prompt evaluation workflows\n3. Solid foundation in NLP, linear algebra, and distributed model training\n4. Familiarity with Docker, Kubernetes, and cloud ML infrastructure",
  },
  {
    companyEmail: "chandunaik2107@gmail.com",
    title: "Software Engineering Intern — Cloud Platform",
    location: "Bengaluru, India",
    category: "Engineering",
    type: "Internship",
    salaryMin: 80000,
    salaryMax: 100000,
    salaryType: "month",
    vacancies: 5,
    description:
      "A 6-month internship for final-year students to work alongside senior engineers on distributed backend services, observability tooling, and developer APIs.",
    requirements:
      "1. Currently pursuing a B.Tech/M.Tech in Computer Science or related field\n2. Strong problem-solving skills in Data Structures and Algorithms\n3. Proficiency in at least one language: Java, Go, Python, or Node.js\n4. Good understanding of Git, SQL/NoSQL databases, and RESTful APIs",
  },

  // Microsoft India
  {
    companyEmail: "careers.microsoft@demo.com",
    title: "Full Stack Software Engineer (Azure Portal)",
    location: "Hyderabad, India",
    category: "Engineering",
    type: "Full-Time",
    salaryMin: 18,
    salaryMax: 18,
    salaryType: "lpa",
    vacancies: 4,
    description:
      "1. Design and build scalable full-stack features for enterprise cloud management dashboards\n2. Develop resilient microservices using Node.js, TypeScript, and MongoDB/PostgreSQL\n3. Partner with DevOps and security teams to maintain 99.99% service availability\n4. Mentor junior engineers through code reviews and architecture discussions",
    requirements:
      "1. 2+ years of experience with React, Node.js, and TypeScript\n2. Hands-on experience with SQL, PostgreSQL, or MongoDB\n3. Familiarity with Azure, AWS, Docker, and CI/CD pipelines\n4. Strong debugging, system design, and communication skills",
  },
  {
    companyEmail: "careers.microsoft@demo.com",
    title: "Senior Product Designer (Design Systems)",
    location: "Remote",
    category: "Design",
    type: "Remote",
    salaryMin: 16,
    salaryMax: 16,
    salaryType: "lpa",
    vacancies: 2,
    description:
      "Lead the evolution of our cross-platform design system, crafting intuitive component patterns, Figma libraries, and accessibility standards across web and mobile apps.",
    requirements:
      "1. 3+ years of UI/UX and product design experience for SaaS or enterprise tools\n2. Expert proficiency in Figma, component tokens, and interactive prototyping\n3. Strong portfolio demonstrating user research, wireframing, and visual craft\n4. Ability to collaborate directly with frontend engineers on CSS/Tailwind implementation",
  },
  {
    companyEmail: "careers.microsoft@demo.com",
    title: "Cloud & DevOps Engineer (Kubernetes / Terraform)",
    location: "Noida, India",
    category: "IT & Software",
    type: "Full-Time",
    salaryMin: 15,
    salaryMax: 15,
    salaryType: "lpa",
    vacancies: 2,
    description:
      "Automate cloud infrastructure provisioning, Kubernetes cluster management, and zero-downtime deployment pipelines for high-traffic enterprise workloads.",
    requirements:
      "1. 3+ years of experience with Docker, Kubernetes, and Terraform\n2. Strong Linux administration and shell/Python scripting skills\n3. Experience with GitHub Actions, Jenkins, or Azure DevOps CI/CD\n4. Knowledge of Prometheus, Grafana, and cloud security best practices",
  },
  {
    companyEmail: "careers.microsoft@demo.com",
    title: "Technical Product Manager — Developer Tools",
    location: "Hyderabad, India",
    category: "Product",
    type: "Full-Time",
    salaryMin: 22,
    salaryMax: 22,
    salaryType: "lpa",
    vacancies: 1,
    description:
      "Define the roadmap, user stories, and developer experience strategy for next-generation AI coding and workflow automation tools.",
    requirements:
      "1. 3+ years of Product Management experience in developer tools or B2B SaaS\n2. Technical background with ability to understand APIs, SDKs, and cloud architecture\n3. Data-driven mindset with experience in A/B testing and product analytics\n4. Excellent stakeholder communication and cross-functional leadership",
  },

  // Razorpay
  {
    companyEmail: "careers.razorpay@demo.com",
    title: "Backend Engineer — Payments Core (Node.js / Go)",
    location: "Bengaluru, India",
    category: "Engineering",
    type: "Full-Time",
    salaryMin: 16,
    salaryMax: 16,
    salaryType: "lpa",
    vacancies: 3,
    description:
      "Build ultra-reliable, low-latency payment processing APIs handling thousands of transactions per second with strict idempotency and auditability.",
    requirements:
      "1. 2+ years of backend development experience in Go, Node.js, or Java\n2. Deep understanding of PostgreSQL, Redis, and message queues (Kafka/RabbitMQ)\n3. Experience designing fault-tolerant REST APIs and microservices\n4. Knowledge of payment gateways, security, or FinTech compliance is a plus",
  },
  {
    companyEmail: "careers.razorpay@demo.com",
    title: "Data Analyst — Risk & Fraud Intelligence",
    location: "Bengaluru, India",
    category: "Operations",
    type: "Full-Time",
    salaryMin: 10,
    salaryMax: 10,
    salaryType: "lpa",
    vacancies: 2,
    description:
      "Analyze real-time transaction patterns to detect anomalies, reduce false positives, and build actionable dashboards for risk operations teams.",
    requirements:
      "1. 1+ years of experience in data analysis using SQL and Python\n2. Proficiency in building dashboards with Power BI, Tableau, or Looker\n3. Strong statistical reasoning and attention to detail\n4. Experience with large datasets and ETL pipelines",
  },
  {
    companyEmail: "careers.razorpay@demo.com",
    title: "UI/UX Design Intern",
    location: "Remote",
    category: "Design",
    type: "Internship",
    salaryMin: 35000,
    salaryMax: 45000,
    salaryType: "month",
    vacancies: 2,
    description:
      "Collaborate with our merchant dashboard design team to craft clean onboarding flows, checkout experiences, and responsive design components.",
    requirements:
      "1. Strong fundamentals in Figma, typography, and layout systems\n2. Portfolio showcasing at least 2 end-to-end web or mobile case studies\n3. Basic understanding of HTML, CSS, and responsive design constraints\n4. Available for a 3–6 month full-time internship",
  },
  {
    companyEmail: "careers.razorpay@demo.com",
    title: "Growth Marketing Specialist",
    location: "Mumbai, India",
    category: "Marketing",
    type: "Part-Time",
    salaryMin: 40000,
    salaryMax: 60000,
    salaryType: "month",
    vacancies: 1,
    description:
      "Plan and execute digital acquisition campaigns, SEO content experiments, and conversion-rate optimizations for SMB FinTech products.",
    requirements:
      "1. 1–3 years of experience in B2B/FinTech growth marketing and SEO\n2. Hands-on experience with Google Analytics, Meta/LinkedIn Ads, and CRM tools\n3. Strong copywriting and campaign performance reporting skills\n4. Ability to run rapid A/B experiments",
  },

  // Flipkart
  {
    companyEmail: "careers.flipkart@demo.com",
    title: "Full Stack Developer (MERN Stack)",
    location: "Bengaluru, India",
    category: "Engineering",
    type: "Full-Time",
    salaryMin: 12,
    salaryMax: 12,
    salaryType: "lpa",
    vacancies: 4,
    description:
      "Build internal seller-analytics portals and customer-facing storefronts using React, Node.js, Express, and MongoDB at scale.",
    requirements:
      "1. 1–3 years of experience building full-stack MERN applications\n2. Solid command of JavaScript/TypeScript, React Hooks, and Tailwind CSS\n3. Experience with MongoDB schema design, indexing, and JWT authentication\n4. Familiarity with Git, Docker, and cloud deployments",
  },
  {
    companyEmail: "careers.flipkart@demo.com",
    title: "Site Reliability Engineer (SRE)",
    location: "Remote",
    category: "IT & Software",
    type: "Contract",
    salaryMin: 90000,
    salaryMax: 130000,
    salaryType: "month",
    vacancies: 2,
    description:
      "Ensure peak-sale readiness for Big Billion Days traffic spikes by improving service reliability, load testing, and automated incident response.",
    requirements:
      "1. 3+ years in SRE, DevOps, or production infrastructure roles\n2. Expertise in AWS, Kubernetes, Linux internals, and Terraform\n3. Experience with distributed tracing, Prometheus, and alerting workflows\n4. Strong Python or Go automation skills",
  },
  {
    companyEmail: "careers.flipkart@demo.com",
    title: "Frontend React Developer",
    location: "Pune, India",
    category: "Engineering",
    type: "Remote",
    salaryMin: 8,
    salaryMax: 8,
    salaryType: "lpa",
    vacancies: 3,
    description:
      "Develop high-performance e-commerce browsing, cart, and checkout experiences with a focus on Core Web Vitals and mobile responsiveness.",
    requirements:
      "1. 1+ years of experience with React, Redux/Context API, and modern CSS\n2. Understanding of browser rendering, lazy loading, and bundle optimization\n3. Experience integrating RESTful APIs and handling edge-case error states\n4. Clean coding habits and familiarity with Git workflows",
  },
];

async function seed() {
  try {
    await connectDB();
    console.log("Connected to MongoDB...");

    const companyMap = new Map();

    for (const comp of DEMO_COMPANIES) {
      let existing = await User.findOne({ email: comp.email });
      if (!existing) {
        existing = await User.create(comp);
        console.log(`Created demo employer: ${comp.companyName} (${comp.email})`);
      } else {
        if (!existing.companyLogo && comp.companyLogo) {
          existing.companyLogo = comp.companyLogo;
          await existing.save();
          console.log(`Updated logo for: ${existing.companyName || comp.companyName}`);
        } else {
          console.log(`Using existing employer: ${existing.companyName || comp.companyName} (${comp.email})`);
        }
      }
      companyMap.set(comp.email, existing._id);
    }

    let inserted = 0;
    let skipped = 0;

    for (const job of DEMO_JOBS) {
      const companyId = companyMap.get(job.companyEmail);
      if (!companyId) continue;

      const exists = await Job.findOne({ title: job.title, company: companyId });
      if (exists) {
        skipped++;
        continue;
      }

      const { companyEmail, ...jobFields } = job;
      await Job.create({ ...jobFields, company: companyId });
      inserted++;
    }

    console.log(`Done! Inserted ${inserted} demo jobs, skipped ${skipped} existing.`);
  } catch (err) {
    console.error("Seed error:", err);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
}

seed();
