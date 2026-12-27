/* ==========================================================================
   CONTENT CONFIG — edit everything here.
   Tokens available inside any string:
     {name}       → COMPANY_NAME
     {institute}  → INSTITUTE_NAME
     {tagline}    → TAGLINE
     {placement}  → PLACEMENT_CLAIM
     {email}      → EMAIL
     {year}       → current year
   Wrap a word in *asterisks* inside a "statement" to mark it as the red accent.
   ========================================================================== */
const CONFIG = {
  COMPANY_NAME: "ORIX & Co.",
  INSTITUTE_NAME: "Adore Institute of Technology",
  TAGLINE: "Built by the team behind SuperOrix",
  EMAIL: "orixandco@gmail.com",

  // Do NOT change to a "guaranteed placement" claim without legal advice.
  PLACEMENT_CLAIM: "Dedicated placement support",
  PLACEMENT_NOTE: "Placement outcomes published transparently.",

  // Accounts: sign-up, sign-in, applications and courses. See README → "Accounts".
  // Both values come from your Supabase project (Settings → API). The anon key is
  // meant to be public. NEVER paste the service_role key here.
  BACKEND: {
    SUPABASE_URL: "https://owvkzguijogiweywhvjp.supabase.co",
    SUPABASE_ANON_KEY: "sb_publishable_h2KBjztfxPRZL5DqQ4Qpzg_bs5N6VCT",
  },

  // Payments: customers pay by UPI and you approve each one on the Account page.
  // The QR code is generated with the amount and an order code filled in, and is
  // only shown inside the payment window. Prices are enforced by the database
  // (supabase/schema.sql → products), so keep `price` on each product in step with it.
  PAYMENTS: {
    UPI_ID: "ronitraheja00@oksbi",
    UPI_NAME: "Ron Raheja",
  },

  // Phone view: long sections are folded behind this button.
  FOLD: { more: "View details", less: "Show less" },

  // The scrolling band between sections.
  ticker: ["Elements", "High tech", "Netherite", "Deep tech", "Phantom", "Real products", "{institute}", "Real skills"],

  meta: {
    home: {
      title: "{name} — Quiet, considered technology",
      description: "{name} builds considered software products and trains engineers through the {institute}.",
    },
    products: {
      title: "Products — {name}",
      description: "Elements, Netherite and Phantom: three flagship products from {name}",
    },
    institute: {
      title: "{institute} — {name}",
      description: "Training, mentorship and careers at the {institute}, by {name}",
    },
    account: {
      title: "Account — {name}",
      description: "Create an account or sign in to see your applications and courses at {name}",
    },
    course: {
      title: "Internship Training: Python — {institute}",
      description: "A ten-week Python internship training with a guided study space, weekly quizzes, a certificate and an internship. Lectures from Harvard's CS50P.",
    },
    free: {
      title: "Resources — {name}",
      description: "Resources from {institute}. Coming soon.",
    },
    notfound: {
      title: "Page not found — {name}",
      description: "This page does not exist.",
    },
  },

  // python-course.html: a course's own page (Buy now on the institute card opens it).
  coursePage: {
    back: "← All trainings",
    syllabus: "What you'll learn",
    // The "what you'll receive" band under the video and Buy button, and under the course on institute.html.
    // Shown for courses with `receive: true`.
    receive: {
      label: "When you finish",
      title: "What you'll *receive.*",
      text: "Finish all ten weeks and pass every quiz to earn both.",
      sample: "Sample",
      name: "Your Name",
      date: "Date",
      items: [
        { title: "Certificate of Completion", text: "From {institute}, with its own ID that anyone can check online." },
        { title: "Internship offer letter", text: "From {name}, with your role, dates and terms." },
      ],
      letter: {
        date: "Date:",
        ref: "Ref:",
        subject: "Offer of internship",
        hello: "Dear Your Name,",
        body: "Congratulations on completing {course}. We are pleased to offer you an internship with {name}, as set out below.",
        rows: [["Role", "Python Intern"], ["Start date", "Agreed with you"], ["Duration", "Agreed with you"]],
        more: "Your work and full terms are set out on the next page. To accept, please sign below and return a copy of this letter.",
        bye: "Yours sincerely,",
        from: ["Authorised signatory", "{name}"],
        accept: ["Accepted by", "Name and date"],
      },
    },
    // "at a glance" under the course poster; {weeks} is the number of weeks
    facts: [
      ["{weeks} weeks", "One lecture a week, at your pace"],
      ["≈ 16 hours", "Of video lectures"],
      ["{weeks} quizzes", "Five questions after every week"],
      ["Certificate", "From Adore Institute of Technology"],
    ],
    soon: "This training isn't open yet. Python is open now, and it's the best place to start.",
    soonCta: "See the Python training",
    share: "Share this training",
    copied: "Link copied",
    paid: "We have your payment details. As soon as we've checked the payment, this page turns into your study space. Come back here any time.",
  },

  // resources.html. When open: the lectures, playing on this site, free and without an account.
  // Courses come from institute.courses (same weeks and video).
  // `soon: true` shows only "Coming soon". Set it to false to bring the lectures back.
  freeCourses: {
    soon: true,
    soonTitle: "Coming *soon.*",
    label: "Resources",
    title: "Watch and learn, *free.*",
    lede: "Great courses from great teachers, playing right here. No account and no fee.",
    by: "Lectures by David J. Malan · Harvard CS50",
    weeks: "Weeks",
    play: "Play week {week}",
    playing: "Now playing: week {week} · {title}",
    more: "Want progress tracking, weekly quizzes, a certificate and an internship?",
    moreCta: "See the internship training",
    // Generative AI: each video of CodeWithHarry's "Generative AI Series" playlist is its own
    // course card. To add one, copy an item: `video` is the part after v= in the link.
    ai: {
      label: "Generative AI",
      title: "Build with *AI.*",
      lede: "Six project courses, one project each. Pick one and press play.",
      by: "Video by CodeWithHarry on YouTube",
      playlist: "PLu0W_9lII9aiS4rUVp2jXwIvCruo27sG6",
      openYouTube: "The full playlist on YouTube ↗",
      play: "Play",
      logo: "assets/free/ai-logo.svg",
      items: [
        { id: "ai-discord-bot", title: "Build an AI Discord Bot", topic: "OpenAI API · Discord", video: "BP-w99ZINTc", length: "1h 01m" },
        { id: "ai-image-generator", title: "Build an AI Image Generator", topic: "DALL·E · Flask · Replit", video: "dGdA9z6gBkM", length: "51m" },
        { id: "langchain-basics", title: "LangChain for Beginners", topic: "LangChain · OpenAI", video: "cQUUkZnyoD0", length: "1h 05m" },
        { id: "ai-article-generator", title: "Build an AI Article Generator", topic: "LangChain · OpenAI", video: "eEeqw8-hNZk", length: "54m" },
        { id: "ai-voice-assistant", title: "Build an AI Voice Assistant", topic: "ChatGPT API", video: "pXvfcoag-VE", length: "1h 19m" },
        { id: "whisper-audio-to-text", title: "Audio to Text with Whisper", topic: "OpenAI Whisper", video: "KRhvlB1mOts", length: "45m" },
      ],
      credit: "Videos by CodeWithHarry, played with YouTube's player. They belong to their creator; Adore is not affiliated with CodeWithHarry or OpenAI.",
    },
  },

  nav: {
    home: "Home",
    products: "Products",
    institute: "{institute}",
    free: "Resources",
    account: "Account",
    menu: "Menu",
    darkMode: "Dark mode",
  },

  home: {
    hero: {
      title: "{name}",
      sub: "{tagline}",
      cta: "Explore our products",
      ctaHref: "products.html",
      apply: "Apply for internship",
      applyHref: "python-course.html",
      scroll: "Scroll",
      // Bottom bar of the hero: product names on the left (from products.items), this link on the right.
      sideLink: { label: "{institute}", href: "institute.html" },
    },
    about: {
      label: "About",
      // The two halves of the logo. Wrap words in *asterisks* to make them the red accent.
      build: { title: "We build.", text: "Our own products, designed and shipped in-house.", cta: "Products", href: "products.html" },
      teach: { title: "We *teach.*", text: "The craft behind them, taught through {institute}.", cta: "Training", href: "institute.html" },
      // kept for search engines and screen readers that skip the animation
      statement: "We build *deep* tech, and teach it.",
      body: "Our own products, designed and shipped in-house. The craft behind them, taught through {institute}.",
      pillarsLabel: "What we focus on",
      // What we focus on. Shown as a four-column index under the statement.
      pillars: [
        { icon: "chip", title: "High tech", text: "Fast systems, built to last." },
        { icon: "atom", title: "Deep tech", text: "Hard problems, first principles." },
        { icon: "cube", title: "Product-first", text: "Our own products, end to end." },
        { icon: "steps", title: "Real-world skills", text: "Learn on live projects." },
      ],
      // Placeholders — replace with verified figures.
      stats: [
        { value: "3×", label: "Hackathon winners" },
        { value: "Multiple", label: "Podium finishes" },
        { value: "3", label: "Flagship products" },
      ],
    },
    // The three "apply" buttons. The rows themselves come from account.tracks.
    join: {
      label: "Join us",
      title: "Join *us.*",
      body: "One account, three doors. Choose a path, apply in a minute, and come back to it whenever you like.",
      cta: "Apply",
      // Labels printed on the boarding passes.
      pass: {
        brand: "{name}",
        admit: "Admit one",
        no: "Pass No.",
        from: "YOU",
        fromLabel: "Where you are",
        to: "ORX",
        toLabel: "Where you could be",
        who: "For",
        what: "You will",
        format: "Format",
        route: "How it works",
        steps: ["Create your account", "A short conversation", "You start"],
        gate: "Gate",
        gateValue: "Account",
        apply: "Apply now",
      },
    },
    showcase: {
      label: "Products",
      title: "Three products. Meet the mascot.",
      cta: "View all products",
      href: "products.html",
    },
    // The institute panel on the home page. Its statement and programs come from `institute`.
    institute: {
      label: "The Institute",
      body: "{institute} is where our engineers teach. Small cohorts work on real projects with mentors who have shipped them.",
      apply: "Apply for training",
      cta: "Explore the institute",
    },
    partners: {
      label: "Participated under",
      // Only list real clients, partners, hackathons or platforms you have
      // actually worked with. Each item is either plain text ("Name") or a logo:
      //   { name, logo: "assets/partners/file.png", width, height }
      // Logos are full-colour PNGs on a transparent background.
      // `layers`: how many rows. Items are dealt across rows in order; alternate rows scroll the other way.
      layers: 2,
      items: [
        { name: "MIT India — Maharashtra Institute of Technology", logo: "assets/partners/mit-india.png", width: 536, height: 160 },
        { name: "Jio Institute", logo: "assets/partners/jio-institute.png", width: 733, height: 160 },
        { name: "MIT Institute of Design", logo: "assets/partners/mit-institute-of-design.png", width: 500, height: 160 },
        { name: "AIMA Index 2025 — Investment Maha Kumbh", logo: "assets/partners/aima-index-2025.png", width: 463, height: 160 },
        { name: "Avantika University", logo: "assets/partners/avantika-university-v2.png", width: 620, height: 160 },
        { name: "MIT University, Shillong", logo: "assets/partners/mit-university-shillong.png", width: 197, height: 160 },
        { name: "MIT Academy of Engineering", logo: "assets/partners/mit-academy-of-engineering-v2.png", width: 825, height: 160, size: 0.85 },
        { name: "Edugild", logo: "assets/partners/edugild-v2.png", width: 546, height: 160, size: 0.9 },
        { name: "MIT Arts, Commerce & Science College", logo: "assets/partners/mit-acs-college-v2.png", width: 584, height: 200, size: 1.35 },
        { name: "Delta Exchange India", logo: "assets/partners/delta-exchange-india.png", width: 719, height: 160, size: 1.05 },
        { name: "MIT School of Distance Education", logo: "assets/partners/mit-school-of-distance-education-v2.png", width: 1124, height: 160, size: 0.75 },
        { name: "Adore Institute of Technology", logo: "assets/institute/adore-logo-640.webp", width: 640, height: 163, size: 1.15 },
      ],
      speed: 36, // pixels per second — lower is slower
    },
  },

  products: {
    intro: {
      label: "Products",
      title: "Three products. One standard.",
      body: "A flagship for private search, and two more built the same way: small, careful, and made to last.",
    },
    flagshipLabel: "Flagship",
    howLabel: "How it works",
    worksLabel: "Works with your storage",
    factsLabel: "Why it is different",
    getLabel: "Get {product}",
    getBody: "Free to download. Your keys are created on your computer and stay there.",
    moreLabel: "Also from {name}",
    moreTitle: "Two more, built to the same *standard*.",
    downloadFor: "Download for",
    getShort: "Get it",
    buyLabel: "Buy · ₹{price}",
    buyShort: "Buy",
    soonTitle: "Coming soon",
    soonBody: "{product} is not on sale yet. Send us a quick email and we will tell you the day it is.",
    notifyLabel: "Notify me",
    soonLabel: "Planned",
    sourceLabel: "View on GitHub",
    viewLabel: "View",
    statusLabel: "Status",
    focusLabel: "Focus",
    downloadLabel: "Download",
    // The three download cards shown under every product.
    // {product} is replaced with the product name. Per-product links go in each
    // product's `downloads` object below.
    platforms: [
      { id: "windows", label: "Windows", note: "Windows 10 / 11 · 64-bit", file: "{product}-Setup.exe" },
      { id: "linux", label: "Linux", note: "AppImage · x86_64", file: "{product}.AppImage" },
      { id: "mac", label: "macOS", note: "Apple silicon & Intel", file: "{product}.dmg" },
    ],
    // visual: "chevron" | "layers" | "stem" | "netherite" | "phantom", or `image: { src, srcSmall, alt, width, height }`
    // status: shown as a pill, e.g. "Open Source", "Commercial", "Coming soon"
    items: [
      {
        name: "Elements",
        blurb: "Search your documents without exposing them.", // short line for the home page list
        fx: "cipher", // how the name moves on the home page: "cipher" | "scan" | "ghost"
        flagship: true,
        description: "Verifiable searchable encryption. Search your documents without ever showing them to the server that stores and searches them.",
        headline: "Search everything. *Expose nothing.*",
        // Facts and steps below are taken from the Elements README.
        facts: [
          { title: "Your keys stay home", text: "The portal on your computer is the only place that holds keys. The server and your cloud storage only ever see ciphertext." },
          { title: "Modern, standard crypto", text: "AES-256-GCM for every file, HMAC-SHA256 search labels and HKDF-derived keys. No home-made cryptography." },
          { title: "Results you can verify", text: "Every index entry carries a MAC the server cannot forge, so dropped, swapped or injected results are caught." },
        ],
        how: [
          { title: "Encrypt here", text: "Each document is encrypted on your machine, and its keywords become encrypted index entries. Scans and images are read with on-device OCR." },
          { title: "Search blind", text: "Your query becomes one search token per keyword. The server returns the exact matching document IDs without learning the words." },
          { title: "Decrypt on demand", text: "Open a result and it decrypts on your computer, with your search terms highlighted." },
        ],
        worksLabel: "Where your encrypted files live",
        // { name, soon: true } marks a destination that is planned but not live yet.
        worksWith: [
          "Google Drive",
          "Local folder",
          { name: "Amazon S3", soon: true },
          { name: "Microsoft Azure", soon: true },
          { name: "OneDrive", soon: true },
          { name: "Google Cloud", soon: true },
          { name: "IBM Cloud", soon: true },
          { name: "Oracle Cloud", soon: true },
        ],
        tags: ["Searchable encryption", "AES-256-GCM", "Local keys"],
        status: "₹799 · One time",
        href: "",
        // For sale: bought from the Account page, delivered from private storage once you approve the payment.
        buy: { id: "elements", price: 799 },
        image: {
          src: "assets/products/elements-1600.webp",
          srcSmall: "assets/products/elements-800.webp",
          alt: "Elements sign-in screen: search your documents without exposing them",
          width: 1600,
          height: 900,
        },
        // Elements runs from source with Python 3.11+: run.bat on Windows, run.sh elsewhere.
        getBody: "₹799, paid once. Buy it from your account by UPI; your download unlocks there as soon as we have checked the payment. Runs with Python 3.11 or newer on Windows, macOS and Linux.",
        downloads: {
          windows: "account.html?buy=elements",
          linux: "account.html?buy=elements",
          mac: "account.html?buy=elements",
        },
        platforms: [
          { id: "windows", label: "Windows", note: "Python 3.11+ · run.bat", cmds: ["unzip Elements.zip", "cd elements", "run.bat"] },
          { id: "linux", label: "Linux", note: "Python 3.11+ · run.sh", cmds: ["unzip Elements.zip", "cd elements", "./run.sh"] },
          { id: "mac", label: "macOS", note: "Python 3.11+ · run.sh", cmds: ["unzip Elements.zip", "cd elements", "./run.sh"] },
        ],
      },
      {
        name: "Netherite",
        blurb: "A security scanner that never leaves your machine.", // short line for the home page list
        fx: "scan",
        description: "A security scanner that runs on your own machine. It reads your project, flags vulnerabilities and writes a fixed copy of every file, using a local AI model, so your code never leaves your computer.",
        tags: ["Security", "Local AI", "Command line"],
        status: "Coming soon",
        href: "",
        visual: "netherite",
        // Product photo of the Netherite mascot. Drop the file in and it replaces the drawn logo.
        // photo: { src: "assets/products/netherite-photo.jpg", alt: "The Netherite mascot, a small purple block figure, on a desk" },
        // Not on sale yet: the card shows "Coming soon" and a notify-me link instead of downloads.
        soon: true,
      },
      {
        name: "Phantom",
        blurb: "Hides personal data from AI browser agents.", // short line for the home page list
        fx: "ghost",
        description: "An on-device privacy filter for AI browser agents. It finds and hides personal data, passwords and faces on the page before anything is sent to a cloud model.",
        tags: ["Privacy", "Browser extension", "On-device AI"],
        status: "Coming soon",
        href: "", // the "Get it" link below already points at GitHub
        visual: "phantom",
        soon: true,
      },
    ],
  },

  institute: {
    // Scrolling "Find courses from" bar under the institute hero.
    // Each item links straight to the course. Logos live in assets/sources/;
    // if a file is missing the name is shown. `size` evens out how big each logo looks.
    // Logos belong to their owners; keep `note` below the bar (it is the small print).
    sources: {
      label: "Find courses from",
      layers: 1,
      items: [
        { name: "Harvard University", note: "CS50P", logo: "assets/sources/harvard-clear.png", width: 442, height: 124, size: 1.15, href: "python-course.html" },
        { name: "Stanford University", note: "Code in Place", logo: "assets/sources/stanford-clear.png", width: 336, height: 160, size: 1.35, href: "https://codeinplace.stanford.edu/" },
        { name: "Anthropic", note: "Claude Academy", logo: "assets/sources/anthropic-clear.png", width: 420, height: 55, size: 0.5, href: "https://www.anthropic.com/learn" },
      ],
      speed: 40,
      note:
        "Names and logos belong to their owners and are shown only to say where each course comes from. {institute} is independent and is not affiliated with, sponsored by or endorsed by Harvard University, Stanford University or Anthropic. Links to other sites open the organisation's own course. {institute} certificates are issued by {institute} alone and are not credentials from any of these organisations.",
    },
    hero: {
      // The hero shows the institute logo; INSTITUTE_NAME is used as its alt text.
      logo: "assets/institute/adore-logo-1600.webp",
      sub: "Training · Mentorship · Careers",
    },
    intro: {
      label: "The Institute",
      statement: "Learn the craft from people who *practise* it.",
      body: "Small cohorts. Real projects. Mentors who have shipped.",
    },
    // Courses open now. The first one is built on Harvard's free CS50P lectures, which are
    // licensed CC BY-NC-SA 4.0: keep the credit line, and do not charge for this material.
    courses: {
      label: "Now open",
      title: "Start with *Python.*",
      items: [
        {
          id: "python",
          // Its own shareable page. A new course needs its own copy of python-course.html.
          page: "python-course.html",
          num: "Open now",
          title: "Internship Training: Python",
          based: "Built on Harvard's CS50P",
          // The Resources page plays the lectures only, so they keep the course's own name there.
          freeTitle: "Programming with Python",
          freeNum: "Harvard CS50P",
          // One credit for where the lectures come from. Keep it to this single mark:
          // repeating Harvard's logo across the course would imply Harvard runs or endorses it.
          // Paid access (Rs 1,499 by UPI, approved by you): unlocks the guided track on this site:
          // weekly plan, progress, quizzes, certificate and internship.
          // The lectures themselves are Harvard's and open on YouTube (never embedded behind the
          // paywall: the CS50 licence and YouTube's terms forbid charging for them).
          // Keep `price` in step with products in supabase/schema.sql. Launch offer: set
          // `offerEnds` ("YYYY-MM-DD") only if the price really becomes `regularPrice` after it.
          access: {
            id: "python-track",
            label: "Unlock the training",
            name: "Internship Training: Python",
            price: 1499,
            regularPrice: 4000,
            offerEnds: "",
            offerNote: "Launch price until {date}",
            blurb: "Everything you need to finish the training and get ready for internships, in one place.",
            perks: [
              "10-week plan, beginner friendly",
              "Your own study space",
              "Quiz after every week",
              "Cheat sheets and warm-ups",
              "Adore certificate",
              "Internship when you finish",
            ],
            // Describe only what the payment buys. Lectures must never be locked behind it.
            note: "One-time UPI payment, unlocked once we've checked it. All sales are final. Your payment covers Adore's guided track: the study space, progress tracking, cheat sheets, quizzes, certificate and internship.",
            cta: "Buy now · ₹{price}",
            pending: "Payment received. We're checking it. This page unlocks by itself as soon as it's approved.",
            active: "Unlocked. Your study space is ready.",
          },
          // Course thumbnail: the Python logo, plus where the lecture video comes from.
          poster: { logo: "assets/institute/python-logo.svg", sourceLabel: "Lecture video" },
          source: { label: "Lectures from", name: "Harvard University", logo: "assets/sources/harvard-clear.png", width: 442, height: 124, href: "https://cs50.harvard.edu/python/" },
          lede: "Learn to read and write real Python, from your first line of code to tests, files, regular expressions and classes. Ten lectures by David J. Malan, with a problem set after each one.",
          price: "₹1,499",
          facts: [
            ["Level", "Complete beginner"],
            ["Length", "About 16 hours of lectures"],
            ["Pace", "10 weeks · 3 to 9 hours a week"],
            ["Price", "₹1,499 · one time"],
            ["You get", "Certificate + internship"],
          ],
          video: { id: "nLRL_NcnK-4", title: "Harvard CS50's Introduction to Programming with Python, full course" },
          // Each week plays its own part of the full-course video (start and end in seconds).
          // Keep the week count in step with learn_lessons in supabase/schema.sql.
          weeks: [
            { title: "Functions, Variables", start: 288, end: 6624 },
            { title: "Conditionals", start: 6624, end: 9983 },
            { title: "Loops", start: 9983, end: 14830 },
            { title: "Exceptions", start: 14830, end: 17505 },
            { title: "Libraries", start: 17505, end: 22155 },
            { title: "Unit Tests", start: 22155, end: 25222 },
            { title: "File I/O", start: 25222, end: 30752 },
            { title: "Regular Expressions", start: 30752, end: 38255 },
            { title: "Object-Oriented Programming", start: 38255, end: 48527 },
            { title: "Et Cetera", start: 48527, end: 0 },
          ],
          start: "Start watching",
          materials: { label: "Slides, notes and problem sets", href: "https://cs50.harvard.edu/python/", week: "https://cs50.harvard.edu/python/weeks/{n}/" },
          credit:
            "Lectures and materials: CS50's Introduction to Programming with Python by David J. Malan, Harvard University, licensed under CC BY-NC-SA 4.0. Adore Institute of Technology is not affiliated with or endorsed by Harvard University or CS50.",
          weeksLabel: "Ten weeks",
          // What finishing earns. Keep this true: change it if the arrangement changes.
          receive: true,
          reward: "Finish all ten weeks and pass every quiz to earn your {institute} certificate and an internship.",
          rewardSmall: "Internship role, dates, length and terms are agreed with you when you finish. The certificate is issued by {institute}; it is not a Harvard University or CS50 certificate.",
          play: "Play the first lecture",
        },
        {
          // Built on AI Engineering from Scratch by Rohit Ghumare (MIT License): free to use in a paid
          // course. Keep the credit. The lessons stay free on their own site; the payment buys
          // Adore's training track (plan, progress, quizzes, certificate, internship).
          id: "mcp",
          short: "Connect tools and data to AI assistants with the Model Context Protocol.",
          page: "mcp-internship.html",
          num: "Coming soon",
          title: "Internship Training: MCP",
          based: "Built on AI Engineering from Scratch",
          meta: {
            title: "Internship Training: MCP — {institute}",
            description: "Coming soon: an eight-week internship training in MCP with progress tracking, weekly quizzes, a certificate and an internship.",
          },
          soon: true, // "Coming soon": no price, no Buy. See README, "Opening a training".
          poster: { logo: "assets/institute/mcp-logo.svg", sourceLabel: "Lessons from" },
          source: { label: "Lessons from", name: "AI Engineering from Scratch", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          lede: "Learn the Model Context Protocol, the standard way to plug tools and data into AI assistants. Build an MCP server and client, move them over stdio and HTTP, design clean tool contracts, and lock them down against poisoned tools and weak authorization. One written lesson with runnable code each week.",
          badge: "8 weeks",
          facts: [
            ["Level", "Comfortable with Python or TypeScript"],
            ["Length", "≈ 75 min of reading, plus code to run"],
            ["Pace", "8 weeks · one lesson a week"],
            ["You get", "Certificate + internship"],
          ],
          glance: [
            ["{weeks} weeks", "One written lesson a week, at your pace"],
            ["≈ 75 min", "Of reading, plus code you run yourself"],
            ["{weeks} quizzes", "Five questions after every week"],
            ["Internship", "Once you finish"],
          ],
          weeks: [
            { title: "MCP fundamentals", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-fundamentals", minutes: 5 },
            { title: "Build an MCP server", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/building-an-mcp-server", minutes: 5 },
            { title: "Build an MCP client", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/building-an-mcp-client", minutes: 10 },
            { title: "Transports: stdio and HTTP", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-transports", minutes: 10 },
            { title: "Resources and prompts", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-resources-and-prompts", minutes: 10 },
            { title: "Tool contracts and content", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-tool-contracts-and-content", minutes: 15 },
            { title: "Security: poisoned tools", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-security-tool-poisoning", minutes: 10 },
            { title: "Authorization and OAuth", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-security-oauth-2-1", minutes: 10 },
          ],
          start: "Start reading",
          materials: { label: "Lessons and code", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          credit:
            "Lessons, code and quiz questions: AI Engineering from Scratch by Rohit Ghumare, used under the MIT License (github.com/rohitg00/ai-engineering-from-scratch). Adore Institute of Technology is not affiliated with or endorsed by its author.",
          weeksLabel: "Eight weeks",
          // What finishing earns. Keep this true: change it if the arrangement changes.
          reward: "Finish all eight weeks and pass every quiz to earn your {institute} certificate and an internship.",
          rewardSmall: "Internship role, dates, length and terms are agreed with you when you finish. The certificate is issued by {institute}.",
          play: "Open the first lesson",
        },
        {
          // Built on AI Engineering from Scratch by Rohit Ghumare (MIT License): free to use in a paid
          // course. Keep the credit. The lessons stay free on their own site; the payment buys
          // Adore's training track (plan, progress, quizzes, certificate, internship).
          id: "ai-frontend",
          short: "Build the screens people use to talk to AI products.",
          page: "ai-frontend-internship.html",
          num: "Coming soon",
          title: "Internship Training: Frontend in AI",
          based: "Built on AI Engineering from Scratch",
          meta: {
            title: "Internship Training: Frontend in AI — {institute}",
            description: "Coming soon: an eight-week internship training in Frontend in AI with progress tracking, weekly quizzes, a certificate and an internship.",
          },
          soon: true, // "Coming soon": no price, no Buy. See README, "Opening a training".
          poster: { logo: "assets/institute/ai-frontend-logo.svg", sourceLabel: "Lessons from" },
          source: { label: "Lessons from", name: "AI Engineering from Scratch", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          lede: "Build real interfaces with an AI coding assistant at your side, and stay in charge of the result. Frame the task before any code, plan from evidence, write instructions the assistant actually follows, check its work with feedback loops, tests and review, then turn a model into a shareable app and an interactive app inside AI chats.",
          badge: "8 weeks",
          facts: [
            ["Level", "Some coding experience"],
            ["Length", "≈ 70 min of reading, plus code to run"],
            ["Pace", "8 weeks · one lesson a week"],
            ["You get", "Certificate + internship"],
          ],
          glance: [
            ["{weeks} weeks", "One written lesson a week, at your pace"],
            ["≈ 70 min", "Of reading, plus code you run yourself"],
            ["{weeks} quizzes", "Five questions after every week"],
            ["Internship", "Once you finish"],
          ],
          weeks: [
            { title: "Frame the task before code", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/frame-the-task-before-code", minutes: 5 },
            { title: "Plan from evidence", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/plan-from-evidence", minutes: 5 },
            { title: "Instructions that hold", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/instructions-as-executable-constraints", minutes: 10 },
            { title: "Runtime feedback loops", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/runtime-feedback-loops", minutes: 5 },
            { title: "Verification gates", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/verification-gates", minutes: 5 },
            { title: "A second pair of eyes: reviewer agents", url: "https://aiengineeringfromscratch.com/learn/agent-engineering/reviewer-agent", minutes: 5 },
            { title: "From a function to a shareable app", url: "https://aiengineeringfromscratch.com/learn/infrastructure-and-production/model-demo-interfaces", minutes: 25 },
            { title: "Interactive apps inside AI chats", url: "https://aiengineeringfromscratch.com/learn/tools-and-protocols/mcp-apps", minutes: 10 },
          ],
          start: "Start reading",
          materials: { label: "Lessons and code", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          credit:
            "Lessons, code and quiz questions: AI Engineering from Scratch by Rohit Ghumare, used under the MIT License (github.com/rohitg00/ai-engineering-from-scratch). Adore Institute of Technology is not affiliated with or endorsed by its author.",
          weeksLabel: "Eight weeks",
          // What finishing earns. Keep this true: change it if the arrangement changes.
          reward: "Finish all eight weeks and pass every quiz to earn your {institute} certificate and an internship.",
          rewardSmall: "Internship role, dates, length and terms are agreed with you when you finish. The certificate is issued by {institute}.",
          play: "Open the first lesson",
        },
        {
          // Built on AI Engineering from Scratch by Rohit Ghumare (MIT License): free to use in a paid
          // course. Keep the credit. The lessons stay free on their own site; the payment buys
          // Adore's training track (plan, progress, quizzes, certificate, internship).
          id: "ai-backend",
          short: "Build the services that run behind AI products.",
          page: "ai-backend-internship.html",
          num: "Coming soon",
          title: "Internship Training: Backend in AI",
          based: "Built on AI Engineering from Scratch",
          meta: {
            title: "Internship Training: Backend in AI — {institute}",
            description: "Coming soon: an eight-week internship training in Backend in AI with progress tracking, weekly quizzes, a certificate and an internship.",
          },
          soon: true, // "Coming soon": no price, no Buy. See README, "Opening a training".
          poster: { logo: "assets/institute/ai-backend-logo.svg", sourceLabel: "Lessons from" },
          source: { label: "Lessons from", name: "AI Engineering from Scratch", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          lede: "Build the server side of AI products. Write prompts that hold up, get structured JSON back, turn text into embeddings, and answer questions from your own documents with RAG. Then measure quality, cut cost with caching, and ship a production AI app.",
          badge: "8 weeks",
          facts: [
            ["Level", "Comfortable with Python"],
            ["Length", "≈ 3h of reading, plus code to run"],
            ["Pace", "8 weeks · one lesson a week"],
            ["You get", "Certificate + internship"],
          ],
          glance: [
            ["{weeks} weeks", "One written lesson a week, at your pace"],
            ["≈ 3h", "Of reading, plus code you run yourself"],
            ["{weeks} quizzes", "Five questions after every week"],
            ["Internship", "Once you finish"],
          ],
          weeks: [
            { title: "Prompt engineering", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/prompt-engineering", minutes: 30 },
            { title: "Structured outputs", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/structured-outputs", minutes: 15 },
            { title: "Embeddings", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/embeddings", minutes: 20 },
            { title: "RAG: retrieval-augmented generation", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/rag", minutes: 15 },
            { title: "Advanced RAG", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/advanced-rag", minutes: 20 },
            { title: "Evaluating LLM apps", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/evaluation", minutes: 25 },
            { title: "Caching and cost", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/caching-cost", minutes: 25 },
            { title: "Ship a production AI app", url: "https://aiengineeringfromscratch.com/learn/llm-engineering/production-app", minutes: 30 },
          ],
          start: "Start reading",
          materials: { label: "Lessons and code", href: "https://github.com/rohitg00/ai-engineering-from-scratch" },
          credit:
            "Lessons, code and quiz questions: AI Engineering from Scratch by Rohit Ghumare, used under the MIT License (github.com/rohitg00/ai-engineering-from-scratch). Adore Institute of Technology is not affiliated with or endorsed by its author.",
          weeksLabel: "Eight weeks",
          // What finishing earns. Keep this true: change it if the arrangement changes.
          reward: "Finish all eight weeks and pass every quiz to earn your {institute} certificate and an internship.",
          rewardSmall: "Internship role, dates, length and terms are agreed with you when you finish. The certificate is issued by {institute}.",
          play: "Open the first lesson",
        },
      ],
    },
    // The study space a student gets after buying. {lesson} is "lecture" or "lesson", {Verb} "Watch" or "Read".
    learn: {
      loading: "Opening your study space",
      loadFailed: "We couldn't open your study space.",
      loadFailedBody: "Your progress is safe. Check your connection and try again.",
      retry: "Try again",
      hello: "Hello, {first}.",
      helloNoName: "Hello.",
      lineStart: "Your first week is {title}. Press start and we'll keep track from there.",
      lineNext: "Up next is week {week}, {title}.",
      lineDone: "You've passed all {total} weeks. Your certificate is ready to claim.",
      lineCert: "You've finished the training. Your certificate is below, and every week stays open.",
      goStart: "Start week {week}",
      goOn: "Continue week {week}",
      goCert: "Go to my certificate",
      statWeeks: "Weeks passed",
      statTime: "Study time",
      statQuiz: "Quiz average",
      railLabel: "Weeks",
      week: "Week {week}",
      weekTools: "Study tools for this week",
      states: { started: "In progress", watched: "Quiz ready", passed: "Passed · {score}/5" },
      steps: ["{Verb} the {lesson}", "Mark it finished", "Pass the quiz"],
      act: {
        newTitle: "{Verb} the {lesson} · {len}",
        newText: "It opens in a new tab while this page keeps your place. The quiz opens once you've spent at least {need} on it.",
        newBtn: "Start the {lesson}",
        goingTitle: "You're on it",
        goingText: "Take your time. When the clock runs out you can mark the {lesson} finished and take the quiz. You can close this page; the clock keeps going.",
        goingBtn: "Back to the {lesson}",
        finishTitle: "Finished the {lesson}?",
        finishText: "Mark it finished and this week's quiz opens.",
        finishBtn: "Yes, I've finished",
        quizTitle: "Five questions to go",
        quizText: "Get four right to pass the week. If you miss, you can try again after 30 seconds.",
        quizBtn: "Take the quiz",
        again: "{Verb} it again",
        doneTitle: "Week passed with {score} out of 5",
        doneText: "Nice work. The cheat sheets and your notes stay here whenever you need them.",
        doneBtn: "Go to week {week}",
      },
      tabs: { learn: "What you'll learn", sheets: "Cheat sheet", warm: "Warm-up", notes: "My notes" },
      goalsTitle: "By the end of this week you can",
      practiceTitle: "Then practise",
      practiceText: "Reading code is not the same as writing it. Do at least one exercise before the quiz.",
      copy: "Copy",
      copied: "Copied",
      copyFailed: "Select it to copy",
      copyLabel: "Copy the code: {title}",
      prints: "Prints",
      warmText: "Read the code, decide what it does, then pick an answer. These don't count towards your quiz.",
      warmAsk: "What does this print?",
      right: "Right.",
      wrong: "Not quite.",
      notesTitle: "Notes for week {week}",
      notesHint: "Write down anything you want to remember.",
      notesWhere: "Notes are kept in this browser only.",
      notesSaved: "Saved",
      notesFailed: "Not saved: this browser is blocking storage.",
      notesDownload: "Download all notes",
      notesEmpty: "You haven't written any notes yet.",
      quizTitle: "Week {week} quiz · {title}",
      quizLoading: "Getting your questions",
      quizCount: "Question {n} of {of}",
      quizNext: "Next question",
      quizBack: "Previous",
      quizCheck: "Check my answers",
      quizChecking: "Checking",
      quizExit: "Leave quiz",
      quizWait: "Please wait {s} seconds, then check again.",
      quizReview: "Back to the week",
      pass: "Week {week} passed.",
      passAll: "That was the last one.",
      passText: "It's saved. Carry on now or come back later.",
      fail: "Not yet.",
      failText: "You need {mark} right to pass. Look at the cheat sheet or go back to the {lesson}, then try again.",
      again: "Try again",
      againIn: "Try again in {s}s",
      signedOut: "You've been signed out. Reload the page and sign in again.",
      noAccess: "This training isn't unlocked for your account.",
      error: "That didn't go through. Check your connection and try again.",
      certTitle: "Your certificate",
      certCount: "{done} of {total} weeks passed",
      certReady: "You've earned it.",
      certReadyText: "Enter your name as it should appear on the certificate. It can't be changed later.",
      certHave: "Your certificate is ready.",
      certHaveText: "Print it, save it as a PDF, or share its link. Anyone with the link can check it's real.",
      certYour: "Your name",
      certName: "Full name",
      certClaim: "Get my certificate",
      certView: "View my certificate",
      certBadName: "Enter your full name, between 2 and 80 characters.",
    },
    // certificate.html
    certificate: {
      title: "Certificate of Completion",
      line: "This certifies that",
      completed: "has successfully completed",
      detail: "including every weekly lesson and the quiz after each one.",
      issued: "Issued",
      sign: "Authorised signatory",
      scan: "Scan to verify",
      id: "Certificate ID",
      verify: "Verify this certificate at",
      print: "Print or save as PDF",
      missing: "We couldn't find a certificate with this ID. Check the link and try again.",
      offline: "Certificates can't be checked right now. Please try again later.",
      small:
        "Issued by {institute}. This certificate is not issued by, and does not represent a credential from, Harvard University, CS50 or any other organisation whose material is used in the course.",
    },
    programs: {
      label: "Trainings",
      title: "Our trainings.",
      items: [
        { name: "Python", duration: "Open now", line: "From your first line of code to classes and tests." },
        { name: "MCP", duration: "Coming soon", line: "Connect tools and data to AI assistants." },
        { name: "Frontend in AI", duration: "Coming soon", line: "The screens people use to talk to AI products." },
        { name: "Backend in AI", duration: "Coming soon", line: "The services that run behind AI products." },
      ],
    },
    steps: {
      label: "How it works",
      items: [
        { title: "Enquire", line: "Send a short note below." },
        { title: "Conversation", line: "We find the right program together." },
        { title: "Begin", line: "Join a small cohort and start building." },
      ],
    },
    placement: {
      label: "Careers",
      claim: "{placement}",
      note: "", // falls back to PLACEMENT_NOTE
    },
    apply: {
      label: "Apply / Enquire",
      title: "Begin a conversation.",
      body: "Tell us a little about yourself. Or write to",
      fields: { name: "Name", email: "Email", phone: "Phone", program: "Program", programPlaceholder: "Select a program" },
      submit: "Send enquiry",
      success: "Thank you, {first}. We will be in touch.",
      sending: "Sending…",
      failed: "That did not send. Please try again, or write to {email}.",
      errors: {
        name: "Please enter your name.",
        email: "Please enter a valid email.",
        phone: "Please enter a valid phone number.",
        program: "Please select a program.",
      },
    },
  },

  account: {
    label: "Account",
    // key is what gets saved with the application. Do not rename the keys
    // without also changing them in supabase/schema.sql.
    tracks: [
      {
        key: "training", go: "python-course.html", code: "TRN", label: "Training", title: "Apply for training", short: "Learn it properly",
        text: "Learn by building, with mentors from the {institute}.",
        who: "Students and early-career engineers",
        what: "Learn by building real software, guided by mentors who ship it",
        format: "Cohorts · Projects · Mentorship",
      },
      {
        key: "internship", go: "python-course.html", code: "INT", label: "Internship", title: "Apply for an internship", short: "Join the team for a season",
        text: "Spend a season inside the team, working on real releases.",
        who: "Students ready for a real team",
        what: "Work inside the team on releases that actually go out",
        format: "Season-long · On live products",
      },
      {
        key: "projects", go: "products.html", code: "PRD", label: "Work on a product", title: "Work on our products", short: "Build with us",
        text: "Join the people building Elements, Netherite and Phantom.",
        who: "Engineers, designers and researchers",
        what: "Build Elements, Netherite or Phantom alongside the people who started them",
        format: "Pick a product · Long-term",
      },
    ],
    noTrack: "Just an account for now",
    tabs: { signup: "Create account", signin: "Sign in" },
    fields: {
      track: "I am applying for",
      project: "Product",
      name: "Full name",
      phone: "Phone",
      email: "Email",
      password: "Password",
      newPassword: "New password",
    },
    show: "Show",
    hide: "Hide",
    submit: { signup: "Create account", signin: "Sign in", forgot: "Send reset link" },
    forgot: "Forgot password?",
    back: "Back to sign in",
    resetSubmit: "Save new password",
    setup: "Accounts are not switched on yet. Please check back soon, or write to {email}.",
    heads: {
      signup: { title: "Create your account.", lede: "One account for everything: apply now, then sign in any time to see your applications and courses." },
      signin: { title: "Welcome back.", lede: "Sign in to see your applications and your courses." },
      forgot: { title: "Reset your password.", lede: "Enter your email and we will send you a link to choose a new one." },
      confirm: { title: "Almost there.", lede: "" },
      reset: { title: "Choose a new password.", lede: "Pick something you do not use anywhere else." },
      dash: { title: "Hello, {first}.", lede: "Everything you have applied for and every course you have joined, in one place. Only you can see this page." },
      setup: { title: "Accounts are coming.", lede: "" },
      buy: { title: "Buy {product}.", lede: "Create an account or sign in first. Your purchase and its download stay in your account, so you can come back for it any time." },
    },
    confirm: {
      title: "Check your inbox.",
      text: "We sent a confirmation link to {address}. Open it to finish creating your account. Keep that email: it also lists the email and phone number you signed up with.",
      cta: "I have confirmed, sign me in",
    },
    dash: {
      applications: "Your applications",
      noApplications: "You have not applied for anything yet.",
      applyMore: "Apply for",
      applied: "Application sent. We will be in touch.",
      courses: "Your courses",
      noCourses: "Courses you join will appear here.",
      open: "Open course",
      details: "Your details",
      since: "Member since",
      signout: "Sign out",
    },
    // Buying products (UPI, approved by hand).
    shop: {
      title: "Your products",
      buy: "Buy · ₹{price}",
      pending: "Payment received. We are checking it, and access will be given soon.",
      approved: "Yours. Download it any time.",
      rejected: "We could not match this payment. Write to {email} with your UPI reference and we will sort it out.",
      download: "Download",
      toCourse: "Go to the course",
      checking: "Checking payment",
      downloading: "Preparing your download…",
      none: "Nothing bought yet.",
      // the payment window
      payTitle: "Buy {product}",
      payTotal: "Total",
      payOnce: "One-time payment. All sales are final: no refunds.",
      agree: "I understand that all sales are final and there are no refunds.",
      next: "Continue to payment",
      scan: "Scan with any UPI app",
      scanNote: "Pay exactly ₹{price}. The order code {ref} is already in the payment note.",
      openApp: "Open UPI app",
      upiTo: "Paying",
      utrLabel: "UPI reference (UTR)",
      utrHelp: "The 12-digit number on the payment receipt in your UPI app.",
      utrError: "Enter the 12-digit UPI reference from your payment receipt.",
      utrUsed: "That UPI reference has already been used. Check the number, or write to {email}.",
      submit: "I have paid",
      doneTitle: "Thank you.",
      done: "We have your payment details. Access will be given soon: as soon as we have checked the payment, {product} shows as active here in your account.",
      close: "Close",
      cancel: "Cancel",
      offSale: "This product is not on sale right now.",
    },
    // The Payments panel, shown only to admins (see supabase/schema.sql → admins).
    admin: {
      title: "Payments to check",
      none: "Nothing waiting. New payments appear here.",
      approve: "Approve",
      reject: "Reject",
      recent: "Recently checked",
      enquiries: "Enquiries",
      noEnquiries: "No enquiries yet.",
      check: "Check your bank app for ₹{amount} with reference {utr} before approving.",
    },
    statuses: { received: "Received", reviewing: "In review", accepted: "Accepted", declined: "Not this time" },
    messages: {
      resetSent: "If that email has an account, a reset link is on its way.",
      passwordSaved: "Password saved.",
    },
    errors: {
      name: "Please enter your name.",
      phone: "Please enter a valid phone number.",
      email: "Please enter a valid email.",
      password: "Use at least 8 characters.",
      passwordMissing: "Please enter your password.",
      signin: "That email and password do not match.",
      exists: "That email already has an account. Please sign in.",
      unconfirmed: "Please confirm your email first. Check your inbox for the link.",
      duplicate: "You have already applied for this.",
      generic: "Something went wrong. Please try again.",
    },
  },

  notfound: {
    label: "404",
    title: "This page does not exist.",
    cta: "Return home",
  },

  footer: {
    title: "Join *us.*",
    body: "Start with our Python internship training: ten weeks, a quiz after each one, and a certificate at the end.",
    button: "Start the training",
    about: "High tech, deep tech and real products, and the people who learn to build them.",
    company: "Company",
    institute: "Institute",
    instLinks: { about: "About the institute", programs: "Python training", apply: "Apply for training" },
    contact: "Contact",
    rights: "All rights reserved.",
  },
};

/* ==========================================================================
   Site behaviour — no need to edit below this line for content changes.
   ========================================================================== */
(function () {
  "use strict";

  const C = CONFIG;
  const doc = document;
  const root = doc.documentElement;
  const page = doc.body.dataset.page || "home";
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  root.classList.add("js");

  /* ---------- helpers ---------- */
  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), C);

  const tpl = (s, extra) =>
    String(s == null ? "" : s)
      .replace(/\{name\}/g, C.COMPANY_NAME)
      .replace(/\{institute\}/g, C.INSTITUTE_NAME)
      .replace(/\{tagline\}/g, C.TAGLINE)
      .replace(/\{placement\}/g, C.PLACEMENT_CLAIM)
      .replace(/\{email\}/g, C.EMAIL)
      .replace(/\{year\}/g, String(new Date().getFullYear()))
      .replace(/\{(\w+)\}/g, (m, k) => (extra && k in extra ? extra[k] : m));

  // Allows relative links, #anchors, http(s), mailto, tel and upi; blocks javascript:, data: and the like.
  const safeUrl = (u) => {
    const v = String(u == null ? "" : u).trim();
    if (!/^[a-z][a-z0-9+.-]*:/i.test(v)) return true;
    return /^(https?|mailto|tel|upi):/i.test(v);
  };

  function h(tag, attrs, children) {
    const el = doc.createElement(tag);
    if (attrs) {
      for (const k in attrs) {
        if (attrs[k] == null) continue;
        if (k === "class") el.className = attrs[k];
        else if (k === "text") el.textContent = attrs[k];
        // Event-handler attributes are never set from data, and links may only use safe schemes.
        else if (/^on/i.test(k)) continue;
        else if ((k === "href" || k === "src") && !safeUrl(attrs[k])) el.setAttribute(k, "#");
        else el.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach((c) => c && el.append(c));
    return el;
  }

  // "*word*" → red accent span. Text only, no HTML injection.
  function setRich(el, str) {
    el.textContent = "";
    String(str).split(/(\*[^*]+\*)/).forEach((part) => {
      if (/^\*[^*]+\*$/.test(part)) el.append(h("span", { class: "accent", text: part.slice(1, -1) }));
      else if (part) el.append(part);
    });
  }

  // Wraps "&" in a span so it can carry the accent.
  function setBrand(el, str) {
    el.textContent = "";
    String(str).split("&").forEach((part, i) => {
      if (i > 0) el.append(h("span", { class: "amp", text: "&" }));
      if (part) el.append(part);
    });
  }

  const SVG_NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attrs) {
    const el = doc.createElementNS(SVG_NS, tag);
    for (const k in attrs) el.setAttribute(k, attrs[k]);
    return el;
  }

  // Abstract product panels drawn with the logo's geometry (38° diagonals, pointed stem).
  const VISUALS = {
    chevron() {
      const svg = svgEl("svg", { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true", focusable: "false" });
      [[0, "v-faint"], [34, "v-hair"], [68, "v-hair"], [102, "v-red"]].forEach(([dy, cls]) => {
        svg.append(svgEl("path", { class: cls, d: `M90 ${40 + dy} 200 ${127 + dy} 310 ${40 + dy}` }));
      });
      return svg;
    },
    stem() {
      const svg = svgEl("svg", { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true", focusable: "false" });
      svg.append(
        svgEl("path", { class: "v-face", d: "M172 54 200 40V262L172 236Z" }),
        svgEl("path", { class: "v-hair", d: "M172 54 200 40 228 54V236L200 262 172 236Z" }),
        svgEl("path", { class: "v-faint", d: "M200 40V262" }),
        svgEl("path", { class: "v-red", d: "M172 236 200 262 228 236" })
      );
      return svg;
    },
    // the Netherite mascot logo, drawn from the product's character
    netherite() {
      const img = h("img", { class: "visual__logo", src: "assets/products/netherite-logo.svg", alt: "", width: 200, height: 170, loading: "lazy", decoding: "async" });
      return img;
    },
    phantom() {
      return h("img", { class: "visual__logo", src: "assets/products/phantom-logo.svg", alt: "", width: 214, height: 287, loading: "lazy", decoding: "async" });
    },
    // stacked infrastructure layers (Netherite)
    layers() {
      const svg = svgEl("svg", { viewBox: "0 0 400 300", preserveAspectRatio: "xMidYMid meet", "aria-hidden": "true", focusable: "false" });
      [[0, "v-hair"], [44, "v-hair"], [88, "v-red"]].forEach(([dy, cls], i) => {
        const y = 70 + dy;
        svg.append(
          svgEl("path", { class: "v-face", d: `M120 ${y} 200 ${y + 40} 200 ${y + 58} 120 ${y + 18}Z` }),
          svgEl("path", { class: cls, d: `M200 ${y - 40} 280 ${y} 200 ${y + 40} 120 ${y}Z M120 ${y}V${y + 18}L200 ${y + 58} 280 ${y + 18}V${y} M200 ${y + 40}V${y + 58}` }),
          svgEl("circle", { class: "v-dot", cx: 246 - i * 0, cy: y + 4, r: 2.6, style: `--i:${i}` })
        );
      });
      return svg;
    },
  };

  const arrow = () => {
    const ns = "http://www.w3.org/2000/svg";
    const svg = doc.createElementNS(ns, "svg");
    svg.setAttribute("class", "arrow");
    svg.setAttribute("viewBox", "0 0 32 10");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    const p = doc.createElementNS(ns, "path");
    p.setAttribute("d", "M0 5h31M26.5 1 31 5l-4.5 4");
    svg.append(p);
    return svg;
  };

  /* ---------- meta ---------- */
  function applyMeta() {
    const cp = page === "course" && doc.querySelector("[data-course-id]");
    const ci = cp && C.institute.courses.items.find((x) => x.id === cp.dataset.courseId);
    const m = (ci && ci.meta) || C.meta[page];
    if (!m) return;
    const title = tpl(m.title);
    const desc = tpl(m.description);
    doc.title = title;
    const set = (sel, val) => {
      const el = doc.querySelector(sel);
      if (el) el.setAttribute("content", val);
    };
    set('meta[name="description"]', desc);
    set('meta[property="og:title"]', title);
    set('meta[property="og:description"]', desc);
    set('meta[property="og:site_name"]', C.COMPANY_NAME);
    set('meta[name="twitter:title"]', title);
    set('meta[name="twitter:description"]', desc);
  }

  /* ---------- the logo in front of every "ORIX & Co." ----------
     Runs once after the page is built. Skips the header, the footer block and the
     landing title, which have the logo already. */
  function addMarks() {
    const name = C.COMPANY_NAME;
    const walk = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
    const found = [];
    while (walk.nextNode()) {
      const n = walk.currentNode;
      if (n.data.includes(name) && !n.parentElement.closest(".brand, .letter, .footer__mark, .hero__title, .orix, svg, script, style, noscript, option, title")) found.push(n);
    }
    found.forEach((n) => {
      const parts = n.data.split(name);
      const wrap = h("span", null, parts.flatMap((t, i) => {
        if (!i) return [t];
        const one = h("span", { class: "orix" });
        one.innerHTML = '<svg class="orix__mark" viewBox="0 0 370 530" aria-hidden="true" focusable="false"><path d="M0 4 43 110 184 221 327 110 369 4V144L184 287 0 144Z"/><path d="M0 170 163 293 133 330 52 267Z"/><path d="M369 166 315 266 234 333V485L184 528 134 485V331L184 307Z"/><path class="orix__shade" d="M134 331 184 307V528L134 485Z"/></svg>';
        one.append(name);
        return [one, t];
      }));
      n.replaceWith(wrap);
    });
  }

  /* ---------- simple bindings ---------- */
  function bindText() {
    doc.querySelectorAll("[data-c]").forEach((el) => {
      const val = get(el.dataset.c);
      if (val == null) return;
      if (el.hasAttribute("data-amp")) setBrand(el, tpl(val));
      else if (el.hasAttribute("data-rich")) setRich(el, tpl(val));
      else el.textContent = tpl(val);
    });
    doc.querySelectorAll("[data-brand]").forEach((el) => {
      if (el.dataset.brand === "accent") setBrand(el, C.COMPANY_NAME);
      else el.textContent = C.COMPANY_NAME;
    });
    doc.querySelectorAll("[data-brand-label]").forEach((el) => {
      el.setAttribute("aria-label", tpl(el.dataset.brandLabel));
    });
    doc.querySelectorAll("[data-alt]").forEach((el) => {
      el.setAttribute("alt", tpl(get(el.dataset.alt) || el.getAttribute("alt")));
    });
    doc.querySelectorAll("[data-aria]").forEach((el) => {
      el.setAttribute("aria-label", tpl(el.dataset.aria));
    });
    doc.querySelectorAll("[data-href]").forEach((el) => {
      const val = get(el.dataset.href);
      if (val) el.setAttribute("href", val);
    });
    doc.querySelectorAll("[data-mailto]").forEach((el) => el.setAttribute("href", "mailto:" + C.EMAIL));
    doc.querySelectorAll("[data-email]").forEach((el) => {
      el.setAttribute("href", "mailto:" + C.EMAIL);
      el.textContent = C.EMAIL;
    });
    doc.querySelectorAll("[data-year]").forEach((el) => {
      el.textContent = String(new Date().getFullYear());
    });
    doc.querySelectorAll("[data-placement-note]").forEach((el) => {
      el.textContent = tpl(C.institute.placement.note || C.PLACEMENT_NOTE);
    });
  }

  /* ---------- list renderers ---------- */
  /* Download cards: one rounded panel per platform with a small window mock. */
  function windowMock(os, name, file, cmds) {
    const bar = (title, controls) => h("div", { class: `win__bar win__bar--${os}` }, [...controls, h("span", { class: "win__title", text: title })]);
    // run-from-source products: a terminal showing the real commands
    if (cmds && cmds.length) {
      const prompt = os === "windows" ? "> " : "$ ";
      const head =
        os === "windows"
          ? h("div", { class: "win__bar win__bar--windows" }, [
              h("span", { class: "win__title", text: "Terminal" }),
              h("span", { class: "win__ctrls" }, [h("i", { class: "c-min" }), h("i", { class: "c-max" }), h("i", { class: "c-close" })]),
            ])
          : bar(os === "mac" ? "Terminal" : "bash", [h("span", { class: "win__dots" + (os === "linux" ? " win__dots--mono" : "") }, [h("i"), h("i"), h("i")])]);
      return h("div", { class: "win win--dark" }, [
        head,
        h("div", { class: "win__body win__body--term" }, [
          ...cmds.map((c) => h("span", { class: "term__line" }, [h("b", { text: prompt }), c])),
          h("span", { class: "term__line term__line--mute", text: `Starting ${name}…` }),
          h("span", { class: "term__line" }, [h("b", { text: prompt }), h("span", { class: "term__cursor" })]),
        ]),
      ]);
    }
    if (os === "windows") {
      return h("div", { class: "win win--light" }, [
        h("div", { class: "win__bar win__bar--windows" }, [
          h("span", { class: "win__title", text: `${name} Setup` }),
          h("span", { class: "win__ctrls" }, [h("i", { class: "c-min" }), h("i", { class: "c-max" }), h("i", { class: "c-close" })]),
        ]),
        h("div", { class: "win__body win__body--setup" }, [
          h("span", { class: "setup__name", text: name }),
          h("span", { class: "setup__status", text: "Installing…" }),
          h("span", { class: "setup__bar" }, [h("i")]),
          h("span", { class: "setup__file", text: file }),
        ]),
      ]);
    }
    if (os === "linux") {
      return h("div", { class: "win win--dark" }, [
        bar("bash", [h("span", { class: "win__dots win__dots--mono" }, [h("i"), h("i"), h("i")])]),
        h("div", { class: "win__body win__body--term" }, [
          h("span", { class: "term__line" }, [h("b", { text: "$ " }), `chmod +x ${file}`]),
          h("span", { class: "term__line" }, [h("b", { text: "$ " }), `./${file}`]),
          h("span", { class: "term__line term__line--mute", text: `Starting ${name}…` }),
          h("span", { class: "term__line" }, [h("b", { text: "$ " }), h("span", { class: "term__cursor" })]),
        ]),
      ]);
    }
    return h("div", { class: "win win--light" }, [
      bar(file, [h("span", { class: "win__dots" }, [h("i"), h("i"), h("i")])]),
      h("div", { class: "win__body win__body--dmg" }, [
        h("span", { class: "dmg__item" }, [h("span", { class: "dmg__app", text: name.charAt(0) }), h("span", { class: "dmg__label", text: name })]),
        h("span", { class: "dmg__arrow" }, [arrow()]),
        h("span", { class: "dmg__item" }, [h("span", { class: "dmg__folder" }), h("span", { class: "dmg__label", text: "Applications" })]),
      ]),
    ]);
  }

  function osCards(p) {
    const P = C.products;
    const name = tpl(p.name);
    return h("div", { class: "container" }, [
      h(
        "ul",
        { class: "os-grid", "aria-label": `${P.downloadLabel} ${name}` },
        (p.platforms || P.platforms).map((os, i) => {
          const file = tpl(os.file || "").replace(/\{product\}/g, name.replace(/\s+/g, ""));
          return h("li", { "data-reveal": "", style: `--d:${i * 120}ms` }, [
            h("a", { class: `os-card os-card--${os.id}`, href: (p.downloads && p.downloads[os.id]) || "#", ...ext((p.downloads || {})[os.id]), "aria-label": `${P.downloadLabel} ${name} for ${os.label}` }, [
              h("span", { class: "os-card__panel", "aria-hidden": "true" }, [windowMock(os.id, name, file, os.cmds)]),
              h("span", { class: "os-card__label", text: os.label }),
              h("span", { class: "os-card__note", text: tpl(os.note) }),
              h("span", { class: "cta os-card__cta" }, [h("span", { class: "cta__text", text: p.buy ? P.buyShort : P.downloadLabel }), arrow()]),
            ]),
          ]);
        })
      ),
    ]);
  }

  /* ---------- the mascot, built in script so it can appear anywhere ---------- */
  const MASCOT_SVG =
    '<svg viewBox="430 330 450 546" focusable="false"><g fill="#DC2528" fill-rule="evenodd"><path d="M447 365 513 430V451L614 515 715 451V430L782 365V473L614 573 447 473Z"/><path d="M447 503 614 601 782 503V665H752V705H692L686 714 614 767 542 714 536 705H478V665H447ZM518 620V665H553V620ZM677 620V665H712V620Z"/><path d="M527 733 614 795 703 733 690 780 698 833H678V870H646V833H585V870H553V833H532L540 780Z"/><path d="M527 733 492 810V870H532V833L540 780Z"/></g><path class="mascot-hi__arm" fill="#DC2528" d="M703 733 738 810V870H698V833L690 780Z"/><g class="mascot-hi__lids" fill="#DC2528"><rect x="518" y="620" width="35" height="45"/><rect x="677" y="620" width="35" height="45"/></g></svg>';
  function mascot(cls, bubble) {
    const el = doc.createElement("div");
    el.className = "mascot-hi" + (cls ? " " + cls : "");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = MASCOT_SVG; // static, trusted markup
    if (bubble) el.append(h("span", { class: "mascot-hi__bubble", text: bubble }));
    return el;
  }

  /* ---------- line icons, drawn on when they scroll into view ---------- */
  const ICONS = {
    chip: '<rect x="13" y="13" width="22" height="22" rx="2"/><rect x="19.5" y="19.5" width="9" height="9"/><path d="M19 6v7M24 6v7M29 6v7M19 35v7M24 35v7M29 35v7M6 19h7M6 24h7M6 29h7M35 19h7M35 24h7M35 29h7"/>',
    atom: '<circle cx="24" cy="24" r="2.6"/><ellipse cx="24" cy="24" rx="19" ry="7.5"/><ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(60 24 24)"/><ellipse cx="24" cy="24" rx="19" ry="7.5" transform="rotate(120 24 24)"/>',
    cube: '<path d="M24 5 41 14.5V33.5L24 43 7 33.5V14.5Z"/><path d="M7 14.5 24 24 41 14.5M24 24V43"/>',
    steps: '<path d="M5 41H15V32H24V23H33V14H43"/><path d="M37 8 43 14 37 20"/>',
    key: '<circle cx="15" cy="24" r="8"/><path d="M23 24H43M36 24V31M41 24V29"/>',
    lock: '<rect x="10" y="21" width="28" height="21" rx="2"/><path d="M16 21V15a8 8 0 0 1 16 0v6M24 29v6"/>',
    share: '<circle cx="36" cy="11" r="5"/><circle cx="12" cy="24" r="5"/><circle cx="36" cy="37" r="5"/><path d="M16.5 21.5 31.5 13.5M16.5 26.5 31.5 34.5"/>',
    shield: '<path d="M24 5 40 11V23C40 33 33 40 24 43 15 40 8 33 8 23V11Z"/><path d="M17 24 22 29 31 19"/>',
  };
  function icon(name, cls) {
    const svg = svgEl("svg", { viewBox: "0 0 48 48", class: "icon" + (cls ? " " + cls : ""), "aria-hidden": "true", focusable: "false" });
    svg.innerHTML = ICONS[name] || "";
    svg.querySelectorAll("*").forEach((n) => n.setAttribute("pathLength", "1"));
    return svg;
  }

  // external links open in a new tab
  const ext = (href) => (/^https?:/.test(href || "") ? { target: "_blank", rel: "noopener noreferrer" } : {});
  const slug = (p) => p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
  // Phone-only fold: on narrow screens `items` stay hidden until the button is pressed.
  // Desktop is unchanged (the button and the hiding only apply under 640px wide).
  // all: fold on every screen size, not only on phones.
  function foldButton(items, all) {
    const list = [...items].filter(Boolean);
    if (!list.length) return null;
    const F = C.FOLD || { more: "More details", less: "Show less" };
    list.forEach((i) => i.classList.add("fold-m", "is-folded-m"));
    if (all) list.forEach((i) => i.classList.add("fold-a"));
    const text = h("span", { class: "fold-btn__text", text: tpl(F.more) });
    const btn = h("button", { class: "fold-btn" + (all ? " fold-btn--all" : ""), type: "button", "aria-expanded": "false" }, [text, h("span", { class: "fold-btn__icon", "aria-hidden": "true" })]);
    btn.addEventListener("click", () => {
      const open = btn.getAttribute("aria-expanded") !== "true";
      list.forEach((i) => {
        i.classList.toggle("is-folded-m", !open);
        // Items hidden while the page loaded never got their scroll reveal: show them now.
        if (open) [i, ...i.querySelectorAll("[data-reveal]")].forEach((x) => x.hasAttribute("data-reveal") && x.classList.add("is-in"));
      });
      btn.setAttribute("aria-expanded", String(open));
      text.textContent = tpl(open ? F.less : F.more);
      if (!open) btn.scrollIntoView({ block: "nearest", behavior: reduceMotion.matches ? "auto" : "smooth" });
    });
    return btn;
  }

  const rich = (tag, attrs, str) => {
    const el = h(tag, attrs);
    setRich(el, tpl(str));
    return el;
  };
  const pad = (n, w = 2) => String(n).padStart(w, "0");

  function productVisual(p, cls) {
    const kind = p.visual || "chevron";
    // a real photo, if one is set; falls back to the drawn visual if the file is missing
    if (p.photo) {
      const box = h("div", { class: `visual visual--photo ${cls || ""}` });
      const img = h("img", { src: p.photo.src, alt: tpl(p.photo.alt || ""), loading: "lazy", decoding: "async" });
      img.addEventListener("error", () => {
        box.className = `visual visual--${kind} ${cls || ""}`;
        box.replaceChildren(...(VISUALS[kind] ? [VISUALS[kind]()] : []));
      });
      box.append(img);
      return box;
    }
    return h("div", { class: `visual visual--${kind} ${cls || ""}`, "aria-hidden": "true" }, VISUALS[kind] ? [VISUALS[kind]()] : []);
  }

  /* Products page: Elements gets a flagship section of its own. */
  function flagship(p, index) {
    const P = C.products;
    const id = slug(p);
    const name = tpl(p.name);
    const im = p.image;
    const shot = im
      ? h("img", {
          src: im.src,
          srcset: im.srcSmall ? `${im.srcSmall} 800w, ${im.src} ${im.width}w` : im.src,
          sizes: "(max-width: 860px) 92vw, 1100px",
          alt: tpl(im.alt || name),
          width: im.width,
          height: im.height,
          loading: "lazy",
          decoding: "async",
        })
      : productVisual(p);

    const head = h("div", { class: "flagship__head" }, [
      h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "" }, [
        h("span", { class: "label-num", "aria-hidden": "true", text: pad(index + 1) }),
        h("span", { text: P.flagshipLabel }),
        h("span", { class: "pill", text: tpl(p.status) }),
      ]),
      h("h2", { class: "flagship__name", id: `${id}-title`, "data-reveal": "", style: "--d:80ms", text: name }),
      rich("p", { class: "flagship__headline", "data-reveal": "", style: "--d:160ms" }, p.headline || p.description),
      h("p", { class: "lede", "data-reveal": "", style: "--d:220ms", text: tpl(p.description) }),
      h("div", { class: "flagship__ctas", "data-reveal": "", style: "--d:300ms" }, [
        h("a", { class: "button button--light", href: p.buy ? `account.html?buy=${p.buy.id}` : `#${id}-get` }, [
          h("span", { text: p.buy ? tpl(P.buyLabel, { price: p.buy.price }) : P.downloadLabel }),
          arrow(),
        ]),
        p.href ? h("a", { class: "cta", href: p.href, ...ext(p.href), "aria-label": `${P.sourceLabel} ${name}` }, [h("span", { class: "cta__text", text: P.sourceLabel }), arrow()]) : null,
      ]),
    ]);

    const stage = h("div", { class: "flagship__stage", "data-unfold": "" }, [
      h("div", { class: "flagship__glow", "aria-hidden": "true" }),
      h("figure", { class: "flagship__window" }, [
        h("div", { class: "flagship__bar", "aria-hidden": "true" }, [
          h("span", { class: "flagship__dots" }, [h("i"), h("i"), h("i")]),
          h("span", { class: "flagship__url", text: `${name.toLowerCase()} · vault` }),
          icon("lock", "flagship__lock"),
        ]),
        shot,
      ]),
      peeker("flagship__peeker"),
    ]);

    const facts = (p.facts || []).length
      ? h("div", { class: "flagship__block" }, [
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: P.factsLabel }),
          h(
            "ul",
            { class: "facts" },
            p.facts.map((f, i) =>
              h("li", { class: "fact", "data-reveal": "", style: `--d:${i * 110}ms` }, [
                icon(["key", "lock", "shield"][i % 3], "fact__icon"),
                h("h3", { class: "fact__title", text: tpl(f.title) }),
                h("p", { class: "fact__text", text: tpl(f.text) }),
              ])
            )
          ),
        ])
      : null;

    const how = (p.how || []).length
      ? h("div", { class: "flagship__block" }, [
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: P.howLabel }),
          h(
            "ol",
            { class: "how", "data-reveal": "" },
            p.how.map((st, i) =>
              h("li", { class: "how__step", style: `--d:${i * 160}ms` }, [
                h("span", { class: "how__num", text: pad(i + 1) }),
                h("h3", { class: "how__title", text: tpl(st.title) }),
                h("p", { class: "how__text", text: tpl(st.text) }),
              ])
            )
          ),
        ])
      : null;

    const works = (p.worksWith || []).length
      ? h("div", { class: "flagship__block flagship__works" }, [
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: tpl(p.worksLabel || P.worksLabel) }),
          h(
            "ul",
            { class: "works", "data-reveal": "" },
            p.worksWith.map((w) =>
              typeof w === "string"
                ? h("li", { class: "works__live" }, [h("span", { class: "dot", "aria-hidden": "true" }), h("span", { text: tpl(w) })])
                : h("li", { class: "works__soon" }, [h("span", { text: tpl(w.name) }), h("span", { class: "works__tag", text: P.soonLabel })])
            )
          ),
        ])
      : null;

    const get = p.downloads
      ? h("div", { class: "flagship__get", id: `${id}-get` }, [
          h("div", { class: "container flagship__get-head" }, [
            h("h3", { class: "display", "data-reveal": "", text: tpl(P.getLabel, { product: name }) }),
            h("p", { class: "lede", "data-reveal": "", style: "--d:100ms", text: tpl(p.getBody || P.getBody) }),
          ]),
          osCards(p),
        ])
      : null;

    // Phone: name, headline, buy button and screenshot; the details open with "More details".
    const more = foldButton([facts, how, works], true);
    if (get) {
      const osEl = get.lastElementChild;
      const getMore = foldButton([osEl]);
      if (getMore) get.firstElementChild.append(getMore);
    }
    return h("article", { class: "flagship", id, "aria-labelledby": `${id}-title` }, [
      h("div", { class: "flagship__dark" }, [h("div", { class: "container" }, [head, stage, more, facts, how, works])]),
      get,
    ]);
  }

  /* Products page: the other products as deep, tilting cards. */
  function moreProducts(items, offset) {
    const P = C.products;
    return h("section", { class: "more", "aria-labelledby": "more-title" }, [
      h("div", { class: "container" }, [
        h("div", { class: "more__head" }, [
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: tpl(P.moreLabel) }),
          rich("h2", { class: "display", id: "more-title", "data-reveal": "", style: "--d:100ms" }, P.moreTitle),
        ]),
        h(
          "div",
          { class: "more__grid" },
          items.map((p, j) => {
            const id = slug(p);
            const name = tpl(p.name);
            const dl = p.soon
              ? h("div", { class: "pcard__dl pcard__soon" }, [
                  h("span", { class: "eyebrow", text: P.soonTitle }),
                  h("p", { class: "pcard__needs", text: tpl(P.soonBody, { product: name }) }),
                  h("a", { class: "button pcard__notify", href: `mailto:${C.EMAIL}?subject=${encodeURIComponent(`Notify me: ${name}`)}` }, [h("span", { text: P.notifyLabel }), arrow()]),
                ])
              : (p.get || []).length
              ? h("div", { class: "pcard__dl" }, [
                  h("span", { class: "eyebrow", text: P.getShort }),
                  h(
                    "ul",
                    null,
                    p.get.map((g) =>
                      h("li", null, [
                        h("a", { class: "pcard__file", href: g.href, ...(g.download ? { download: "" } : ext(g.href)) }, [
                          h("span", { class: "pcard__file-name", text: tpl(g.label) }),
                          g.note ? h("span", { class: "pcard__file-note", text: tpl(g.note) }) : null,
                          h("span", { class: "pcard__file-icon", "aria-hidden": "true", text: g.download ? "↓" : "↗" }),
                        ]),
                      ])
                    )
                  ),
                  p.needs ? h("p", { class: "pcard__needs", text: tpl(p.needs) }) : null,
                ])
              : null;
            return h("article", { class: "pcard", id, "aria-labelledby": `${id}-title`, "data-reveal": "", style: `--d:${j * 140}ms` }, [
              peeker(j % 2 ? "peeker--right" : ""),
              h("div", { class: "pcard__inner", "data-tilt": "" }, [
                h("div", { class: "pcard__visual" }, [productVisual(p), h("span", { class: "pcard__ghost", "aria-hidden": "true", text: name })]),
                h("div", { class: "pcard__body" }, [
                  h("div", { class: "pcard__top" }, [h("span", { class: "pcard__num", text: pad(offset + j + 1) }), h("span", { class: "pill", text: tpl(p.status) })]),
                  h("h3", { class: "pcard__name", id: `${id}-title`, text: name }),
                  h("p", { class: "pcard__desc", text: tpl(p.description) }),
                  h("ul", { class: "tags" }, (p.tags || []).map((t) => h("li", { text: tpl(t) }))),
                  dl,
                  p.href ? h("a", { class: "cta", href: p.href, ...ext(p.href), "aria-label": `${P.sourceLabel} ${name}` }, [h("span", { class: "cta__text", text: P.sourceLabel }), arrow()]) : null,
                ]),
              ]),
            ]);
          })
        ),
      ]),
    ]);
  }

  const renderers = {
    pillars(el) {
      el.replaceChildren(
        ...C.home.about.pillars.map((p, i) =>
          h("li", { class: "pillar", "data-reveal": "", style: `--d:${i * 110}ms` }, [
            h("div", { class: "pillar__top" }, [
              h("span", { class: "pillar__num", "aria-hidden": "true", text: String(i + 1).padStart(2, "0") }),
              p.icon ? icon(p.icon, "pillar__icon") : null,
            ]),
            h("h3", { class: "pillar__title", text: tpl(p.title) }),
            h("p", { class: "pillar__text", text: tpl(p.text) }),
          ])
        )
      );
    },

    stats(el) {
      el.replaceChildren(
        ...C.home.about.stats.map((s, i) =>
          h("li", { class: "stat", "data-reveal": "", style: `--d:${i * 120}ms` }, [
            h("span", { class: "stat__value", text: tpl(s.value) }),
            h("span", { class: "stat__label eyebrow", text: tpl(s.label) }),
          ])
        )
      );
    },

    products(el) {
      const items = C.products.items;
      const flag = items.find((p) => p.flagship) || items[0];
      const rest = items.filter((p) => p !== flag);
      const band = h("div", { class: "ticker", "aria-hidden": "true" });
      renderers.ticker(band);
      el.replaceChildren(flagship(flag, items.indexOf(flag)), band, ...(rest.length ? [moreProducts(rest, 1)] : []));
      el.querySelectorAll(".flagship__dark").forEach((n) => n.setAttribute("data-wm", "grid"));
      el.querySelectorAll(".more").forEach((n) => n.setAttribute("data-wm", "mark"));
    },

    // Institute: featured courses with a click-to-play video (YouTube loads only when asked).
    // Institute: one short card per course. Buy now opens the course's own page.
    courses(el) {
      const items = C.institute.courses.items;
      const soon = items.filter((c) => c.soon);
      el.replaceChildren(
        ...items.filter((c) => !c.soon).flatMap((c) => [courseArticle(c, "card"), c.receive ? receiveBand(c) : null].filter(Boolean)),
        ...(soon.length ? [h("div", { class: "soons" }, soon.map(soonCard))] : [])
      );
    },

    // python-course.html and friends: one course, full page, shareable link.
    "course-page"(el) {
      const items = C.institute.courses.items;
      const c = items.find((x) => x.id === el.dataset.courseId) || items[0];
      el.replaceChildren(courseArticle(c, "page"));
    },

    "free-courses"(el) {
      const F = C.freeCourses;
      if (F.soon) return void el.closest("section").remove();
      doc.querySelector("[data-free-soon]").remove();
      el.closest("section").hidden = false;
      const hash = /^#([a-z0-9-]+)-w(\d+)$/i.exec(location.hash);
      el.replaceChildren(
        ...C.institute.courses.items.filter((c) => c.video).map((c) => {
          let current = hash && hash[1] === c.id ? Math.min(Number(hash[2]), c.weeks.length - 1) : 0;
          const playText = h("span", { class: "course__play-text", text: tpl(F.play, { week: pad(current) }) });
          const playBtn = h("button", { class: "course__play", type: "button" }, [h("span", { class: "course__play-dot", "aria-hidden": "true" }), playText]);
          const player = h("div", { class: "course__player" }, [coursePoster({ ...c, title: c.freeTitle || c.title, num: c.freeNum || c.num }), playBtn, h("span", { class: "course__badge", text: "≈ 16h" })]);
          const now = h("p", { class: "course__now eyebrow", "aria-live": "polite" });
          const chapters = [];
          const select = (w, autoplay) => {
            current = w;
            chapters.forEach((b, i) => b.setAttribute("aria-current", i === w ? "true" : "false"));
            if (!autoplay) {
              playText.textContent = tpl(F.play, { week: pad(w) });
              return;
            }
            const wk = c.weeks[w];
            const q = new URLSearchParams({ autoplay: "1", rel: "0", modestbranding: "1", start: String(wk.start) });
            if (wk.end) q.set("end", String(wk.end));
            player.replaceChildren(
              h("iframe", {
                class: "course__frame",
                src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(c.video.id)}?${q}`,
                title: `${tpl(c.freeTitle || c.title)}: week ${pad(w)}, ${tpl(wk.title)}`,
                allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
                allowfullscreen: "",
                referrerpolicy: "strict-origin-when-cross-origin",
              })
            );
            player.classList.add("is-playing");
            now.textContent = tpl(F.playing, { week: pad(w), title: tpl(wk.title) });
            history.replaceState(null, "", `#${c.id}-w${w}`);
          };
          playBtn.addEventListener("click", () => select(current, true));
          const list = h(
            "ol",
            { class: "chapters" },
            c.weeks.map((wk, i) => {
              const b = h("button", { class: "chapter", type: "button", "aria-current": String(i === current) }, [
                h("span", { class: "chapter__num", text: `Week ${pad(i)}` }),
                h("span", { class: "chapter__title", text: tpl(wk.title) }),
                h("span", { class: "chapter__len", text: fmtLen(wk) }),
              ]);
              b.addEventListener("click", () => {
                select(i, true);
                player.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "center" });
              });
              chapters.push(b);
              return h("li", null, [b]);
            })
          );
          const art = h("article", { class: "fcourse", id: c.id, "aria-labelledby": `${c.id}-free-title` }, [
            h("div", { class: "fcourse__media" }, [player, now, peeker()]),
            h("div", { class: "fcourse__body" }, [
              h("h2", { class: "fcourse__title", id: `${c.id}-free-title`, text: tpl(c.freeTitle || c.title) }),
              h("p", { class: "fcourse__by", text: tpl(F.by) }),
              c.source
                ? h("a", { class: "course__source", href: c.source.href, ...ext(c.source.href) }, [
                    h("span", { class: "eyebrow", text: tpl(c.source.label) }),
                    h("img", { src: c.source.logo, alt: c.source.name, width: c.source.width, height: c.source.height, loading: "lazy", decoding: "async" }),
                  ])
                : null,
              h("p", { class: "eyebrow eyebrow--rule fcourse__weeks", text: tpl(F.weeks) }),
              list,
              h("div", { class: "fcourse__more" }, [
                h("p", { text: tpl(F.more) }),
                h("a", { class: "cta", href: c.page || `institute.html#course-${c.id}` }, [h("span", { class: "cta__text", text: tpl(F.moreCta) }), arrow()]),
              ]),
            ]),
            h("p", { class: "course__credit", text: tpl(c.credit) }),
          ]);
          // Phone: three weeks and the credit line show; the rest opens with "View details".
          const fb = foldButton([...list.children].slice(3).concat(art.querySelector(".course__credit")));
          if (fb) list.after(fb);
          if (hash && hash[1] === c.id) requestAnimationFrame(() => art.scrollIntoView({ block: "start" }));
          return art;
        }),
        ...(F.ai ? [aiSection(F.ai)] : [])
      );
    },
    // Two crossing bands of words, with a mascot running along the red one.
    ticker(el) {
      const words = (C.ticker || []).map((w) => tpl(w));
      const strip = (cls, list) => {
        const run = () => h("span", { class: "ticker__run" }, list.flatMap((w) => [h("span", { class: "ticker__word", text: w }), h("span", { class: "ticker__star", text: "✦" })]));
        return h("div", { class: `ticker__band ${cls}` }, [h("div", { class: "ticker__track" }, [run(), run()])]);
      };
      el.replaceChildren(strip("ticker__band--ink", words.slice().reverse()), strip("ticker__band--red", words), mascot("mascot-hi--runner"));
    },

    "product-jump"(el) {
      el.replaceChildren(
        ...C.products.items.map((p, i) =>
          h("li", null, [
            h("a", { class: "jump__link", href: `#${slug(p)}` }, [
              h("span", { class: "jump__num", text: pad(i + 1) }),
              h("span", { class: "jump__name", text: tpl(p.name) }),
              p.flagship ? h("span", { class: "pill", text: C.products.flagshipLabel }) : null,
              h("span", { class: "jump__arrow", "aria-hidden": "true", text: "→" }),
            ]),
          ])
        )
      );
    },

    "hero-products"(el) {
      el.replaceChildren(
        ...C.products.items.map((p) => {
          const id = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return h("li", null, [h("a", { class: "link", href: `products.html#${id}`, text: tpl(p.name) })]);
        })
      );
    },

    showcase(el) {
      const S = C.home.showcase;
      el.replaceChildren(
        ...C.products.items.map((p, i) => {
          const id = p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          const name = tpl(p.name);
          const status = p.buy ? `₹${p.buy.price}` : tpl(p.status);
          return h("li", { "data-reveal": "", style: `--d:${i * 90}ms` }, [
            h("a", { class: "product-row", href: `${S.href}#${id}`, "aria-label": `${name}, ${status}` }, [
              h("span", { class: `product-row__name fx-${p.fx || "none"}`, "data-fx": p.fx || "", "data-word": name, text: name }),
              h("span", { class: "product-row__status eyebrow" + (p.buy ? " is-live" : ""), text: status }),
              arrow(),
            ]),
          ]);
        })
      );
    },

    "home-programs"(el) {
      el.replaceChildren(
        ...C.institute.programs.items.map((p) =>
          h("li", null, [h("span", { class: "inst-feature__program", text: tpl(p.name) }), h("span", { class: "eyebrow", text: tpl(p.duration) })])
        )
      );
    },

    programs(el) {
      el.replaceChildren(
        ...C.institute.programs.items.map((p, i) =>
          h("li", { class: "program", "data-reveal": "", style: `--d:${i * 90}ms` }, [
            h("span", { class: "program__index eyebrow", text: String(i + 1).padStart(2, "0") }),
            h("h3", { class: "program__name", text: tpl(p.name) }),
            h("span", { class: "program__duration eyebrow", text: tpl(p.duration) }),
            h("p", { class: "program__line", text: tpl(p.line) }),
          ])
        )
      );
    },

    steps(el) {
      el.replaceChildren(
        ...C.institute.steps.items.map((s, i) =>
          h("li", { class: "step", "data-reveal": "", style: `--d:${i * 140}ms` }, [
            h("span", { class: "step__num", text: String(i + 1).padStart(2, "0") }),
            h("h3", { class: "step__title", text: tpl(s.title) }),
            h("p", { class: "step__line", text: tpl(s.line) }),
          ])
        )
      );
    },

    join(el) {
      const J = C.home.join;
      const P = J.pass;
      const tabs = h("div", { class: "passes__tabs", role: "tablist", "aria-label": tpl(J.label) });
      const stage = h("div", { class: "passes__stage" });
      const field = (k, v, cls) =>
        h("div", { class: "pass__field" + (cls ? " " + cls : "") }, [h("span", { class: "pass__k", text: tpl(k) }), h("span", { class: "pass__v", text: tpl(v) })]);
      C.account.tracks.forEach((t, i) => {
        const id = `pass-${t.key}`;
        const no = pad(i + 1, 3);
        tabs.append(
          h("button", { class: "passes__tab", type: "button", role: "tab", id: `${id}-tab`, "aria-controls": id, "aria-selected": String(i === 0), tabindex: i === 0 ? "0" : "-1" }, [
            h("span", { class: "passes__tab-num", text: pad(i + 1) }),
            h("span", { class: "passes__tab-title", text: tpl(t.label) }),
            h("span", { class: "passes__tab-short", text: tpl(t.short) }),
          ])
        );
        const pass = h("article", { class: "pass", id, role: "tabpanel", "aria-labelledby": `${id}-tab`, tabindex: "0" }, [
          h("div", { class: "pass__main" }, [
            h("div", { class: "pass__head" }, [
              h("span", { class: "pass__brand", text: tpl(P.brand) }),
              h("span", { class: "pass__admit", text: tpl(P.admit) }),
              h("span", { class: "pass__no", text: `${tpl(P.no)} ${no}` }),
            ]),
            h("div", { class: "pass__trip" }, [
              h("div", { class: "pass__end" }, [h("span", { class: "pass__code", text: tpl(P.from) }), h("span", { class: "pass__k", text: tpl(P.fromLabel) })]),
              h("div", { class: "pass__path", "aria-hidden": "true" }, [h("span", { class: "pass__line" }), mascot("mascot-hi--walk")]),
              h("div", { class: "pass__end pass__end--to" }, [h("span", { class: "pass__code", text: t.code }), h("span", { class: "pass__k", text: tpl(t.label) })]),
            ]),
            h("h3", { class: "pass__title", text: tpl(t.title) }),
            h("div", { class: "pass__fields" }, [field(P.who, t.who), field(P.what, t.what, "pass__field--wide"), field(P.format, t.format)]),
            h("div", { class: "pass__routebox" }, [
              h("span", { class: "pass__k", text: tpl(P.route) }),
              h("ol", { class: "pass__route" }, P.steps.map((st) => h("li", null, [h("span", { class: "pass__dot", "aria-hidden": "true" }), h("span", { text: tpl(st) })]))),
            ]),
          ]),
          h("div", { class: "pass__stub" }, [
            mascot("mascot-hi--stub", "see you"),
            h("div", { class: "pass__stubfields" }, [field(P.gate, P.gateValue), field(P.no, no), field(P.who, t.label)]),
            h("span", { class: "pass__barcode", "aria-hidden": "true" }),
            h("a", { class: "button pass__apply", href: t.go || `account.html?apply=${t.key}` }, [h("span", { text: tpl(P.apply) }), arrow()]),
          ]),
        ]);
        const passMore = foldButton([pass.querySelector(".pass__fields"), pass.querySelector(".pass__routebox")]);
        if (passMore) pass.querySelector(".pass__title").after(passMore);
        if (i) pass.hidden = true;
        stage.append(pass);
      });
      el.replaceChildren(tabs, stage);
    },

    "track-options"(el) {
      el.replaceChildren(
        ...C.account.tracks.map((t) => h("option", { value: t.key, text: tpl(t.label) })),
        h("option", { value: "", text: C.account.noTrack })
      );
    },

    "project-options"(el) {
      el.replaceChildren(...C.products.items.map((p) => h("option", { value: p.name, text: p.name })));
    },

    "program-options"(el) {
      const f = C.institute.apply.fields;
      el.replaceChildren(
        h("option", { value: "", text: f.programPlaceholder }),
        ...C.institute.programs.items.map((p) => h("option", { value: p.name, text: tpl(p.name) }))
      );
    },
  };

  function renderLists() {
    doc.querySelectorAll("[data-render]").forEach((el) => {
      const fn = renderers[el.dataset.render];
      if (fn) fn(el);
    });
  }

  /* ---------- light / dark switch in the header corner ----------
     theme.js sets the saved choice before the page paints; this adds the switch and remembers changes. */
  function initTheme() {
    const root = doc.documentElement;
    const menu = doc.querySelector("[data-menu-toggle]");
    if (!menu) return;
    const btn = h("button", { class: "theme", type: "button", role: "switch", "aria-label": C.nav.darkMode, title: C.nav.darkMode },
      [h("span", { class: "theme__track", "aria-hidden": "true" }, [h("span", { class: "theme__disc" })])]);
    const meta = doc.querySelector('meta[name="theme-color"]');
    const show = (dark) => {
      if (dark) root.dataset.theme = "dark";
      else delete root.dataset.theme;
      btn.setAttribute("aria-checked", String(dark));
      if (meta) meta.content = dark ? "#141311" : "#FAF8F5";
      doc.dispatchEvent(new Event("orix:theme"));
    };
    const save = (dark) => {
      try {
        localStorage.setItem("orix-theme", dark ? "dark" : "light");
      } catch (e) { /* private mode: the choice lasts for this page only */ }
    };
    show(root.dataset.theme === "dark");
    btn.addEventListener("click", () => {
      const dark = root.dataset.theme !== "dark";
      save(dark);
      if (doc.startViewTransition && !reduceMotion.matches) doc.startViewTransition(() => show(dark));
      else show(dark);
    });
    window.addEventListener("storage", (e) => {
      if (e.key === "orix-theme") show(e.newValue === "dark");
    });
    menu.before(btn);
  }

  /* ---------- header ---------- */
  function initHeader() {
    const header = doc.querySelector("[data-header]");
    if (!header) return;
    let ticking = false;
    const update = () => {
      header.classList.toggle("is-scrolled", window.scrollY > 24);
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    update();
  }

  /* ---------- mobile menu ---------- */
  function initMenu() {
    const toggle = doc.querySelector("[data-menu-toggle]");
    const menu = doc.getElementById("mobile-menu");
    if (!toggle || !menu) return;
    const main = doc.getElementById("main");
    const footer = doc.querySelector(".site-footer");

    const setOpen = (open) => {
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      menu.classList.toggle("is-open", open);
      menu.toggleAttribute("inert", !open);
      menu.setAttribute("aria-hidden", String(!open));
      doc.body.classList.toggle("menu-open", open);
      [main, footer].forEach((el) => el && el.toggleAttribute("inert", open));
      if (open) {
        const first = menu.querySelector("a");
        if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
      }
    };

    setOpen(false);
    toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
    menu.addEventListener("click", (e) => {
      if (e.target.closest("a")) setOpen(false);
    });
    doc.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && menu.classList.contains("is-open")) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => {
      if (e.matches) setOpen(false);
    });
  }

  /* ---------- reveal on scroll ---------- */
  function initReveal() {
    const items = doc.querySelectorAll("[data-reveal]");
    if (reduceMotion.matches || !("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 }
    );
    items.forEach((el) => io.observe(el));
  }

  /* ---------- hero light parallax ---------- */
  function initParallax() {
    const els = doc.querySelectorAll("[data-parallax]");
    if (!els.length || reduceMotion.matches) return;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      if (y < window.innerHeight * 1.5) {
        els.forEach((el) => {
          const speed = parseFloat(el.dataset.parallax) || 0.15;
          el.style.transform = `translate3d(0, ${(y * speed).toFixed(1)}px, 0)`;
        });
      }
      ticking = false;
    };
    window.addEventListener(
      "scroll",
      () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
  }

  /* ---------- partners marquee (one or more rows) ---------- */
  function initMarquee() {
    doc.querySelectorAll("[data-marquees]").forEach((host) => {
      const path = host.getAttribute("data-marquees") || "home.partners";
      const P = path.split(".").reduce((o, k) => (o ? o[k] : undefined), C);
      if (P && Array.isArray(P.items)) buildMarquee(host, P);
    });
  }
  function buildMarquee(host, P) {
    const all = P.items.map((it) => (typeof it === "string" ? { name: tpl(it) } : { ...it, name: tpl(it.name) }));
    if (!all.length) {
      host.closest("section").hidden = true;
      return;
    }
    const layers = Math.max(1, Math.min(P.layers || 1, all.length));
    const rows = Array.from({ length: layers }, () => []);
    all.forEach((it, i) => rows[i % layers].push(it));

    const makeGroup = (items, repeat, hidden) => {
      const ul = h("ul", { class: "marquee__group" });
      if (hidden) ul.setAttribute("aria-hidden", "true");
      for (let r = 0; r < repeat; r++) {
        items.forEach((it) => {
          const quiet = hidden || r > 0;
          const nameEl = () => h("span", { class: "marquee__name" }, [it.name, it.note ? h("span", { class: "marquee__note", text: it.note }) : null]);
          let content = nameEl();
          if (it.logo && !it.logoMissing) {
            const img = h("img", { class: "marquee__logo", src: it.logo, alt: quiet ? "" : it.name, width: it.width || 300, height: it.height || 100, decoding: "async", style: it.size ? `--logo-size:${Number(it.size)}` : null });
            // No logo file yet: show the name instead, everywhere it appears.
            img.addEventListener("error", () => {
              it.logoMissing = true;
              const li = img.closest(".marquee__item");
              if (li) li.classList.remove("marquee__item--logo");
              img.replaceWith(nameEl());
            }, { once: true });
            content = it.note ? h("span", { class: "marquee__logo-wrap" }, [img, h("span", { class: "marquee__caption", text: it.note })]) : img;
          }
          if (it.href) {
            content = h("a", { class: "marquee__link", href: it.href, ...ext(it.href), "aria-label": `${it.name}${it.note ? `: ${it.note}` : ""}` }, [content]);
            if (quiet) content.setAttribute("tabindex", "-1");
          }
          const li = h("li", { class: "marquee__item" + (it.logo && !it.logoMissing ? " marquee__item--logo" : "") }, [content]);
          // Only the first copy is exposed to assistive tech.
          if (r > 0 && !hidden) li.setAttribute("aria-hidden", "true");
          ul.append(li);
        });
      }
      return ul;
    };

    if (P.note) {
      const note = h("p", { class: "band__note", text: tpl(P.note) });
      host.after(note);
      const nf = foldButton([note]);
      if (nf) note.before(nf);
    }
    const marquees = rows.map((items, i) => {
      const track = h("div", { class: "marquee__track" });
      const m = h("div", { class: "marquee" + (i % 2 ? " marquee--reverse" : "") }, [track]);
      host.append(m);
      return { m, track, items, speed: (P.speed || 36) * (i % 2 ? 0.85 : 1) };
    });

    const buildOne = ({ m, track, items, speed }) => {
      track.replaceChildren(makeGroup(items, 1, false));
      if (reduceMotion.matches) {
        m.classList.add("is-static");
        m.classList.remove("is-running");
        return;
      }
      m.classList.remove("is-static");
      const single = track.firstChild.getBoundingClientRect().width || 1;
      const repeat = Math.max(1, Math.ceil((m.clientWidth * 1.1) / single));
      const group = makeGroup(items, repeat, false);
      track.replaceChildren(group, makeGroup(items, repeat, true));
      const width = group.getBoundingClientRect().width;
      track.style.setProperty("--marquee-duration", `${(width / speed).toFixed(1)}s`);
      m.classList.add("is-running");
    };
    const build = () => marquees.forEach(buildOne);

    // Check logo files first, so a missing one is shown as its name before widths are measured.
    const logos = all.filter((it) => it.logo).map((it) => new Promise((res) => {
      const im = new Image();
      im.onload = res;
      im.onerror = () => { it.logoMissing = true; res(); };
      im.src = it.logo;
    }));
    const ready = Promise.all([doc.fonts && doc.fonts.ready ? doc.fonts.ready : null, ...logos]);
    ready.then(build);
    let lastW = window.innerWidth;
    let t;
    window.addEventListener("resize", () => {
      if (window.innerWidth === lastW) return;
      lastW = window.innerWidth;
      clearTimeout(t);
      t = setTimeout(build, 200);
    });
    reduceMotion.addEventListener("change", build);
  }

  /* ---------- home: product showcase — the mascot becomes the cursor ---------- */
  function initShowcase() {
    const section = doc.querySelector(".showcase");
    const mascot = doc.querySelector("[data-mascot]");
    if (!section || !mascot) return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let x = -200, y = -200, tx = -200, ty = -200, rot = 0, scale = 1, ts = 1, inside = false, raf = 0;

    const loop = () => {
      const still = reduceMotion.matches;
      const dx = tx - x;
      x += dx * (still ? 1 : 0.45);
      y += (ty - y) * (still ? 1 : 0.45);
      scale += (ts - scale) * (still ? 1 : 0.16);
      rot += ((still ? 0 : Math.max(-8, Math.min(8, dx * 0.6))) - rot) * 0.15;
      mascot.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      const busy = inside || Math.abs(dx) > 0.3 || Math.abs(ts - scale) > 0.002 || Math.abs(rot) > 0.05;
      raf = busy ? requestAnimationFrame(loop) : 0;
    };
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(loop);
    };

    section.addEventListener("pointerenter", (e) => {
      if (!finePointer.matches || e.pointerType !== "mouse") return;
      inside = true;
      x = tx = e.clientX;
      y = ty = e.clientY;
      section.classList.add("has-mascot");
      mascot.classList.add("is-on");
      kick();
    });
    section.addEventListener("pointermove", (e) => {
      if (!inside) return;
      tx = e.clientX;
      ty = e.clientY;
      kick();
    });
    section.addEventListener("pointerleave", () => {
      inside = false;
      section.classList.remove("has-mascot");
      mascot.classList.remove("is-on", "is-hot");
      ts = 1;
    });
    window.addEventListener(
      "scroll",
      () => {
        if (!inside) return;
        const el = doc.elementFromPoint(tx, ty);
        if (!el || !section.contains(el)) section.dispatchEvent(new PointerEvent("pointerleave"));
      },
      { passive: true }
    );
    section.querySelectorAll(".product-row").forEach((panel) => {
      panel.addEventListener("pointerenter", () => {
        ts = 1.15;
        mascot.classList.add("is-hot");
        kick();
      });
      panel.addEventListener("pointerleave", () => {
        ts = 1;
        mascot.classList.remove("is-hot");
        kick();
      });
    });
  }

  /* ---------- home: each product name makes one small move, when first seen and when pointed at ---------- */
  function initProductNames() {
    if (reduceMotion.matches) return;
    const GLYPHS = "abcdeghknpsuvxyz2345679";
    const NARROW = "fijlrt1"; // stand in for narrow letters, so they never touch
    // Elements: the letters scramble and settle back, left to right. Each keeps its own width, so nothing shifts.
    const cipher = (el) => {
      const word = el.dataset.word;
      if (!el.firstElementChild) {
        el.replaceChildren(...[...word].map((ch) => h("span", { text: ch })));
      }
      const letters = [...el.children];
      const widths = letters.map((l) => l.getBoundingClientRect().width);
      letters.forEach((l, i) => (l.style.width = `${widths[i]}px`));
      const size = parseFloat(getComputedStyle(el).fontSize);
      const t0 = performance.now();
      let last = 0;
      const frame = (now) => {
        const t = now - t0;
        if (now - last > 55) {
          last = now;
          letters.forEach((l, i) => {
            const on = t > i * 45 && t < 420 + i * 75;
            const set = widths[i] < size * 0.4 ? NARROW : GLYPHS;
            l.textContent = on ? set[Math.floor(Math.random() * set.length)] : word[i];
            l.classList.toggle("is-cipher", on);
          });
        }
        if (t < 480 + letters.length * 75) return requestAnimationFrame(frame);
        letters.forEach((l, i) => {
          l.textContent = word[i];
          l.className = "";
          l.style.width = "";
        });
        el.classList.remove("is-playing");
      };
      requestAnimationFrame(frame);
    };
    doc.querySelectorAll(".product-row").forEach((row, i) => {
      const el = row.querySelector("[data-fx]");
      const play = () => {
        if (!el.dataset.fx || el.classList.contains("is-playing")) return;
        el.classList.add("is-playing");
        if (el.dataset.fx === "cipher") cipher(el);
      };
      el.addEventListener("animationend", () => el.classList.remove("is-playing"));
      row.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && play());
      row.addEventListener("focus", () => row.matches(":focus-visible") && play());
      const io = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setTimeout(play, 500 + i * 260);
      }, { threshold: 0.9 });
      io.observe(row);
    });
  }

  /* ---------- hero: title letters rise in ---------- */
  function initHero() {
    const title = doc.querySelector("[data-split]");
    if (title && !reduceMotion.matches) {
      let i = 0;
      const wrap = (node) => {
        [...node.childNodes].forEach((n) => {
          if (n.nodeType === 3) {
            const frag = doc.createDocumentFragment();
            [...n.textContent].forEach((ch) => {
              if (ch === " ") frag.append(" ");
              else frag.append(h("span", { class: "char", style: `--i:${i++}`, text: ch }));
            });
            n.replaceWith(frag);
          } else if (n.nodeType === 1) {
            n.classList.add("char");
            n.style.setProperty("--i", i++);
          }
        });
      };
      title.setAttribute("aria-label", title.textContent);
      wrap(title);
      [...title.children].forEach((c) => c.setAttribute("aria-hidden", "true"));
      title.classList.add("is-split");
    }

    initFlow();
  }

  /* ---------- hero: flowing background ----------
     Soft organic shapes and thin contour lines that drift and change shape all the time,
     drawn on a canvas behind the title. Each shape is a closed smooth curve whose radius is
     modulated by a few slow sine waves, so it never repeats exactly and never jumps.
     It moves slowly, so 30 frames a second is plenty and keeps the page light. */
  function initFlow() {
    const hero = doc.querySelector("[data-spot]");
    if (!hero) return;
    const SHAPES = [
      { x: 0.1, y: 0.3, r: 0.2, fill: true, seed: 1.3 },
      { x: 0.84, y: 0.66, r: 0.25, fill: true, seed: 4.1 },
      { x: 0.6, y: 0.1, r: 0.11, fill: true, seed: 7.7 },
      { x: 0.3, y: 0.86, r: 0.13, fill: true, seed: 2.2 },
      { x: 0.26, y: 0.62, r: 0.33, seed: 5.6 },
      { x: 0.74, y: 0.3, r: 0.36, seed: 9.4 },
      { x: 0.5, y: 0.52, r: 0.52, seed: 3.8 },
    ];
    const WAVES = [
      { k: 2, a: 0.2, w: 0.21 },
      { k: 3, a: 0.13, w: -0.17 },
      { k: 4, a: 0.07, w: 0.29 },
      { k: 5, a: 0.04, w: -0.36 },
    ];
    const outline = (ctx, cx, cy, r, t, seed) => {
      const n = 40, p = [];
      for (let i = 0; i < n; i++) {
        const th = (i / n) * Math.PI * 2;
        let f = 1;
        WAVES.forEach((v) => (f += v.a * Math.sin(v.k * th + t * v.w + seed * v.k)));
        p.push([cx + Math.cos(th) * r * f, cy + Math.sin(th) * r * f]);
      }
      ctx.beginPath();
      ctx.moveTo(p[0][0], p[0][1]);
      for (let i = 0; i < n; i++) {
        const p0 = p[(i - 1 + n) % n], p1 = p[i], p2 = p[(i + 1) % n], p3 = p[(i + 2) % n];
        ctx.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6, p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6, p2[0], p2[1]);
      }
      ctx.closePath();
    };

    const canvas = h("canvas", { class: "hero__flow", "aria-hidden": "true" });
    (hero.querySelector(".hero__spot") || hero.firstElementChild).after(canvas);
    const ctx = canvas.getContext("2d");
    let W = 0, H = 0, dpr = 1, raf = 0, last = 0, visible = true, fill = "", line = "";
    const paint = (now) => {
      const t = now / 1000;
      const unit = Math.sqrt(W * H);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = 1;
      ctx.fillStyle = fill;
      ctx.strokeStyle = line;
      // phones get the soft shapes and a single line, so the title stays calm
      const small = W < 700;
      SHAPES.forEach((s, i) => {
        if (small && !s.fill && i < SHAPES.length - 1) return;
        // each shape also wanders slowly around its home position
        const cx = (s.x + 0.045 * Math.sin(t * 0.13 + s.seed)) * W;
        const cy = (s.y + 0.06 * Math.cos(t * 0.11 + s.seed * 1.7)) * H;
        outline(ctx, cx, cy, s.r * unit, t, s.seed);
        if (s.fill) return ctx.fill();
        ctx.stroke();
        if (small) return;
        outline(ctx, cx, cy, s.r * unit * 0.8, t * 1.15 + 2, s.seed + 0.6);
        ctx.stroke();
      });
    };
    const draw = (now) => {
      if (now - last > 30) {
        last = now;
        paint(now);
      }
      raf = visible && !reduceMotion.matches ? requestAnimationFrame(draw) : 0;
    };
    const kick = () => {
      last = 0;
      if (!raf) raf = requestAnimationFrame(draw);
    };
    const colours = () => {
      // kept here, not in style.css: a late or outdated stylesheet would leave them empty, and canvas then paints solid black
      const dark = doc.documentElement.dataset.theme === "dark";
      fill = dark ? "rgba(244, 240, 233, 0.03)" : "rgba(96, 84, 70, 0.065)";
      line = dark ? "rgba(244, 240, 233, 0.1)" : "rgba(10, 10, 10, 0.1)";
      kick();
    };
    colours();
    doc.addEventListener("orix:theme", colours);

    new ResizeObserver(() => {
      W = hero.clientWidth;
      H = hero.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      kick();
    }).observe(hero);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) kick();
    }).observe(hero);
  }

  // Products are rendered by script, so jump to #product links after rendering.
  function scrollToHash() {
    if (!location.hash) return;
    const target = doc.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
  }

  /* ---------- enquiry form: saved to the enquiries table; the admin reads them on the Account page ---------- */
  function initForm() {
    const form = doc.querySelector("[data-enquiry]");
    if (!form) return;
    const A = C.institute.apply;
    const status = form.querySelector("[data-form-status]");

    const rules = {
      name: (v) => v.trim().length >= 2,
      email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
      phone: (v) => /^\+?[0-9\s\-()]{7,20}$/.test(v.trim()) && v.replace(/\D/g, "").length >= 7,
      program: (v) => v !== "",
    };

    const check = (field) => {
      const valid = rules[field.name](field.value);
      const err = form.querySelector(`#${field.id}-error`);
      field.setAttribute("aria-invalid", String(!valid));
      field.closest(".field").classList.toggle("is-invalid", !valid);
      if (err) err.textContent = valid ? "" : A.errors[field.name];
      return valid;
    };

    form.querySelectorAll("input, select").forEach((field) => {
      if (!rules[field.name]) return;
      field.addEventListener("blur", () => {
        if (field.value) check(field);
      });
      field.addEventListener("input", () => {
        if (field.getAttribute("aria-invalid") === "true") check(field);
      });
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const fields = [...form.querySelectorAll("input, select")].filter((f) => rules[f.name]);
      const invalid = fields.filter((f) => !check(f));
      if (invalid.length) {
        invalid[0].focus();
        status.textContent = "";
        return;
      }

      const data = Object.fromEntries(new FormData(form));

      const send = form.querySelector("button[type=submit]");
      if (send.disabled) return;
      send.disabled = true;
      status.textContent = A.sending;
      const val = (k) => String(data[k] || "").trim();
      let failed = true;
      try {
        const sb = backend();
        if (sb) failed = !!(await sb.from("enquiries").insert({ name: val("name"), email: val("email"), phone: val("phone"), program: val("program") })).error;
      } catch (err) {
        failed = true;
      }
      send.disabled = false;
      if (failed) return void (status.textContent = tpl(A.failed));

      const first = (data.name || "").trim().split(/\s+/)[0];
      status.textContent = tpl(A.success, { first });
      const hi = form.querySelector(".mascot-hi");
      if (hi) {
        hi.hidden = false;
        hi.classList.remove("is-waving");
        void hi.offsetWidth;
        hi.classList.add("is-waving");
      }
      form.classList.add("is-sent");
      form.reset();
      fields.forEach((f) => f.removeAttribute("aria-invalid"));
    });
  }

  // Course thumbnail: the subject's logo and the course name, with the lecture video's source in the corner.
  function coursePoster(c) {
    return h("div", { class: "course__poster", "aria-hidden": "true" }, [
      c.poster && c.poster.logo ? h("img", { class: "course__poster-mark", src: c.poster.logo, alt: "", width: 128, height: 128 }) : null,
      c.poster && c.poster.logo ? h("img", { class: "course__poster-logo", src: c.poster.logo, alt: "", width: 128, height: 128 }) : null,
      h("div", { class: "course__poster-text" }, [
        h("span", { class: "course__poster-eyebrow", text: tpl(c.num) }),
        h("span", { class: "course__poster-title", text: tpl(c.title) }),
      ]),
      c.source
        ? h("span", { class: "course__poster-source" }, [
            h("span", { class: "course__poster-label", text: tpl((c.poster && c.poster.sourceLabel) || c.source.label) }),
            h("span", { class: "course__poster-chip" }, [
              c.source.logo
                ? h("img", { src: c.source.logo, alt: "", width: c.source.width, height: c.source.height })
                : h("span", { class: "course__poster-chip-text", text: tpl(c.source.name) }),
            ]),
          ])
        : null,
    ]);
  }
  const fmtLen = (wk) => {
    if (wk.minutes) return `${wk.minutes} min read`;
    if (!wk.end) return "Last lecture";
    const m = Math.round((wk.end - wk.start) / 60);
    return m >= 60 ? `${Math.floor(m / 60)}h ${pad(m % 60)}m` : `${m}m`;
  };

  // Resources: a grid of short AI courses, one video each, playing in place.
  function aiSection(A) {
    const cards = A.items.map((it, i) => {
      const player = h("div", { class: "course__player aicard__player" }, [
        h("div", { class: "course__poster aicard__poster", "aria-hidden": "true" }, [
          h("img", { class: "course__poster-mark", src: A.logo, alt: "", width: 128, height: 128 }),
          h("img", { class: "aicard__logo", src: A.logo, alt: "", width: 128, height: 128 }),
          h("span", { class: "aicard__num", text: `Course ${pad(i + 1)}` }),
        ]),
        h("span", { class: "course__badge", text: it.length }),
      ]);
      const btn = h("button", { class: "course__play aicard__play", type: "button", "aria-label": `${tpl(A.play)}: ${tpl(it.title)}` }, [
        h("span", { class: "course__play-dot", "aria-hidden": "true" }),
        h("span", { class: "course__play-text", text: tpl(A.play) }),
      ]);
      player.append(btn);
      const play = () => {
        const q = new URLSearchParams({ autoplay: "1", rel: "0", modestbranding: "1" });
        player.replaceChildren(
          h("iframe", {
            class: "course__frame",
            src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(it.video)}?${q}`,
            title: tpl(it.title),
            allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
            allowfullscreen: "",
            referrerpolicy: "strict-origin-when-cross-origin",
          })
        );
        player.classList.add("is-playing");
        history.replaceState(null, "", `#${it.id}`);
      };
      btn.addEventListener("click", play);
      const card = h("article", { class: "aicard", id: it.id, "aria-labelledby": `${it.id}-title`, "data-reveal": "", style: `--d:${(i % 3) * 90}ms` }, [
        player,
        h("p", { class: "aicard__topic eyebrow", text: tpl(it.topic) }),
        h("h3", { class: "aicard__title", id: `${it.id}-title`, text: tpl(it.title) }),
        h("p", { class: "aicard__by", text: tpl(A.by) }),
      ]);
      if (location.hash === `#${it.id}`) requestAnimationFrame(() => card.scrollIntoView({ block: "center" }));
      return card;
    });
    const grid = h("div", { class: "aigrid" }, cards);
    const yt = `https://www.youtube.com/playlist?list=${encodeURIComponent(A.playlist)}`;
    const credit = h("p", { class: "course__credit", text: tpl(A.credit) });
    const sec = h("section", { class: "aisec", id: "ai", "aria-labelledby": "ai-title" }, [
      h("div", { class: "aisec__head" }, [
        h("p", { class: "eyebrow eyebrow--rule", text: tpl(A.label) }),
        rich("h2", { class: "aisec__title", id: "ai-title" }, A.title),
        h("p", { class: "aisec__lede", text: tpl(A.lede) }),
      ]),
      h("div", { class: "aisec__wrap" }, [grid, peeker("peeker--right")]),
      h("a", { class: "cta aisec__all", href: yt, ...ext(yt) }, [h("span", { class: "cta__text", text: tpl(A.openYouTube) })]),
      credit,
    ]);
    // Phone: the first two courses show; the rest and the credit open with "View details".
    const more = foldButton([...cards.slice(2), credit]);
    if (more) grid.after(more);
    return sec;
  }

  // A training that isn't open yet: a small card, no price.
  function soonCard(c) {
    return h("article", { class: "soon", "aria-labelledby": `course-${c.id}-title`, "data-reveal": "" }, [
      c.poster && c.poster.logo ? h("img", { class: "soon__logo", src: c.poster.logo, alt: "", width: 64, height: 64, loading: "lazy", decoding: "async" }) : null,
      h("p", { class: "soon__tag", text: tpl(c.num) }),
      h("h3", { class: "soon__title", id: `course-${c.id}-title`, text: tpl(c.title) }),
      h("p", { class: "soon__text", text: tpl(c.short || c.lede) }),
    ]);
  }

  // One course on sale, as a short card (institute page) or as its own page.
  // A student who has it sees the study space instead (see studio()).
  function courseArticle(c, mode) {
    const page = mode === "page";
    const P = C.coursePage;
    const player = h("div", { class: "course__player" }, [coursePoster(c), h("span", { class: "course__badge", text: c.badge || "≈ 16h" })]);
    const glance = page && (c.glance || P.facts)
      ? h("dl", { class: "course__glance" }, (c.glance || P.facts).map(([n, t]) =>
          h("div", { class: "course__glance-item" }, [h("dt", { text: tpl(n, { weeks: c.weeks.length }) }), h("dd", { text: tpl(t, { weeks: c.weeks.length }) })])))
      : null;
    const media = h("div", { class: "course__media", "data-reveal": "" }, [
      page ? player : h("a", { class: "course__poster-link", href: c.page, "aria-label": tpl(c.title) }, [player]),
      peeker(),
      glance,
    ]);
    const share = page && !c.soon
      ? (() => {
          const label = h("span", { text: tpl(P.share) });
          const b = h("button", { class: "course__share", type: "button" }, [icon("share", "course__share-icon"), label]);
          b.addEventListener("click", async () => {
            const url = location.href.split("#")[0];
            try {
              if (navigator.share) await navigator.share({ title: tpl(c.title), url });
              else {
                await navigator.clipboard.writeText(url);
                label.textContent = tpl(P.copied);
                setTimeout(() => (label.textContent = tpl(P.share)), 2200);
              }
            } catch (_) {}
          });
          return b;
        })()
      : null;
    const weeks = page
      ? h("div", { class: "course__weeks" }, [
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: tpl(P.syllabus) }),
          h(
            "ol",
            { class: "weeks", "data-reveal": "" },
            c.weeks.map((wk, i) =>
              h("li", { class: "week", style: `--i:${i}` }, [
                h("span", { class: "week__num", text: `Week ${pad(i)}` }),
                h("span", { class: "week__name", text: tpl(wk.title) }),
                h("span", { class: "week__meta" }, [h("span", { class: "week__len", text: fmtLen(wk) })]),
              ])
            )
          ),
        ])
      : null;
    const receive = page && c.receive ? receiveBand(c) : null;
    const article = h(
      "article",
      { class: `course course--${mode}`, id: `course-${c.id}`, "aria-labelledby": `course-${c.id}-title`, "data-course": page ? c.id : null },
      [
        media,
        h("div", { class: "course__body" }, [
          page ? h("a", { class: "course__back eyebrow", href: "institute.html#courses", text: tpl(P.back) }) : null,
          h("p", { class: "eyebrow eyebrow--rule", "data-reveal": "", text: tpl(c.num) }),
          h(page ? "h1" : "h3", { class: "course__title", id: `course-${c.id}-title`, "data-reveal": "", style: "--d:80ms", text: tpl(c.title) }),
          c.source
            ? h("a", { class: "course__source", href: c.source.href, ...ext(c.source.href), "data-reveal": "", style: "--d:140ms" }, [
                h("span", { class: "eyebrow", text: tpl(c.source.label) }),
                c.source.logo
                  ? h("img", { src: c.source.logo, alt: c.source.name, width: c.source.width, height: c.source.height, loading: "lazy", decoding: "async" })
                  : h("span", { class: "course__source-name", text: tpl(c.source.name) }),
              ])
            : null,
          page ? h("p", { class: "course__lede", "data-reveal": "", style: "--d:170ms", text: tpl(c.lede) }) : null,
          c.soon
            ? h("div", { class: "soon__cta" }, [h("p", { text: tpl(P.soon) }), h("a", { class: "button", href: "python-course.html" }, [h("span", { text: tpl(P.soonCta) }), arrow()])])
            : c.access ? addonCard(c.access, page ? "page" : "card", c.page) : null,
          share,
        ]),
        receive,
        weeks,
        h("p", { class: "course__credit", text: tpl(c.credit) }),
      ]
    );
    // Phone: video, name, Harvard logo, price and Buy; the feature list opens with "View details".
    const sale = article.querySelector(".addon--sale");
    if (sale) {
      const more = foldButton([article.querySelector(".course__lede"), ...sale.querySelectorAll(".addon__perks, .addon__note"), page ? null : article.querySelector(".course__credit")]);
      if (more) sale.querySelector(".addon__buy").after(more);
    }
    if (weeks) {
      const more = foldButton([...weeks.querySelectorAll(".week")].slice(3).concat(article.querySelector(".course__credit")));
      if (more) weeks.append(more);
    }
    return article;
  }

  const paperArt = (cls, src, width, height, load) => h("img", { class: cls, src: `assets/institute/${src}`, alt: "", width, height, loading: load || "lazy", decoding: "async" });
  // One certificate, used for the sample, the study space preview and the real page (certificate.html).
  // Sizes are in cqw: put it in a box with `container-type: inline-size` and it scales like a sheet of paper.
  // `real` = { date, url, based } fills in the student's own details, small print and QR code.
  function awardPaper(name, course, real) {
    const T = C.institute.certificate;
    const p = (cls, text) => h("p", { class: cls || null, text: tpl(text) });
    const nameEl = p("award__name", "");
    let qr = paperArt("award__qr", "certificate-qr.svg", 33, 33);
    if (real && window.qrcode) {
      const code = window.qrcode(0, "M");
      code.addData(real.url);
      code.make();
      qr = h("div", { class: "award__qr" });
      qr.innerHTML = code.createSvgTag({ cellSize: 4, margin: 0, scalable: true });
    }
    const paper = h("div", { class: real ? "award award--real" : "award", "aria-hidden": real ? null : "true" }, [
      h("div", { class: "award__head" }, [paperArt("award__crest", "adore-crest.webp", 584, 355, real && "eager"), p("", "{institute}")]),
      real ? h("h2", { class: "award__title", text: tpl(T.title) }) : p("award__title", T.title),
      p("award__line", T.line),
      nameEl,
      p("award__line", T.completed),
      p("award__course", course),
      p("award__line", T.detail),
      h("div", { class: "award__foot" }, [
        h("div", { class: "award__sign" }, [paperArt("sign", "signature.svg", 410, 168, real && "eager"), p("", T.sign), p("", "{institute}")]),
        h("div", { class: "award__check" }, [qr, h("div", null, [p("", T.scan), p("", real ? real.date : T.id)])]),
      ]),
      real ? h("div", { class: "award__small" }, [p("", `${T.verify} ${real.url}`), p("", `${real.based ? `${real.based}. ` : ""}${tpl(T.small)}`)]) : null,
      paperArt("award__tower", "tower.svg", 264, 880, real && "eager"),
    ]);
    // Long names get smaller so they stay on one line where they can.
    paper.setName = (text) => {
      nameEl.textContent = text;
      nameEl.style.fontSize = `${text.length > 60 ? 3 : Math.max(4, Math.min(real ? 7.8 : 8.6, 122 / Math.max(1, text.length))).toFixed(2)}cqw`;
    };
    paper.setName(name);
    return paper;
  }

  // Sample certificate and offer letter. All sizes inside are in cqw, so each scales like a picture of paper.
  function receiveBand(c) {
    const R = C.coursePage.receive;
    const L = R.letter;
    const course = tpl(c.title);
    const p = (cls, text) => h("p", { class: cls, text: tpl(text, { course }) });
    const title = h("h2", { class: "receive__title" });
    setRich(title, tpl(R.title));
    const certificate = awardPaper(R.name, course);
    const brand = h("p", { class: "letter__brand" });
    brand.innerHTML = '<svg viewBox="0 0 370 530" focusable="false"><path d="M0 4 43 110 184 221 327 110 369 4V144L184 287 0 144Z"/><path d="M0 170 163 293 133 330 52 267Z"/><path d="M369 166 315 266 234 333V485L184 528 134 485V331L184 307Z"/><path d="M134 331 184 307V528L134 485Z"/></svg>';
    brand.append(tpl("{name}"));
    const letter = h("div", { class: "letter", "aria-hidden": "true" }, [
      brand,
      h("div", { class: "letter__meta" }, [p("", L.date), p("", L.ref)]),
      p("letter__subject", L.subject),
      p("", L.hello),
      p("", L.body),
      h("dl", { class: "letter__rows" }, L.rows.map(([k, v]) => h("div", null, [h("dt", { text: tpl(k) }), h("dd", { text: tpl(v) })]))),
      p("", L.more),
      p("letter__bye", L.bye),
      h("div", { class: "letter__sign" }, [
        h("div", null, [paperArt("sign", "signature.svg", 410, 168), ...L.from.map((t) => p("", t))]),
        h("div", null, L.accept.map((t) => p("", t))),
      ]),
      p("letter__foot", "{name}  ·  {email}"),
    ]);
    const tag = () => h("span", { class: "receive__sample", "aria-hidden": "true", text: tpl(R.sample) });
    return h("section", { class: "receive", "aria-labelledby": "receive-title", "data-reveal": "" }, [
      h("div", { class: "receive__text" }, [
        p("eyebrow eyebrow--rule", R.label),
        ((title.id = "receive-title"), title),
        p("receive__lede", R.text),
      ]),
      ...[certificate, letter].map((paper, i) =>
        h("figure", { class: "receive__item" }, [
          h("div", { class: "receive__doc" }, [paper, tag()]),
          h("figcaption", null, [h("h3", { text: tpl(R.items[i].title) }), p("", R.items[i].text)]),
        ])
      ),
      peeker("peeker--right"),
    ]);
  }

  // A mascot that peeps out from behind the top edge of a card, blinks, and ducks back in.
  function peeker(cls) {
    const hand = (side) => {
      const el = h("span", { class: `peeker__hand peeker__hand--${side}` });
      // Three blocky fingers curled over the edge, in the mascot's red.
      el.innerHTML = '<svg viewBox="0 0 30 22" focusable="false"><g fill="#DC2528"><rect x="0" y="0" width="30" height="8" rx="2"/><rect x="1" y="4" width="8" height="16" rx="3"/><rect x="11" y="4" width="8" height="18" rx="3"/><rect x="21" y="4" width="8" height="16" rx="3"/></g><g fill="#A8191C"><rect x="9" y="8" width="2" height="9"/><rect x="19" y="8" width="2" height="9"/></g></svg>';
      return el;
    };
    return h("div", { class: "peeker" + (cls ? " " + cls : ""), "aria-hidden": "true" }, [h("div", { class: "peeker__clip" }, [mascot("peeker__mascot")]), hand("l"), hand("r")]);
  }

  // The optional paid add-on on a course. A struck-out price only shows for a real launch
  // offer: regularPrice above price and an offerEnds date that has not passed yet.
  function addonCard(a, compact, pageHref) {
    const inr = (n) => Number(n).toLocaleString("en-IN");
    const ends = a.offerEnds ? new Date(`${a.offerEnds}T23:59:59`) : null;
    const offer = a.regularPrice > a.price && ends && !isNaN(ends) && ends > new Date();
    return h("div", { class: compact ? "addon addon--sale" : "addon", "data-addon": a.id, "data-reveal": compact ? "" : null, style: compact ? "--d:200ms" : null }, [
      compact ? null : h("div", { class: "addon__head" }, [
        h("p", { class: "eyebrow addon__label", text: tpl(a.label) }),
        h("h4", { class: "addon__name", text: tpl(a.name) }),
        h("p", { class: "addon__blurb", text: tpl(a.blurb) }),
      ]),
      h("ul", { class: "addon__perks" }, a.perks.map((t) => h("li", { text: tpl(t) }))),
      h("div", { class: "addon__buy" }, [
        h("p", { class: "addon__price" }, [
          offer ? h("s", { class: "addon__was", text: `₹${inr(a.regularPrice)}` }) : null,
          h("span", { class: "addon__now", text: `₹${inr(a.price)}` }),
          offer ? h("span", { class: "addon__offer", text: tpl(a.offerNote, { date: ends.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" }) }) }) : null,
        ]),
        h("div", { class: "addon__action", "data-addon-action": "" }, [
          h("a", { class: "button", href: compact === "card" && pageHref ? pageHref : `account.html?buy=${encodeURIComponent(a.id)}` }, [h("span", { text: tpl(a.cta, { price: inr(a.price) }) }), arrow()]),
        ]),
      ]),
      h("p", { class: "addon__note", text: tpl(a.note) }),
    ]);
  }

  /* ---------- institute: progress, quizzes and certificates ---------- */
  // Everything that decides a pass is checked by the database (supabase/schema.sql §9);
  // this only shows the state and calls those functions.
  let sbClient = null;
  function backend() {
    const B = C.BACKEND || {};
    if (!sbClient && B.SUPABASE_URL && B.SUPABASE_ANON_KEY && window.supabase) sbClient = window.supabase.createClient(B.SUPABASE_URL, B.SUPABASE_ANON_KEY);
    return sbClient;
  }
  const fmtWait = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${pad(Math.ceil((s % 3600) / 60))}m` : s >= 60 ? `${Math.ceil(s / 60)} min` : `${s} s`);
  const errNum = (e, key) => {
    const m = String((e && e.message) || "").match(new RegExp(`${key}:(\\d+)`));
    return m ? Number(m[1]) : null;
  };

  // Words for the lesson type: lectures are watched, written lessons (week.url) are read.
  const lessonWords = (c) => (c.weeks[0].url ? { lesson: "lesson", Verb: "Read" } : { lesson: "lecture", Verb: "Watch" });

  // Course pages. A visitor sees the sales page; a student with the training sees the study space.
  function initLearning() {
    const el = doc.querySelector("[data-course]");
    if (!el) return;
    const c = C.institute.courses.items.find((x) => x.id === el.dataset.course);
    if (!c || c.soon || !c.access) return;
    const L = C.institute.learn;
    const sb = backend();
    const id = c.id;
    const here = c.page || location.pathname.split("/").pop();
    let user = null;
    let access = "out"; // "out" (signed out) | "locked" | "pending" | "open"
    let poll = 0;
    let wait = null;

    // Someone signed in before: show a quiet placeholder, not the sales page, while we check.
    const returning = () => {
      try {
        return Object.keys(localStorage).some((k) => /^sb-.+-auth-token$/.test(k));
      } catch (_) {
        return false;
      }
    };
    const showWait = (failed) => {
      if (wait) wait.remove();
      wait = failed
        ? h("div", { class: "st-wait st-wait--failed", role: "alert" }, [h("p", { class: "st-wait__title", text: tpl(L.loadFailed) }), h("p", { text: tpl(L.loadFailedBody) }), h("button", { class: "st-btn", type: "button", text: tpl(L.retry) })])
        : h("div", { class: "st-wait", role: "status", "aria-label": tpl(L.loading) }, [h("span", { class: "st-bone st-bone--hero" }), h("span", { class: "st-bone st-bone--rail" }), h("span", { class: "st-bone st-bone--main" })]);
      el.hidden = true;
      el.before(wait);
      if (failed) wait.querySelector("button").addEventListener("click", () => (showWait(false), load()));
    };
    const endWait = () => {
      if (wait) wait.remove();
      wait = null;
    };

    function saleState() {
      endWait();
      el.hidden = false;
      const act = el.querySelector("[data-addon-action]");
      if (act && access === "pending") act.replaceChildren(h("p", { class: "addon__state", "data-state": "pending", role: "status", text: tpl(c.access.pending) }));
      // Paid and waiting: look again now and then, so the page opens by itself once approved.
      clearInterval(poll);
      if (access === "pending")
        poll = setInterval(async () => {
          if (doc.hidden) return;
          const { data } = await sb.rpc("has_course_access", { p_course: id });
          if (data === true) {
            clearInterval(poll);
            load();
          }
        }, 20000);
    }

    async function load() {
      if (!sb) return;
      const { data: s } = await sb.auth.getSession();
      user = (s && s.session && s.session.user) || null;
      if (!user) {
        access = "out";
        return saleState();
      }
      const ok = await sb.rpc("has_course_access", { p_course: id });
      if (ok.error) return showWait(true);
      if (ok.data !== true) {
        const ord = await sb.from("orders").select("status").eq("user_id", user.id).eq("product", c.access.id).order("created_at", { ascending: false });
        access = ord.data && ord.data[0] && ord.data[0].status === "pending" ? "pending" : "locked";
        saleState();
        // Came back from signing in to buy: open the payment window straight away.
        if (location.hash === "#buy" && access === "locked") {
          history.replaceState(null, "", location.pathname + location.search);
          buy();
        }
        return;
      }
      const [lessons, progress, cert] = await Promise.all([
        sb.from("learn_lessons").select("week, min_seconds").eq("course", id),
        sb.from("learn_progress").select("week, started_at, watched_at, passed_at, best_score").eq("course", id).eq("user_id", user.id),
        sb.from("certificates").select("id").eq("course", id).eq("user_id", user.id).maybeSingle(),
      ]);
      if (lessons.error || progress.error || cert.error) return showWait(true);
      access = "open";
      const minSec = {};
      const prog = {};
      lessons.data.forEach((r) => (minSec[r.week] = r.min_seconds));
      progress.data.forEach((r) => (prog[r.week] = r));
      endWait();
      const section = el.closest(".course-page");
      if (section) section.classList.add("is-studio");
      el.replaceWith(studio({ c, sb, user, minSec, prog, certId: (cert.data && cert.data.id) || null }));
      window.scrollTo(0, 0);
    }

    // Buy now: the payment window opens right here (QR, then the UPI reference).
    // Signed out: sign in first, then come back to this page and pay.
    const checkout = doc.querySelector("section[data-pay]");
    const sale = el.querySelector(".addon--sale");
    if (checkout && sale) sale.after(checkout);
    const openPay = payWindow(sb, { done: C.coursePage.paid, onClose: () => load(), onPaid: () => {} });
    const buy = () => {
      if (!user) return void (location.href = `account.html?next=${encodeURIComponent(`${here}#buy`)}`);
      openPay({ name: c.title, buy: { id: c.access.id, price: c.access.price } }, user);
    };
    const buyLink = el.querySelector(".addon__action a");
    if (buyLink)
      buyLink.addEventListener("click", (e) => {
        if (!sb) return; // no backend yet: the account page explains
        e.preventDefault();
        buy();
      });
    if (sb && returning()) showWait(false);
    load().catch(() => (returning() ? showWait(true) : saleState()));
  }

  /* ---------- the study space: week path, lesson, cheat sheets, warm-ups, notes, quiz, certificate ---------- */
  function studio({ c, sb, user, minSec, prog, certId }) {
    const L = C.institute.learn;
    const id = c.id;
    const total = c.weeks.length;
    const words = lessonWords(c);
    const t = (s, v) => tpl(s, { ...words, total, ...(v || {}) });
    const study = ((window.ORIX_STUDY || {})[id] || []);
    const calm = () => reduceMotion.matches;
    const readyAt = {}; // week → the moment (this computer's clock) the lesson can be marked finished
    let cur = 0;
    let tab = "learn";
    let ticker = 0;

    /* --- state --- */
    const stateOf = (w) => {
      const p = prog[w];
      return !p ? "new" : p.passed_at ? "passed" : p.watched_at ? "watched" : p.started_at ? "started" : "new";
    };
    const setReady = (w) => {
      const p = prog[w];
      if (p && p.started_at && readyAt[w] == null) readyAt[w] = new Date(p.started_at).getTime() + (minSec[w] || 0) * 1000;
    };
    const leftIn = (w) => (setReady(w), Math.max(0, Math.ceil(((readyAt[w] || 0) - Date.now()) / 1000)));
    const passedCount = () => c.weeks.filter((_, w) => stateOf(w) === "passed").length;
    const nextWeek = () => {
      const busy = c.weeks.findIndex((_, w) => ["started", "watched"].includes(stateOf(w)));
      return busy >= 0 ? busy : c.weeks.findIndex((_, w) => stateOf(w) !== "passed");
    };
    const lengthOf = (w) => (c.weeks[w].minutes ? c.weeks[w].minutes * 60 : c.weeks[w].end ? c.weeks[w].end - c.weeks[w].start : (minSec[w] || 0) * 2);
    const fmtLong = (s) => {
      const m = Math.round(s / 60);
      return m >= 60 ? `${Math.floor(m / 60)}h ${pad(m % 60)}m` : `${m}m`;
    };
    const clock = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}` : `${pad(Math.floor(s / 60))}:${pad(s % 60)}`);
    // The lecture opens on Harvard's own YouTube video, at this week's start.
    const lessonHref = (w) => c.weeks[w].url || `https://www.youtube.com/watch?v=${encodeURIComponent(c.video.id)}&t=${c.weeks[w].start}s`;
    const first = (((user.user_metadata || {}).full_name || "").trim().split(/\s+/)[0] || "").slice(0, 24);

    /* --- small parts --- */
    const btn = (text, cls, fn) => {
      const b = h("button", { class: `st-btn ${cls || ""}`.trim(), type: "button" }, [h("span", { text })]);
      if (fn) b.addEventListener("click", fn);
      return b;
    };
    const tick = () => {
      const s = svgEl("svg", { viewBox: "0 0 24 24", class: "st-tick", "aria-hidden": "true", focusable: "false" });
      s.append(svgEl("path", { d: "M5 12.5 10 17.5 19 7", pathLength: "1" }));
      return s;
    };
    const ring = (cls) => {
      const s = svgEl("svg", { viewBox: "0 0 120 120", class: `st-ring ${cls || ""}`, "aria-hidden": "true", focusable: "false" });
      const arc = svgEl("circle", { cx: 60, cy: 60, r: 52, pathLength: "100", class: "st-ring__arc" });
      s.append(svgEl("circle", { cx: 60, cy: 60, r: 52, class: "st-ring__track" }), arc);
      s.set = (f) => (arc.style.strokeDasharray = `${Math.max(0, Math.min(1, f)) * 100} 100`);
      s.set(0);
      return s;
    };
    const live = h("p", { class: "st-toast", role: "status", "aria-live": "polite" });
    let toastT = 0;
    const say = (text) => {
      live.textContent = text;
      live.classList.add("is-on");
      clearTimeout(toastT);
      toastT = setTimeout(() => live.classList.remove("is-on"), 5200);
    };
    const explain = (error) => {
      const m = String((error && error.message) || "");
      if (/not_signed_in|jwt/i.test(m)) return t(L.signedOut);
      if (/no_access/.test(m)) return t(L.noAccess);
      return t(L.error);
    };
    const goTo = (node) => node.scrollIntoView({ behavior: calm() ? "auto" : "smooth", block: "start" });

    // Python colouring for the code samples. Builds text nodes only.
    const PY = /(#[^\n]*)|([rf]?"(?:\\.|[^"\\\n])*"|[rf]?'(?:\\.|[^'\\\n])*')|\b(def|return|if|elif|else|for|while|in|not|and|or|is|import|from|as|with|try|except|finally|raise|class|assert|match|case|break|continue|yield|lambda|pass|True|False|None)\b|\b(\d[\d_]*(?:\.\d+)?)\b|\b([a-zA-Z_]\w*)(?=\()/g;
    const code = (src) => {
      const pre = h("pre", { class: "st-code", tabindex: "0" });
      const out = h("code");
      let at = 0;
      for (const m of src.matchAll(PY)) {
        if (m.index > at) out.append(src.slice(at, m.index));
        out.append(h("span", { class: m[1] ? "c" : m[2] ? "s" : m[3] ? "k" : m[4] ? "n" : "f", text: m[0] }));
        at = m.index + m[0].length;
      }
      out.append(src.slice(at));
      pre.append(out);
      return pre;
    };

    /* --- top band --- */
    const heroRing = ring("st-ring--hero");
    const heroPct = h("span", { class: "st-hero__pct" });
    const heroLine = h("p", { class: "st-hero__line" });
    const heroGo = btn("", "st-btn--gold", () => {
      const n = nextWeek();
      if (n < 0) return goTo(certCard);
      select(n);
      goTo(main);
    });
    const stat = (label) => {
      const v = h("dd");
      return { v, el: h("div", null, [h("dt", { text: t(label) }), v]) };
    };
    const sWeeks = stat(L.statWeeks);
    const sTime = stat(L.statTime);
    const sQuiz = stat(L.statQuiz);
    const hero = h("header", { class: "st-hero" }, [
      h("div", { class: "st-hero__main" }, [
        h("p", { class: "st-hero__course", text: t(c.title) }),
        h("h1", { class: "st-hero__hi", text: first ? t(L.hello, { first }) : t(L.helloNoName) }),
        heroLine,
        heroGo,
      ]),
      h("div", { class: "st-hero__ring" }, [heroRing, heroPct]),
      h("dl", { class: "st-hero__stats" }, [sWeeks.el, sTime.el, sQuiz.el]),
    ]);

    /* --- the path of weeks --- */
    const railBtns = c.weeks.map((wk, w) => {
      const b = h("button", { class: "st-stop", type: "button" }, [
        h("span", { class: "st-stop__dot", "aria-hidden": "true" }, [h("span", { class: "st-stop__num", text: String(w) }), tick()]),
        h("span", { class: "st-stop__text" }, [h("span", { class: "st-stop__name", text: t(wk.title) }), h("span", { class: "st-stop__state" })]),
      ]);
      b.addEventListener("click", () => {
        select(w);
        if (main.getBoundingClientRect().top < 0 || innerWidth <= 900) goTo(main);
      });
      return b;
    });
    const rail = h("nav", { class: "st-rail", "aria-label": t(L.railLabel) }, [h("ol", { class: "st-rail__list" }, railBtns.map((b) => h("li", null, [b])))]);

    /* --- this week --- */
    const main = h("section", { class: "st-main", "aria-live": "off" });
    const certCard = h("section", { class: "st-cert" });
    const root = h("div", { class: "st", "data-studio": id }, [
      h("a", { class: "course__back eyebrow", href: "institute.html#courses", text: t(C.coursePage.back) }),
      hero,
      h("div", { class: "st-body" }, [rail, main]),
      certCard,
      h("p", { class: "course__credit", text: t(c.credit) }),
      live,
    ]);

    function drawOverview() {
      const done = passedCount();
      const n = nextWeek();
      heroRing.set(done / total);
      heroPct.textContent = `${Math.round((done / total) * 100)}%`;
      heroLine.textContent = n < 0 ? t(certId ? L.lineCert : L.lineDone) : t(done || stateOf(n) !== "new" ? L.lineNext : L.lineStart, { week: n, title: c.weeks[n].title });
      heroGo.firstChild.textContent = n < 0 ? t(L.goCert) : t(stateOf(n) === "new" ? L.goStart : L.goOn, { week: n });
      sWeeks.v.textContent = `${done}/${total}`;
      sTime.v.textContent = fmtLong(c.weeks.reduce((s, _, w) => s + (["watched", "passed"].includes(stateOf(w)) ? lengthOf(w) : 0), 0));
      const scores = c.weeks.map((_, w) => (stateOf(w) === "passed" ? prog[w].best_score : null)).filter((x) => x != null);
      sQuiz.v.textContent = scores.length ? `${Math.round((scores.reduce((a, b) => a + b, 0) / (scores.length * 5)) * 100)}%` : "–";
      railBtns.forEach((b, w) => {
        const st = stateOf(w);
        b.dataset.state = st;
        b.toggleAttribute("aria-current", false);
        if (w === cur) b.setAttribute("aria-current", "step");
        b.querySelector(".st-stop__state").textContent = st === "new" ? fmtLong(lengthOf(w)) : st === "passed" ? t(L.states.passed, { score: prog[w].best_score }) : t(L.states[st]);
      });
    }

    function select(w) {
      cur = w;
      history.replaceState(null, "", `#week-${w}`);
      drawOverview();
      drawWeek();
      centreStop(calm() ? "auto" : "smooth");
    }
    // Phones: the weeks are a strip, so keep the open one in view.
    function centreStop(behavior) {
      const b = railBtns[cur];
      const list = rail.firstChild;
      if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - list.clientWidth / 2 + b.offsetWidth / 2, behavior });
    }

    const actionBox = h("div", { class: "st-action" });
    function drawWeek() {
      const w = cur;
      const wk = c.weeks[w];
      const s = study[w];
      const tabs = [s && ["learn", L.tabs.learn], s && ["sheets", L.tabs.sheets], s && ["warm", L.tabs.warm], ["notes", L.tabs.notes]].filter(Boolean);
      if (!tabs.some(([k]) => k === tab)) tab = tabs[0][0];
      const panel = h("div", { class: "st-panel", role: "tabpanel", id: "st-panel", tabindex: "0" });
      const tabBtns = tabs.map(([k, label]) => {
        const b = h("button", { class: "st-tab", type: "button", role: "tab", id: `st-tab-${k}`, "aria-controls": "st-panel", text: t(label) });
        b.addEventListener("click", () => open(k));
        return b;
      });
      const open = (k) => {
        tab = k;
        tabBtns.forEach((b, i) => {
          const on = tabs[i][0] === k;
          b.setAttribute("aria-selected", String(on));
          b.tabIndex = on ? 0 : -1;
        });
        panel.setAttribute("aria-labelledby", `st-tab-${k}`);
        panel.replaceChildren(PANELS[k](w, s));
      };
      const bar = h("div", { class: "st-tabs", role: "tablist", "aria-label": t(L.weekTools) }, tabBtns);
      bar.addEventListener("keydown", (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const i = (tabs.findIndex(([k]) => k === tab) + step + tabs.length) % tabs.length;
        open(tabs[i][0]);
        tabBtns[i].focus();
      });
      drawAction();
      main.replaceChildren(
        h("div", { class: "st-week" }, [
          h("div", { class: "st-week__head" }, [
            h("p", { class: "st-week__num", text: t(L.week, { week: w }) }),
            h("h2", { class: "st-week__title", text: t(wk.title) }),
          ]),
          actionBox,
          bar,
          panel,
        ])
      );
      open(tab);
    }

    /* --- the one thing to do next in this week --- */
    function drawAction() {
      clearInterval(ticker);
      const w = cur;
      const st = stateOf(w);
      const left = st === "started" ? leftIn(w) : 0;
      const at = { new: 0, started: left > 0 ? 0 : 1, watched: 2, passed: 3 }[st];
      const steps = h(
        "ol",
        { class: "st-steps" },
        L.steps.map((name, i) =>
          h("li", { class: "st-step", "data-state": i < at ? "done" : i === at ? "now" : "later", "aria-current": i === at ? "step" : null }, [
            h("span", { class: "st-step__dot", "aria-hidden": "true" }, [i < at ? tick() : h("span", { text: String(i + 1) })]),
            h("span", { text: t(name) }),
          ])
        )
      );
      // A real link, so no pop-up blocker can stop the lesson from opening.
      const lesson = (text, cls) => {
        const a = h("a", { class: `st-btn ${cls || ""}`.trim(), href: lessonHref(w), target: "_blank", rel: "noopener noreferrer" }, [h("span", { text }), h("span", { class: "st-btn__out", "aria-hidden": "true", text: "↗" })]);
        a.addEventListener("click", () => begin(w));
        return a;
      };
      const title = h("h3", { class: "st-action__title" });
      const text = h("p", { class: "st-action__text" });
      const row = h("div", { class: "st-action__row" });
      const badge = h("div", { class: "st-action__badge" });
      const need = fmtLong(minSec[w] || 0);

      if (st === "new") {
        badge.append(h("span", { class: "st-play", "aria-hidden": "true" }));
        title.textContent = t(L.act.newTitle, { len: fmtLong(lengthOf(w)) });
        text.textContent = t(L.act.newText, { need });
        row.append(lesson(t(L.act.newBtn), "st-btn--gold"));
      } else if (st === "started" && left > 0) {
        const r = ring("st-ring--time");
        const num = h("span", { class: "st-action__clock", role: "timer" });
        badge.append(r, num);
        const paint = () => {
          const s = leftIn(w);
          if (s <= 0) return drawAction();
          num.textContent = clock(s);
          r.set(1 - s / (minSec[w] || 1));
        };
        title.textContent = t(L.act.goingTitle);
        text.textContent = t(L.act.goingText);
        row.append(lesson(t(L.act.goingBtn), "st-btn--line"));
        paint();
        ticker = setInterval(paint, 1000);
      } else if (st === "started") {
        badge.append(h("span", { class: "st-flag", "aria-hidden": "true" }, [tick()]));
        title.textContent = t(L.act.finishTitle);
        text.textContent = t(L.act.finishText);
        const b = btn(t(L.act.finishBtn), "st-btn--gold", () => finish(w, b));
        row.append(b, lesson(t(L.act.goingBtn), "st-btn--text"));
      } else if (st === "watched") {
        badge.append(h("span", { class: "st-flag st-flag--quiz", "aria-hidden": "true", text: "?" }));
        title.textContent = t(L.act.quizTitle);
        text.textContent = t(L.act.quizText);
        row.append(btn(t(L.act.quizBtn), "st-btn--gold", () => quiz(w)), lesson(t(L.act.again), "st-btn--text"));
      } else {
        badge.append(h("span", { class: "st-flag st-flag--done", "aria-hidden": "true" }, [tick()]));
        title.textContent = t(L.act.doneTitle, { score: prog[w].best_score });
        const n = nextWeek();
        text.textContent = n < 0 ? t(L.lineDone) : t(L.act.doneText);
        row.append(
          n < 0 ? btn(t(L.goCert), "st-btn--gold", () => goTo(certCard)) : btn(t(L.act.doneBtn, { week: n }), "st-btn--gold", () => (select(n), goTo(main))),
          lesson(t(L.act.again), "st-btn--text")
        );
      }
      actionBox.dataset.state = st;
      actionBox.replaceChildren(steps, h("div", { class: "st-action__card" }, [badge, h("div", { class: "st-action__body" }, [title, text, row])]));
    }

    async function begin(w) {
      if (stateOf(w) !== "new") return;
      const { data, error } = await sb.rpc("start_lesson", { p_course: id, p_week: w });
      if (error) return say(explain(error));
      prog[w] = { ...(prog[w] || {}), week: w, started_at: data };
      readyAt[w] = Date.now() + (minSec[w] || 0) * 1000;
      drawOverview();
      if (cur === w && !main.querySelector(".st-quiz")) drawAction();
    }

    async function finish(w, b) {
      b.disabled = true;
      const { data, error } = await sb.rpc("finish_lesson", { p_course: id, p_week: w });
      b.disabled = false;
      if (error) {
        const s = errNum(error, "too_soon");
        if (s == null) return say(explain(error));
        readyAt[w] = Date.now() + s * 1000; // this computer's clock was ahead: trust the server
        return drawAction();
      }
      prog[w] = { ...prog[w], watched_at: data };
      drawOverview();
      if (cur === w) drawAction();
    }

    /* --- tabs --- */
    const noteKey = (w) => `orix-notes:${user.id}:${id}:${w}`;
    const readNote = (w) => {
      try {
        return localStorage.getItem(noteKey(w)) || "";
      } catch (_) {
        return "";
      }
    };
    const PANELS = {
      learn: (w, s) =>
        h("div", { class: "st-learn" }, [
          h("div", null, [h("h3", { class: "st-h", text: t(L.goalsTitle) }), h("ul", { class: "st-goals" }, s.goals.map((g) => h("li", null, [tick(), h("span", { text: g })])))]),
          h("aside", { class: "st-aside" }, [
            h("h3", { class: "st-h", text: t(L.practiceTitle) }),
            h("p", { text: t(L.practiceText) }),
            h("a", { class: "st-link", href: c.materials.week ? c.materials.week.replace("{n}", w) : c.materials.href, target: "_blank", rel: "noopener noreferrer", text: `${t(c.materials.label)} ↗` }),
          ]),
        ]),
      sheets: (w, s) =>
        h("div", { class: "st-sheets" }, s.sheets.map((x) => {
          const copy = h("button", { class: "st-copy", type: "button", "aria-label": t(L.copyLabel, { title: x.t }), text: t(L.copy) });
          copy.addEventListener("click", async () => {
            try {
              await navigator.clipboard.writeText(x.c);
              copy.textContent = t(L.copied);
            } catch (_) {
              copy.textContent = t(L.copyFailed);
            }
            setTimeout(() => (copy.textContent = t(L.copy)), 1800);
          });
          return h("article", { class: "st-sheet" }, [
            h("div", { class: "st-sheet__head" }, [h("h3", { text: x.t }), copy]),
            code(x.c),
            x.o != null ? h("div", { class: "st-out" }, [h("span", { text: t(L.prints) }), h("pre", { text: x.o })]) : null,
          ]);
        })),
      warm: (w, s) =>
        h("div", { class: "st-warm" }, [
          h("p", { class: "st-lede", text: t(L.warmText) }),
          ...s.warm.map((q) => {
            const note = h("p", { class: "st-why", role: "status" });
            const opts = q.a.map((a, i) => {
              const b = h("button", { class: "st-opt", type: "button" }, [h("span", { text: a })]);
              b.addEventListener("click", () => {
                opts.forEach((o, k) => {
                  o.disabled = true;
                  if (k === q.i) o.dataset.mark = "right";
                });
                if (i !== q.i) b.dataset.mark = "wrong";
                note.textContent = `${t(i === q.i ? L.right : L.wrong)} ${q.w}`;
              });
              return b;
            });
            return h("article", { class: "st-puzzle" }, [h("h3", { class: "st-h", text: t(L.warmAsk) }), code(q.c), h("div", { class: "st-opts" }, opts), note]);
          }),
        ]),
      notes: (w) => {
        const area = h("textarea", { class: "st-notes__area", id: "st-notes", rows: "11", placeholder: t(L.notesHint), spellcheck: "true" });
        const state = h("span", { class: "st-notes__state", role: "status" });
        area.value = readNote(w);
        area.addEventListener("input", () => {
          try {
            if (area.value) localStorage.setItem(noteKey(w), area.value);
            else localStorage.removeItem(noteKey(w));
            state.textContent = t(L.notesSaved);
          } catch (_) {
            state.textContent = t(L.notesFailed);
          }
        });
        const all = btn(t(L.notesDownload), "st-btn--line st-btn--small", () => {
          const body = c.weeks.map((wk, i) => [wk.title, readNote(i).trim(), i]).filter((x) => x[1]).map(([title, note, i]) => `${t(L.week, { week: i })}: ${title}\n\n${note}\n`).join("\n----------\n\n");
          if (!body) return say(t(L.notesEmpty));
          const url = URL.createObjectURL(new Blob([body], { type: "text/plain" }));
          const a = doc.createElement("a");
          a.href = url;
          a.download = `${id}-notes.txt`;
          a.click();
          setTimeout(() => URL.revokeObjectURL(url), 4000);
        });
        return h("div", { class: "st-notes" }, [
          h("label", { class: "st-h", for: "st-notes", text: t(L.notesTitle, { week: w }) }),
          area,
          h("div", { class: "st-notes__foot" }, [h("p", { class: "st-notes__where" }, [h("span", { text: t(L.notesWhere) }), state]), all]),
        ]);
      },
    };

    /* --- the quiz: one question at a time --- */
    async function quiz(w) {
      clearInterval(ticker);
      const box = h("div", { class: "st-quiz" }, [h("p", { class: "st-lede", role: "status", text: t(L.quizLoading) })]);
      main.replaceChildren(box);
      goTo(main);
      const { data, error } = await sb.rpc("get_quiz", { p_course: id, p_week: w });
      if (!box.isConnected) return; // moved to another week meanwhile
      if (error || !data || !data.length) {
        say(explain(error));
        return drawWeek();
      }
      const rows = data;
      const picked = rows.map(() => null);
      let q = 0;
      const back = () => drawWeek();

      const show = (focus) => {
        const row = rows[q];
        const last = q === rows.length - 1;
        const status = h("p", { class: "st-quiz__status", role: "alert" });
        const next = btn(t(last ? L.quizCheck : L.quizNext), "st-btn--gold");
        next.type = "submit";
        const sync = () => {
          next.disabled = picked[q] === null;
          dots.querySelectorAll("li").forEach((d, i) => (d.dataset.state = i === q ? "now" : picked[i] !== null ? "done" : "later"));
        };
        const dots = h("ol", { class: "st-dots", "aria-hidden": "true" }, rows.map(() => h("li")));
        const radios = (Array.isArray(row.options) ? row.options : []).map((o, k) => {
          const r = h("input", { type: "radio", name: "st-q", value: String(k) });
          r.checked = picked[q] === k;
          r.addEventListener("change", () => {
            picked[q] = k;
            sync();
          });
          return { r, el: h("label", { class: "st-choice" }, [r, h("span", { class: "st-choice__key", "aria-hidden": "true", text: String(k + 1) }), h("span", { text: String(o) })]) };
        });
        const prev = q > 0 ? btn(t(L.quizBack), "st-btn--text", () => (q--, show(true))) : null;
        const form = h("form", { class: "st-quiz__form", novalidate: "" }, [
          h("fieldset", null, [h("legend", { class: "st-quiz__q", tabindex: "-1", text: row.prompt }), ...radios.map((x) => x.el)]),
          status,
          h("div", { class: "st-quiz__row" }, [next, prev]),
        ]);
        form.addEventListener("keydown", (e) => {
          const x = /^[1-9]$/.test(e.key) && !e.ctrlKey && !e.metaKey && !e.altKey && radios[Number(e.key) - 1];
          if (!x) return;
          e.preventDefault();
          x.r.checked = true;
          x.r.dispatchEvent(new Event("change"));
          x.r.focus();
        });
        form.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (picked[q] === null) return;
          if (!last) {
            q++;
            return show(true);
          }
          next.disabled = true;
          if (prev) prev.disabled = true;
          next.firstChild.textContent = t(L.quizChecking);
          const { data: res, error: err } = await sb.rpc("submit_quiz", { p_course: id, p_week: w, p_answers: picked });
          if (!box.isConnected) return;
          if (err) {
            const s = errNum(err, "wait");
            status.textContent = s != null ? t(L.quizWait, { s }) : explain(err);
            next.disabled = false;
            if (prev) prev.disabled = false;
            next.firstChild.textContent = t(L.quizCheck);
            return;
          }
          result(Array.isArray(res) ? res[0] : res);
        });
        const exit = btn(t(L.quizExit), "st-btn--text", back);
        box.replaceChildren(h("div", { class: "st-quiz__top" }, [h("p", { class: "st-week__num", text: t(L.quizTitle, { week: w, title: c.weeks[w].title }) }), exit]), h("p", { class: "st-quiz__count", text: t(L.quizCount, { n: q + 1, of: rows.length }) }), dots, form);
        sync();
        if (focus) form.querySelector("legend").focus({ preventScroll: true });
      };

      const result = (r) => {
        if (r.passed) prog[w] = { ...prog[w], passed_at: new Date().toISOString(), best_score: r.score };
        const n = nextWeek();
        const rg = ring("st-ring--score");
        const again = r.passed ? null : btn("", "st-btn--gold", () => quiz(w));
        const card = h("div", { class: "st-result", "data-result": r.passed ? "pass" : "fail" }, [
          h("div", { class: "st-result__ring" }, [rg, h("span", { text: `${r.score}/${r.total}` })]),
          h("h2", { class: "st-result__title", tabindex: "-1", text: t(r.passed ? (n < 0 ? L.passAll : L.pass) : L.fail, { week: w }) }),
          h("p", { class: "st-lede", text: t(r.passed ? (n < 0 ? L.lineDone : L.passText) : L.failText, { mark: 4 }) }),
          h("div", { class: "st-quiz__row" }, [
            r.passed ? (n < 0 ? btn(t(L.goCert), "st-btn--gold", () => (drawWeek(), goTo(certCard))) : btn(t(L.act.doneBtn, { week: n }), "st-btn--gold", () => (select(n), goTo(main)))) : again,
            btn(t(L.quizReview), "st-btn--text", back),
          ]),
        ]);
        box.replaceChildren(card);
        requestAnimationFrame(() => requestAnimationFrame(() => rg.set(r.score / r.total)));
        card.querySelector("h2").focus({ preventScroll: true });
        drawOverview();
        if (r.passed) {
          drawCert();
          confetti(card);
        } else {
          // The database allows one try every 30 seconds: count down instead of failing.
          const until = Date.now() + 30000;
          const paint = () => {
            const s = Math.ceil((until - Date.now()) / 1000);
            again.disabled = s > 0;
            again.firstChild.textContent = s > 0 ? t(L.againIn, { s }) : t(L.again);
            if (s <= 0 || !again.isConnected) clearInterval(iv);
          };
          const iv = setInterval(paint, 500);
          paint();
        }
      };
      show(false);
    }

    function confetti(card) {
      if (calm()) return;
      const bits = h("div", { class: "st-confetti", "aria-hidden": "true" }, Array.from({ length: 44 }, (_, i) => {
        const r = (a, b) => (a + Math.random() * (b - a)).toFixed(2);
        return h("i", { style: `--x:${r(-46, 46)}vw;--y:${r(-46, -12)}vh;--r:${r(-720, 720)}deg;--d:${r(0, 0.18)}s;--c:var(--st-c${i % 4})` });
      }));
      card.append(bits);
      setTimeout(() => bits.remove(), 3600);
    }

    /* --- certificate --- */
    function drawCert() {
      const done = passedCount();
      const ready = done === total;
      const full = ((user.user_metadata || {}).full_name || "").trim();
      const award = awardPaper(full || t(L.certYour), t(c.title));
      const paper = h("div", { class: "st-paper", "aria-hidden": "true", "data-locked": ready || certId ? null : "" }, [award]);
      const side = h("div", { class: "st-cert__side" }, [
        h("h2", { class: "st-cert__title", text: t(certId ? L.certHave : ready ? L.certReady : L.certTitle) }),
        h("p", { class: "st-cert__text", text: t(certId ? L.certHaveText : ready ? L.certReadyText : c.reward) }),
      ]);
      if (certId) side.append(h("a", { class: "st-btn st-btn--gold", href: `certificate.html?id=${encodeURIComponent(certId)}` }, [h("span", { text: t(L.certView) })]));
      else if (ready) side.append(claimForm(award));
      else
        side.append(
          h("ol", { class: "st-pips", role: "img", "aria-label": t(L.certCount, { done }) }, c.weeks.map((_, w) => h("li", { "data-on": stateOf(w) === "passed" ? "" : null }))),
          h("p", { class: "st-cert__count", text: t(L.certCount, { done }) })
        );
      side.append(h("p", { class: "st-cert__small", text: t(c.rewardSmall) }));
      certCard.replaceChildren(paper, side);
    }

    function claimForm(preview) {
      const input = h("input", { class: "st-input", type: "text", id: "st-cert-name", name: "full_name", autocomplete: "name", maxlength: "80", "aria-describedby": "st-cert-error" });
      input.value = ((user.user_metadata || {}).full_name || "").trim();
      input.addEventListener("input", () => preview.setName(input.value.trim() || t(L.certYour)));
      const err = h("p", { class: "st-cert__error", id: "st-cert-error", role: "alert" });
      const b = btn(t(L.certClaim), "st-btn--gold");
      b.type = "submit";
      const form = h("form", { class: "st-claim", novalidate: "" }, [h("label", { for: "st-cert-name", text: t(L.certName) }), h("div", { class: "st-claim__row" }, [input, b]), err]);
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const name = input.value.replace(/\s+/g, " ").trim();
        if (name.length < 2 || name.length > 80) {
          err.textContent = t(L.certBadName);
          return input.focus();
        }
        b.disabled = true;
        const { data, error } = await sb.rpc("claim_certificate", { p_course: id, p_name: name });
        b.disabled = false;
        if (error || !data) return void (err.textContent = explain(error));
        certId = data;
        drawOverview();
        drawCert();
        drawWeek();
        certCard.querySelector(".award").setName(name);
      });
      return form;
    }

    // Coming back from the lecture tab: the countdown moved on while this tab slept.
    doc.addEventListener("visibilitychange", () => {
      if (!doc.hidden && main.contains(actionBox) && stateOf(cur) === "started") drawAction();
    });

    const hash = /^#week-(\d+)$/.exec(location.hash);
    cur = hash && Number(hash[1]) < total ? Number(hash[1]) : Math.max(0, nextWeek());
    drawOverview();
    drawWeek();
    drawCert();
    requestAnimationFrame(() => centreStop("auto"));
    return root;
  }

  /* ---------- certificate.html: show and verify one certificate ---------- */
  async function initCertificate() {
    const el = doc.querySelector("[data-certificate]");
    if (!el) return;
    const T = C.institute.certificate;
    const $ = (sel) => el.querySelector(sel);
    $("[data-cert-small]").textContent = tpl(T.small);
    const fail = (text) => {
      $("[data-cert-card]").hidden = true;
      $("[data-cert-status]").textContent = text;
    };
    const certId = new URLSearchParams(location.search).get("id") || "";
    const sb = backend();
    if (!sb) return fail(tpl(T.offline));
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(certId)) return fail(tpl(T.missing));
    const { data, error } = await sb.rpc("verify_certificate", { p_id: certId });
    if (error) return fail(tpl(T.offline));
    const r = Array.isArray(data) ? data[0] : data;
    if (!r) return fail(tpl(T.missing));
    const card = $("[data-cert-card]");
    card.replaceChildren(
      awardPaper(r.full_name, r.course_title, {
        based: r.based_on,
        date: `${tpl(T.issued)} ${new Date(r.issued_at).toLocaleDateString("en-GB", { year: "numeric", month: "long", day: "numeric" })}`,
        url: `${location.origin}${location.pathname}?id=${certId}`,
      })
    );
    doc.title = `${r.full_name} · ${tpl(T.title)} · ${C.INSTITUTE_NAME}`;
    card.hidden = false;
    $("[data-cert-status]").textContent = "";
    const pr = $("[data-cert-print]");
    pr.hidden = false;
    pr.addEventListener("click", () => window.print());
  }

  /* ---------- accounts (Supabase) ---------- */
  /* ---------- the payment window: terms, then the QR (only here), then the UPI reference ----------
     Needs the <dialog data-pay> markup on the page (account.html, course pages). */
  function payWindow(sb, opts = {}) {
    const A = C.account;
    const S = A.shop;
    const inr = (n) => Number(n).toLocaleString("en-IN");
    const setError = (field, msg) => {
      const wrap = field.closest(".field");
      field.setAttribute("aria-invalid", String(!!msg));
      wrap.classList.toggle("is-invalid", !!msg);
      wrap.querySelector(".field__error").textContent = msg || "";
      return !msg;
    };
    const busy = (form, on) => {
      form.querySelectorAll("button[type=submit]").forEach((b) => (b.disabled = on));
      form.classList.toggle("is-busy", on);
    };

    const dlg = doc.querySelector("[data-pay]");
    if (!dlg || !sb) return () => opts.onError && opts.onError();
    const steps = [...dlg.querySelectorAll("[data-step]")];
    const qrBox = dlg.querySelector("[data-pay-qr]");
    const agree = dlg.querySelector("[data-pay-agree]");
    const nextBtn = dlg.querySelector("[data-pay-next]");
    const payForm = dlg.querySelector("[data-pay-form]");
    const payStatus = dlg.querySelector("[data-pay-status]");
    const P$ = C.PAYMENTS || {};
    let paying = null; // { item, user, ref }

    const step = (name) => steps.forEach((s) => (s.hidden = s.dataset.step !== name));
    const newRef = () => {
      const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
      const bytes = crypto.getRandomValues(new Uint8Array(6));
      return "ORX-" + [...bytes].map((b) => abc[b % abc.length]).join("");
    };
    const upiLink = (item, ref) =>
      "upi://pay?" +
      [
        ["pa", P$.UPI_ID],
        ["pn", P$.UPI_NAME],
        ["am", Number(item.buy.price).toFixed(2)],
        ["cu", "INR"],
        ["tn", `${ref} ${tpl(item.name)}`],
      ]
        // keep the "@" of the UPI ID as-is; some UPI apps do not decode it
        .map(([k, v]) => `${k}=${encodeURIComponent(v).replace(/%40/g, "@")}`)
        .join("&");

    // On a course page the checkout is part of the page (a <section>), not a pop-up.
    const inline = dlg.tagName !== "DIALOG";
    const host = inline ? dlg.closest(".course") : null;
    const show = () => {
      if (!inline) return dlg.showModal();
      dlg.hidden = false;
      if (host) host.classList.add("is-checkout");
      dlg.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
    };
    const closed = () => {
      qrBox.replaceChildren();
      const user = paying && paying.user;
      paying = null;
      if (opts.onClose) opts.onClose(user);
    };
    if (inline)
      dlg.querySelectorAll("[data-pay-close]").forEach((b) =>
        b.addEventListener("click", () => {
          dlg.hidden = true;
          if (host) host.classList.remove("is-checkout");
          closed();
        })
      );

    function openPay(item, user) {
      if (!P$.UPI_ID || (!inline && typeof dlg.showModal !== "function")) return void (opts.onError && opts.onError());
      paying = { item, user, ref: newRef() };
      const name = tpl(item.name);
      dlg.querySelector("[data-pay-title]").textContent = tpl(S.payTitle, { product: name });
      dlg.querySelector("[data-pay-price]").textContent = `₹${inr(item.buy.price)}`;
      agree.checked = false;
      nextBtn.disabled = true;
      payForm.reset();
      setError(payForm.elements.utr, "");
      payStatus.textContent = "";
      qrBox.replaceChildren();
      step("terms");
      show();
    }

    agree.addEventListener("change", () => (nextBtn.disabled = !agree.checked));
    nextBtn.addEventListener("click", () => {
      if (!paying || !agree.checked) return;
      const { item, ref } = paying;
      const uri = upiLink(item, ref);
      // The QR exists only while this step is open.
      if (window.qrcode) {
        const qr = window.qrcode(0, "M");
        qr.addData(uri);
        qr.make();
        qrBox.innerHTML = qr.createSvgTag({ cellSize: 6, margin: 3, scalable: true, alt: "UPI payment QR code" });
      }
      dlg.querySelector("[data-pay-payee]").textContent = `${P$.UPI_NAME} · ${P$.UPI_ID}`;
      dlg.querySelector("[data-pay-note]").textContent = tpl(S.scanNote, { price: inr(item.buy.price), ref });
      dlg.querySelector("[data-pay-app]").setAttribute("href", uri);
      step("pay");
      payForm.elements.utr.focus({ preventScroll: true });
    });

    payForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!paying) return;
      const field = payForm.elements.utr;
      const utr = field.value.replace(/\D/g, "");
      if (!setError(field, /^\d{12}$/.test(utr) ? "" : S.utrError)) return field.focus();
      busy(payForm, true);
      const { error } = await sb.from("orders").insert({ product: paying.item.buy.id, ref: paying.ref, utr });
      busy(payForm, false);
      if (error) {
        if (error.code === "23505" && /utr/i.test(error.message)) return void setError(field, tpl(S.utrUsed));
        if (error.code !== "23505") return void (payStatus.textContent = /not on sale/i.test(error.message) ? S.offSale : A.errors.generic);
        // 23505 on orders_one_open: an order is already waiting, which is fine.
      }
      qrBox.replaceChildren();
      dlg.querySelector("[data-pay-done]").textContent = tpl(opts.done || S.done, { product: tpl(paying.item.name) });
      step("done");
      if (inline) {
        dlg.scrollIntoView({ behavior: reduceMotion.matches ? "auto" : "smooth", block: "start" });
        if (opts.onPaid) opts.onPaid();
      }
    });

    if (!inline) dlg.addEventListener("close", closed);

    return openPay;
  }

  function initAccount() {
    const el = doc.querySelector("[data-account]");
    if (!el) return;
    const A = C.account;
    const B = C.BACKEND || {};
    const $ = (sel) => el.querySelector(sel);
    const views = [...el.querySelectorAll("[data-view]")];
    const titleEl = $("[data-account-title]");
    const ledeEl = $("[data-account-lede]");

    const show = (name, head, extra) => {
      views.forEach((v) => (v.hidden = v.dataset.view !== name));
      if (head) {
        titleEl.textContent = tpl(head.title, extra);
        ledeEl.textContent = tpl(head.lede, extra);
        ledeEl.hidden = !head.lede;
      }
    };

    if (!B.SUPABASE_URL || !B.SUPABASE_ANON_KEY || !window.supabase) {
      show("setup", A.heads.setup);
      return;
    }

    const sb = window.supabase.createClient(B.SUPABASE_URL, B.SUPABASE_ANON_KEY);
    const here = location.origin + location.pathname;
    const params = new URLSearchParams(location.search);
    const trackOf = (key) => A.tracks.find((t) => t.key === key);
    const products = C.products.items.map((p) => p.name);
    const wanted = trackOf(params.get("apply")) ? params.get("apply") : "";
    // Products that can be bought, and the one in ?buy= (if any).
    const shopItems = [
      ...C.products.items.filter((p) => p.buy),
      ...C.institute.courses.items
        .filter((c) => c.access && !c.soon)
        .map((c) => ({ name: c.access.name, description: c.access.blurb, buy: { id: c.access.id, price: c.access.price }, service: c.access, page: c.page })),
    ];
    let buying = shopItems.find((p) => p.buy.id === params.get("buy")) || null;
    const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
    const phoneOk = (v) => /^\+?[0-9\s\-()]{7,20}$/.test(v) && v.replace(/\D/g, "").length >= 7;
    const fmtDate = (d) => new Date(d).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    const setError = (field, msg) => {
      const wrap = field.closest(".field");
      field.setAttribute("aria-invalid", String(!!msg));
      wrap.classList.toggle("is-invalid", !!msg);
      wrap.querySelector(".field__error").textContent = msg || "";
      return !msg;
    };
    const busy = (form, on) => {
      form.querySelectorAll("button[type=submit]").forEach((b) => (b.disabled = on));
      form.classList.toggle("is-busy", on);
    };

    /* --- sign up / sign in / forgot --- */
    const form = $("[data-auth]");
    const status = $("[data-auth-status]");
    const f = form.elements;
    const projectField = $("[data-project-field]");
    let mode = "signup";

    const syncProject = () => (projectField.hidden = f.track.value !== "projects");
    f.track.value = wanted || A.tracks[0].key;
    if (products.includes(params.get("project"))) f.project.value = params.get("project");
    f.track.addEventListener("change", syncProject);
    syncProject();

    const setMode = (next) => {
      mode = next;
      form.querySelectorAll("[data-only]").forEach((n) => (n.hidden = n.dataset.only !== mode));
      form.querySelectorAll("[data-not]").forEach((n) => (n.hidden = n.dataset.not === mode));
      el.querySelectorAll(".tabs__tab").forEach((t) => t.setAttribute("aria-selected", String(t.dataset.mode === mode)));
      $("[data-auth-submit]").textContent = A.submit[mode];
      f.password.autocomplete = mode === "signup" ? "new-password" : "current-password";
      [f.name, f.phone, f.email, f.password].forEach((x) => setError(x, ""));
      status.textContent = "";
      if (mode === "signup") syncProject();
      // Arriving to buy something: no application needed, and the heading says why they are here.
      const trackRow = f.track.closest(".form__row");
      if (buying && mode === "signup") trackRow.hidden = true;
      show("auth", buying && mode !== "forgot" ? A.heads.buy : A.heads[mode], buying ? { product: tpl(buying.name) } : null);
    };
    el.querySelectorAll(".tabs__tab").forEach((t) => t.addEventListener("click", () => setMode(t.dataset.mode)));
    $("[data-forgot]").addEventListener("click", () => setMode("forgot"));
    $("[data-back]").addEventListener("click", () => setMode("signin"));
    $("[data-to-signin]").addEventListener("click", () => setMode("signin"));

    const toggle = $("[data-pw-toggle]");
    toggle.textContent = A.show;
    toggle.addEventListener("click", () => {
      const reveal = f.password.type === "password";
      f.password.type = reveal ? "text" : "password";
      toggle.textContent = reveal ? A.hide : A.show;
      toggle.setAttribute("aria-pressed", String(reveal));
    });

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      status.textContent = "";
      const email = f.email.value.trim();
      const password = f.password.value;
      const name = f.name.value.trim();
      const phone = f.phone.value.trim();
      const checks = [];
      if (mode === "signup") checks.push([f.name, name.length >= 2 ? "" : A.errors.name]);
      if (mode === "signup") checks.push([f.phone, phoneOk(phone) ? "" : A.errors.phone]);
      checks.push([f.email, emailOk(email) ? "" : A.errors.email]);
      if (mode === "signup") checks.push([f.password, password.length >= 8 ? "" : A.errors.password]);
      if (mode === "signin") checks.push([f.password, password ? "" : A.errors.passwordMissing]);
      const bad = checks.filter(([field, msg]) => !setError(field, msg));
      if (bad.length) return bad[0][0].focus();

      busy(form, true);
      try {
        if (mode === "signup") {
          const track = buying ? "" : f.track.value;
          const { data, error } = await sb.auth.signUp({
            email,
            password,
            options: {
              emailRedirectTo: here,
              // Read by the database trigger, which creates the profile and the first application.
              // full_name and phone also appear in the welcome email (supabase/email-confirm-signup.html).
              data: { full_name: name, phone, apply_track: track, apply_project: track === "projects" ? f.project.value : "" },
            },
          });
          if (error) status.textContent = /registered|exists/i.test(error.message) ? A.errors.exists : error.message || A.errors.generic;
          else if (data.user && data.user.identities && data.user.identities.length === 0) status.textContent = A.errors.exists;
          else if (!data.session) {
            $("[data-confirm-text]").textContent = tpl(A.confirm.text, { address: email });
            show("confirm", A.heads.confirm);
          }
          // With a session, onAuthStateChange opens the dashboard.
        } else if (mode === "signin") {
          const { error } = await sb.auth.signInWithPassword({ email, password });
          if (error) status.textContent = /confirm/i.test(error.message) ? A.errors.unconfirmed : A.errors.signin;
        } else {
          const { error } = await sb.auth.resetPasswordForEmail(email, { redirectTo: here });
          status.textContent = error && error.status === 429 ? error.message : A.messages.resetSent;
        }
      } catch (err) {
        status.textContent = A.errors.generic;
      }
      busy(form, false);
      f.password.value = "";
    });

    /* --- choose a new password (arriving from the reset email) --- */
    let recovering = false;
    const resetForm = $("[data-reset]");
    resetForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      const field = resetForm.elements.password;
      if (!setError(field, field.value.length >= 8 ? "" : A.errors.password)) return field.focus();
      busy(resetForm, true);
      const { data, error } = await sb.auth.updateUser({ password: field.value });
      busy(resetForm, false);
      if (error) return void ($("[data-reset-status]").textContent = error.message || A.errors.generic);
      field.value = "";
      recovering = false;
      loadDash(data.user, A.messages.passwordSaved);
    });

    /* --- dashboard --- */
    const dashStatus = $("[data-dash-status]");
    const row = (title, meta, side) =>
      h("li", { class: "dash__row" }, [
        h("div", null, [h("p", { class: "dash__title", text: title }), meta ? h("p", { class: "dash__meta", text: meta }) : null]),
        side || null,
      ]);
    const empty = (text) => h("li", { class: "dash__empty", text });

    // ?next=institute.html#course-python sends people back after signing in (same-site pages only).
    const nextPage = /^[a-z0-9-]+\.html(#[a-z0-9-]+)?$/i.test(params.get("next") || "") ? params.get("next") : "";
    async function loadDash(user, message) {
      if (nextPage) {
        location.replace(nextPage);
        return;
      }
      const meta = user.user_metadata || {};
      const name = (meta.full_name || "").trim();
      show("dash", A.heads.dash, { first: name.split(/\s+/)[0] || user.email });
      dashStatus.textContent = message || "";

      $("[data-details]").replaceChildren(
        ...[[A.fields.name, name || "—"], [A.fields.email, user.email], [A.fields.phone, meta.phone || "—"], [A.dash.since, fmtDate(user.created_at)]].flatMap(([k, v]) => [
          h("dt", { class: "eyebrow", text: k }),
          h("dd", { text: v }),
        ])
      );

      // Row-level security in the database returns only this person's rows.
      const [apps, enrolled] = await Promise.all([
        sb.from("applications").select("id, track, project, status, created_at").order("created_at"),
        sb.from("enrollments").select("created_at, courses(id, title, description, content_url)").order("created_at"),
      ]);
      if (apps.error || enrolled.error) dashStatus.textContent = A.errors.generic;
      const mine = apps.data || [];
      const label = (a) => (trackOf(a.track) ? tpl(trackOf(a.track).label) : a.track) + (a.project ? ` · ${a.project}` : "");

      $("[data-apps]").replaceChildren(
        ...(mine.length
          ? mine.map((a) => row(label(a), fmtDate(a.created_at), h("span", { class: "dash__status eyebrow", "data-status": a.status, text: A.statuses[a.status] || a.status })))
          : [empty(A.dash.noApplications)])
      );

      // Everything not yet applied for; "projects" offers one button per product.
      const has = (track, project) => mine.some((a) => a.track === track && (a.project || "") === project);
      const options = A.tracks
        .flatMap((t) => (t.key === "projects" ? products.map((p) => ({ track: t.key, project: p, text: p })) : [{ track: t.key, project: "", text: tpl(t.label) }]))
        .filter((o) => !has(o.track, o.project));
      $("[data-apply-more]").replaceChildren(
        ...(options.length ? [h("p", { class: "eyebrow dash__more", text: A.dash.applyMore })] : []),
        ...options.map((o) => {
          const b = h("button", { class: "chip" + (o.track === wanted ? " is-wanted" : ""), type: "button", text: o.text });
          b.addEventListener("click", async () => {
            b.disabled = true;
            const { error } = await sb.from("applications").insert({ track: o.track, project: o.project });
            loadDash(user, error ? (error.code === "23505" ? A.errors.duplicate : A.errors.generic) : A.dash.applied);
          });
          return b;
        })
      );

      loadShop(user);
      loadAdmin();

      const courses = (enrolled.data || []).map((r) => r.courses).filter(Boolean);
      $("[data-courses]").replaceChildren(
        ...(courses.length
          ? courses.map((c) => {
              const safe = /^https?:\/\//i.test(c.content_url || "");
              const link = safe
                ? h("a", { class: "cta", href: c.content_url, target: "_blank", rel: "noopener noreferrer" }, [h("span", { class: "cta__text", text: A.dash.open }), arrow()])
                : null;
              return row(c.title, c.description, link);
            })
          : [empty(A.dash.noCourses)])
      );
    }

    /* --- products: buy by UPI, download once approved --- */
    const S = A.shop;
    const shopStatus = $("[data-shop-status]");
    const inr = (n) => Number(n).toLocaleString("en-IN");

    async function loadShop(user) {
      if (!shopItems.length) return;
      const { data, error } = await sb
        .from("orders")
        .select("id, product, status, created_at")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) shopStatus.textContent = A.errors.generic;
      const orders = data || [];
      const latest = (id) => orders.find((o) => o.product === id);

      $("[data-shop]").replaceChildren(
        ...shopItems.map((p) => {
          const o = latest(p.buy.id);
          const name = tpl(p.name);
          const buyBtn = () => {
            const b = h("button", { class: "button pay__buy", type: "button" }, [h("span", { text: tpl(S.buy, { price: inr(p.buy.price) }) }), arrow()]);
            b.addEventListener("click", () => openPay(p, user));
            return b;
          };
          if (!o) return row(name, tpl(p.description), buyBtn());
          if (o.status === "approved" && p.service) return row(name, tpl(p.service.active), h("a", { class: "cta", href: p.page || "institute.html#courses" }, [h("span", { class: "cta__text", text: S.toCourse }), arrow()]));
          if (o.status === "approved") {
            const b = h("button", { class: "button", type: "button" }, [h("span", { text: S.download }), arrow()]);
            b.addEventListener("click", () => download(p, b));
            return row(name, S.approved, b);
          }
          if (o.status === "pending")
            return row(name, S.pending, h("span", { class: "dash__status eyebrow", "data-status": "reviewing", text: S.checking }));
          return row(name, tpl(S.rejected), buyBtn());
        })
      );

      // Came here from a "Buy" button: open the payment window once, if there is nothing open already.
      if (buying) {
        const item = buying;
        buying = null;
        history.replaceState(null, "", location.pathname);
        const o = latest(item.buy.id);
        if (!o || o.status === "rejected") openPay(item, user);
      }
    }

    async function download(p, btn) {
      btn.disabled = true;
      shopStatus.textContent = S.downloading;
      const prod = await sb.from("products").select("file_path, file_name").eq("id", p.buy.id).single();
      const link = prod.data
        ? await sb.storage.from("products").createSignedUrl(prod.data.file_path, 120, { download: prod.data.file_name || true })
        : { error: prod.error };
      btn.disabled = false;
      if (link.error || !link.data) return void (shopStatus.textContent = A.errors.generic);
      shopStatus.textContent = "";
      location.href = link.data.signedUrl;
    }

    /* --- the payment window (shared with the course pages) --- */
    const openPay = payWindow(sb, {
      onError: () => (shopStatus.textContent = A.errors.generic),
      onClose: (user) => user && loadShop(user),
    });

    /* --- admin: approve or reject payments (only works for accounts in the admins table) --- */
    const adminStatus = $("[data-admin-status]");
    async function loadAdmin() {
      const panel = $("[data-admin]");
      const isAdmin = await sb.rpc("is_admin");
      panel.hidden = !(isAdmin && isAdmin.data === true);
      if (panel.hidden) return;
      const { data, error } = await sb.from("orders_overview").select("*").eq("status", "pending").order("created_at");
      if (error) return void (adminStatus.textContent = A.errors.generic);
      const T = A.admin;
      $("[data-admin-list]").replaceChildren(
        ...(data.length
          ? data.map((o) => {
              const act = (status, text, cls) => {
                const b = h("button", { class: cls, type: "button", text });
                b.addEventListener("click", async () => {
                  b.disabled = true;
                  const res = await sb.from("orders").update({ status }).eq("id", o.id);
                  adminStatus.textContent = res.error ? A.errors.generic : "";
                  loadAdmin();
                });
                return b;
              };
              return h("li", { class: "dash__row admin__row" }, [
                h("div", null, [
                  h("p", { class: "dash__title", text: `₹${inr(o.amount_inr)} · ${o.product} · ${o.full_name || o.email}` }),
                  h("p", { class: "dash__meta", text: `${o.email} · ${o.phone || "—"} · ${fmtDate(o.created_at)}` }),
                  h("p", { class: "dash__meta admin__ids", text: `UTR ${o.utr} · ${o.ref}` }),
                  h("p", { class: "dash__meta", text: tpl(T.check, { amount: inr(o.amount_inr), utr: o.utr }) }),
                ]),
                h("div", { class: "admin__actions" }, [act("approved", T.approve, "button"), act("rejected", T.reject, "button button--ghost")]),
              ]);
            })
          : [empty(T.none)])
      );
      const enq = await sb.from("enquiries").select("id, name, email, phone, program, created_at").order("created_at", { ascending: false }).limit(50);
      if (enq.error) return void (adminStatus.textContent = A.errors.generic);
      $("[data-admin-enquiries]").replaceChildren(
        ...(enq.data.length
          ? enq.data.map((q) =>
              h("li", { class: "dash__row" }, [
                h("div", null, [
                  h("p", { class: "dash__title", text: `${q.name} · ${q.program}` }),
                  h("p", { class: "dash__meta", text: `${q.email} · ${q.phone} · ${fmtDate(q.created_at)}` }),
                ]),
              ])
            )
          : [empty(T.noEnquiries)])
      );
    }

    $("[data-signout]").addEventListener("click", () => sb.auth.signOut());

    show("loading");
    sb.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY") recovering = true;
      // Deferred: Supabase must not be called from inside this callback.
      setTimeout(() => {
        if (recovering && session) show("reset", A.heads.reset);
        else if (session) {
          if (event !== "TOKEN_REFRESHED" && event !== "USER_UPDATED") loadDash(session.user);
        } else setMode(mode === "forgot" ? "signin" : mode);
      }, 0);
    });
  }

  /* ---------- home: About. The two halves of the logo slide together as the section scrolls in ---------- */
  function initHalves() {
    const sec = doc.querySelector("[data-halves]");
    if (!sec || reduceMotion.matches) return;
    const mark = sec.querySelector(".halves__mark");
    let raf = 0, near = false;
    const update = () => {
      raf = 0;
      const r = mark.getBoundingClientRect();
      const vh = window.innerHeight;
      // starts as the logo comes into view, meets when its middle is a little below the middle of the screen
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.42 + r.height / 2)));
      sec.style.setProperty("--apart", Math.pow(1 - p, 1.6).toFixed(4));
      sec.classList.toggle("is-joined", p === 1);
    };
    const kick = () => {
      if (near && !raf) raf = requestAnimationFrame(update);
    };
    new IntersectionObserver(([entry]) => {
      near = entry.isIntersecting;
      kick();
    }, { rootMargin: "20% 0px" }).observe(sec);
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    update();
  }

  /* ---------- watermarks: faint marks, grids and mascots behind sections ---------- */
  const MARK_OUTLINE =
    '<svg viewBox="0 0 370 530" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.2" vector-effect="non-scaling-stroke"><path d="M0 4 43 110 184 221 327 110 369 4V144L184 287 0 144Z"/><path d="M0 170 163 293 133 330 52 267Z"/><path d="M369 166 315 266 234 333V485L184 528 134 485V331L184 307Z"/></g></svg>';
  function initWatermarks() {
    doc.querySelectorAll("[data-wm]").forEach((sec) => {
      if (sec.querySelector(":scope > .wm")) return;
      const kinds = sec.getAttribute("data-wm").split(/\s+/);
      const wm = h("div", { class: "wm", "aria-hidden": "true" });
      if (kinds.includes("grid")) wm.append(h("div", { class: "wm__grid" }));
      if (kinds.includes("mark")) {
        const m = h("div", { class: "wm__mark", "data-parallax": "-0.06" });
        m.innerHTML = MARK_OUTLINE; // static, trusted markup
        wm.append(m);
      }
      if (kinds.includes("mascots")) {
        // one tile holds two tiny mascot bodies; an SVG pattern repeats it
        const body = (MASCOT_SVG.match(/<g fill="#DC2528" fill-rule="evenodd">[\s\S]*?<\/g>/) || [""])[0].replace('fill="#DC2528"', 'fill="currentColor"');
        const id = "wm-m-" + Math.random().toString(36).slice(2, 8);
        const pat = svgEl("svg", { class: "wm__tile", "aria-hidden": "true", focusable: "false" });
        pat.innerHTML = // static, trusted markup
          `<defs><pattern id="${id}" width="150" height="150" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">` +
          `<g transform="translate(14 10) scale(0.09) translate(-430 -330)">${body}</g>` +
          `<g transform="translate(92 86) scale(0.06) translate(-430 -330)" opacity="0.6">${body}</g>` +
          `</pattern></defs><rect width="100%" height="100%" fill="url(#${id})"/>`;
        wm.append(pat);
      }
      sec.classList.add("has-wm");
      sec.prepend(wm);
    });
  }

  /* ---------- details: grain, scroll progress, cursor spotlights, decoding labels ---------- */
  function initDetails() {
    // reading progress
    const bar = h("div", { class: "progress", "aria-hidden": "true" }, [h("span")]);
    doc.body.append(bar, h("div", { class: "grain", "aria-hidden": "true" }));
    let tick = false;
    const onScroll = () => {
      if (tick) return;
      tick = true;
      requestAnimationFrame(() => {
        tick = false;
        const max = doc.documentElement.scrollHeight - innerHeight;
        bar.firstChild.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`;
      });
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    // spotlight + corner ticks on cards
    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    const SPOT = ".pillar, .fact, .pcard__inner, .os-card, .passes__tab, .dash__block, .program, .step, .stat, .works li";
    doc.querySelectorAll(SPOT).forEach((el) => {
      el.classList.add("spot");
      el.append(h("span", { class: "spot__glow", "aria-hidden": "true" }), h("span", { class: "spot__ticks", "aria-hidden": "true" }));
    });
    if (fine) {
      doc.addEventListener(
        "pointermove",
        (e) => {
          const el = e.target.closest && e.target.closest(".spot");
          if (!el) return;
          const r = el.getBoundingClientRect();
          el.style.setProperty("--mx", `${(e.clientX - r.left).toFixed(0)}px`);
          el.style.setProperty("--my", `${(e.clientY - r.top).toFixed(0)}px`);
        },
        { passive: true }
      );
    }

    // labels "decode" into place the first time they are seen
    if (reduceMotion.matches || !("IntersectionObserver" in window)) return;
    const GLYPHS = "<>/\\\\#*01ORX%&";
    const targets = [...doc.querySelectorAll(".eyebrow")]
      .flatMap((e) => (e.children.length ? [...e.querySelectorAll(":scope > span")] : [e]))
      .filter((e) => !e.children.length && e.textContent.trim().length > 2 && e.textContent.length < 48 && !e.closest(".pay, .pass"));
    const scramble = (el) => {
      const final = el.textContent;
      const start = performance.now();
      const dur = 700;
      const frame = (now) => {
        const t = Math.min(1, (now - start) / dur);
        const fixed = Math.floor(t * final.length);
        el.textContent = [...final]
          .map((ch, i) => (i < fixed || ch === " " ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
          .join("");
        if (t < 1) requestAnimationFrame(frame);
        else el.textContent = final;
      };
      requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          io.unobserve(en.target);
          scramble(en.target);
        }),
      { threshold: 0.6 }
    );
    targets.forEach((t) => io.observe(t));
  }

  /* ---------- the mascot comes alive: leans to the cursor, hops, jumps, naps ---------- */
  function initMascotLife() {
    if (reduceMotion.matches) return;
    const all = () => [...doc.querySelectorAll(".mascot-hi")];
    const seen = new Set();
    const io = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? seen.add(e.target) : seen.delete(e.target))));
    all().forEach((m) => io.observe(m));
    // mascots added later (dialogs, dashboards) are picked up on the next pointer move
    let known = all().length;

    const fine = matchMedia("(hover: hover) and (pointer: fine)").matches;
    let px = -1;
    let py = -1;
    let raf = 0;
    const lean = () => {
      raf = 0;
      seen.forEach((m) => {
        const r = m.getBoundingClientRect();
        const dx = px - (r.left + r.width / 2);
        const dy = py - (r.top + r.height / 2);
        const d = Math.hypot(dx, dy);
        const near = Math.max(0, 1 - d / 700);
        const ang = Math.max(-14, Math.min(14, (dx / 40) * near));
        m.style.setProperty("--lean", `${ang.toFixed(1)}deg`);
        m.style.setProperty("--peek", `${(Math.max(-1, Math.min(1, dy / 300)) * near * -4).toFixed(1)}%`);
      });
    };
    if (fine)
      addEventListener(
        "pointermove",
        (e) => {
          px = e.clientX;
          py = e.clientY;
          if (all().length !== known) {
            known = all().length;
            all().forEach((m) => io.observe(m));
          }
          if (!raf) raf = requestAnimationFrame(lean);
        },
        { passive: true }
      );

    // click: jump, spin and throw a few sparks
    doc.addEventListener("click", (e) => {
      const m = e.target.closest && e.target.closest(".mascot-hi");
      if (!m) return;
      m.classList.remove("is-jump");
      void m.offsetWidth;
      m.classList.add("is-jump");
      for (let i = 0; i < 8; i++) {
        const s = h("i", { class: "spark", style: `--a:${i * 45 + Math.random() * 20}deg;--r:${28 + Math.random() * 26}px` });
        m.append(s);
        setTimeout(() => s.remove(), 900);
      }
    });
    doc.addEventListener("animationend", (e) => {
      if (e.animationName === "mascot-jump") e.target.closest(".mascot-hi")?.classList.remove("is-jump");
    });

    // nap after a while with nothing happening; wake with a start
    let idleTimer = 0;
    const wake = () => {
      if (doc.body.classList.contains("is-idle")) {
        doc.body.classList.remove("is-idle");
        doc.body.classList.add("is-waking");
        setTimeout(() => doc.body.classList.remove("is-waking"), 700);
      }
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => doc.body.classList.add("is-idle"), 25000);
    };
    ["pointermove", "keydown", "scroll", "touchstart"].forEach((ev) => addEventListener(ev, wake, { passive: true }));
    wake();
  }

  /* ---------- any element marked data-mascot-slot gets the mascot ---------- */
  function initMascotSlots() {
    doc.querySelectorAll("[data-mascot-slot]").forEach((el) => {
      el.innerHTML = MASCOT_SVG;
      el.setAttribute("aria-hidden", "true");
      const say = el.getAttribute("data-mascot-say");
      if (say) el.append(h("span", { class: "mascot-hi__bubble", text: say }));
    });
  }

  /* ---------- home: boarding-pass tabs ---------- */
  function initPasses() {
    const root = doc.querySelector(".passes");
    if (!root) return;
    const tabs = [...root.querySelectorAll(".passes__tab")];
    const passes = [...root.querySelectorAll(".pass")];
    const select = (i, focus) => {
      tabs.forEach((t, j) => {
        t.setAttribute("aria-selected", String(i === j));
        t.tabIndex = i === j ? 0 : -1;
      });
      passes.forEach((p, j) => {
        p.hidden = i !== j;
        if (i === j && !reduceMotion.matches) {
          p.classList.remove("is-entering");
          void p.offsetWidth;
          p.classList.add("is-entering");
        }
      });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener("click", () => select(i));
      t.addEventListener("keydown", (e) => {
        const dir = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (e.key === "Home") return e.preventDefault(), select(0, true);
        if (e.key === "End") return e.preventDefault(), select(tabs.length - 1, true);
        if (!dir) return;
        e.preventDefault();
        select((i + dir + tabs.length) % tabs.length, true);
      });
    });
    // arriving from a link like index.html#pass-internship opens that pass
    const fromHash = passes.findIndex((p) => "#" + p.id === location.hash);
    if (fromHash > 0) select(fromHash);
  }

  /* ---------- products: cards tilt towards the pointer ---------- */
  function initTilt() {
    if (reduceMotion.matches || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    doc.querySelectorAll("[data-tilt]").forEach((el) => {
      el.addEventListener("pointermove", (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
        el.style.setProperty("--rx", (-y * 7).toFixed(2) + "deg");
        el.style.setProperty("--gx", ((x + 0.5) * 100).toFixed(1) + "%");
        el.style.setProperty("--gy", ((y + 0.5) * 100).toFixed(1) + "%");
      });
      el.addEventListener("pointerleave", () => {
        el.style.setProperty("--rx", "0deg");
        el.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- account: the card tilts toward the cursor; the mascot shuts its eyes for passwords ---------- */
  function initAccountFx() {
    const panel = doc.querySelector(".account__panel");
    if (!panel) return;
    const pet = doc.querySelector(".mascot-hi--account");
    panel.addEventListener("focusin", (e) => {
      if (pet) pet.classList.toggle("is-shy", e.target.type === "password");
    });
    panel.addEventListener("focusout", () => pet && pet.classList.remove("is-shy"));
    panel.addEventListener("input", (e) => {
      if (!pet || e.target.type === "password") return;
      pet.classList.remove("is-hop");
      void pet.offsetWidth;
      pet.classList.add("is-hop");
    });
    if (reduceMotion.matches || !matchMedia("(hover: hover)").matches) return;
    panel.addEventListener("pointermove", (e) => {
      const r = panel.getBoundingClientRect();
      panel.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -4}deg`);
      panel.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 5}deg`);
    });
    panel.addEventListener("pointerleave", () => { panel.style.setProperty("--rx", "0deg"); panel.style.setProperty("--ry", "0deg"); });
  }

  /* ---------- products: the Elements window unfolds from a tilt as it scrolls into view ---------- */
  function initUnfold() {
    const els = [...doc.querySelectorAll("[data-unfold]")];
    if (!els.length) return;
    if (reduceMotion.matches) return els.forEach((el) => el.style.setProperty("--u", "1"));
    let ticking = false;
    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        const u = Math.min(1, Math.max(0, (vh - r.top) / (vh * 0.95)));
        el.style.setProperty("--u", u.toFixed(3));
      });
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- depth: layered elements drift a little as they pass through the view ---------- */
  function initDepth() {
    const els = [...doc.querySelectorAll("[data-depth]")];
    if (!els.length || reduceMotion.matches) return;
    let ticking = false;
    const update = () => {
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        const offset = r.top + r.height / 2 - vh / 2; // 0 when the parent is centred
        el.style.setProperty("--depth-y", (offset * parseFloat(el.dataset.depth)).toFixed(1) + "px");
      });
      ticking = false;
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
  }

  /* ---------- boot ---------- */
  applyMeta();
  bindText();
  renderLists();
  initWatermarks();
  initTheme();
  initHeader();
  initMenu();
  initReveal();
  initParallax();
  initMarquee();
  initShowcase();
  initProductNames();
  initHero();
  initForm();
  initAccount();
  addMarks();
  initDepth();
  initMascotSlots();
  initHalves();
  initPasses();
  initTilt();
  initUnfold();
  initAccountFx();
  initDetails();
  initMascotLife();
  initLearning();
  initCertificate();
  // Mascots peeping over the top edge of cards all over the site. Any element with
  // data-peek gets one ("right" or "sm" to vary); PEEK_SPOTS adds them to rendered cards.
  const PEEK_SPOTS = [
    [".pillars", "right"],
    [".inst-feature__plate", "right"],
    [".facts", "right"],
    [".steps", ""],
    [".weeks", "right"],
    [".fcourse__more", "right sm"],
  ];
  PEEK_SPOTS.forEach(([sel, mods]) => {
    const el = doc.querySelector(sel);
    if (el && !el.hasAttribute("data-peek")) el.setAttribute("data-peek", mods);
  });
  doc.querySelectorAll("[data-peek]").forEach((el) => {
    if (!el.querySelector(":scope > .peeker")) el.append(peeker(el.dataset.peek.split(" ").filter(Boolean).map((v) => `peeker--${v}`).join(" ")));
  });
  // Each mascot keeps its own rhythm, and they rest while off screen.
  const peekers = [...doc.querySelectorAll(".peeker")];
  peekers.forEach((p, i) => p.style.setProperty("--peek-delay", `${(0.8 + ((i * 2.3) % 7)).toFixed(1)}s`));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("is-resting", !e.isIntersecting)), { rootMargin: "120px 0px" });
    peekers.forEach((p) => io.observe(p));
  }
  scrollToHash();
})();
