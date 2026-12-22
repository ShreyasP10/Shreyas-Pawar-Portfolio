/**
 * The timeline tab: what is in motion and what is done.
 * Entries are curated here from repository metadata and READMEs — no roadmap
 * dates or unverified claims. Dated entries use the latest push to that
 * repository; entries with an explicit `when` range describe the work period
 * for that phase.
 */

export type TimelineStatus = 'planned' | 'now' | 'done'

export type TimelineLayout = 'text' | 'image-left' | 'image-right'

export interface TimelineImage {
  src: string
  alt: string
  caption?: string
  fit?: 'cover' | 'contain'
}

export interface TimelineEntry {
  id: string
  status: TimelineStatus
  date?: string
  when?: string
  title: string
  text: string
  layout?: TimelineLayout
  media?: TimelineImage
  tags?: string[]
  project?: string
  links?: { label: string; href: string }[]
}

/** Shown under the "Planned" heading, if any planned entries are added. */
export const plannedNote =
  'New repositories whose first commit landed in the last 7 days. Some also appear in progress or done.'

const timeline: TimelineEntry[] = [
  // ── In progress ────────────────────────────────────────────────────────
  {
    id: 'pcb-defect-detection',
    status: 'now',
    date: '2026-12-17',
    when: 'Started Dec 2026 · in progress',
    title: 'Real-time PCB defect detection — IPC-A-610 cited guidance',
    text: 'Real-time PCB defect detection with cited IPC-A-610 and BOM rework guidance by traceable evidence. Started in December 2026 and currently in progress.',
    tags: ['python', 'computer-vision', 'pcb', 'in-progress'],
    project:
      'Real-time-PCB-defect-detection-with-cited-IPC-A-610-and-BOM-rework-guidance-by-traceable-evidence',
    links: [
      {
        label: 'Repository',
        href: 'https://github.com/ShreyasP10/Real-time-PCB-defect-detection-with-cited-IPC-A-610-and-BOM-rework-guidance-by-traceable-evidence',
      },
    ],
  },
  {
    id: 'public-project',
    status: 'now',
    date: '2026-12',
    when: 'Started Dec 2026 · in progress',
    title: 'Public — December 2026 start',
    text: 'A public project started in December 2026 and currently in progress.',
    tags: ['in-progress'],
    project: 'Public',
  },
  {
    id: 'async-camera-reprojection',
    status: 'now',
    date: '2026-12-21',
    when: 'Started Dec 2026 · in progress',
    title: 'Asynchronous Camera Reprojection',
    text: 'Asynchronous camera reprojection work started in December 2026 and currently in progress.',
    tags: ['computer-vision', 'in-progress'],
    project: 'Asynchronous-Camera-Reprojection',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/Asynchronous-Camera-Reprojection' },
    ],
  },
  {
    id: 'dwt-unet-skull-stripping',
    status: 'now',
    date: '2026-12',
    when: 'Started Dec 2026 · in progress',
    title: 'DWT-UNet skull stripping & brain MRI segmentation',
    text: 'DWT-UNet based automated skull stripping and GM/WM/CSF segmentation of brain MRI. Started in December 2026 and currently in progress.',
    tags: ['medical-imaging', 'unet', 'segmentation', 'in-progress'],
    project: 'DWT-UNet-Based-Automated-Skull-Stripping-and-GM-WM-CSF-Segmentation-of-Brain-MRI',
  },
  {
    id: 'charger-watch',
    status: 'now',
    date: '2026-12-15',
    when: 'Started Dec 2026 · in progress',
    title: 'Charger Watch — laptop battery telemetry',
    text: 'Laptop charger and battery telemetry on the Windows taskbar: charge rate, temperature and power spikes. Started in December 2026.',
    tags: ['rust', 'windows', 'telemetry', 'in-progress'],
    project: 'charger-watch',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/charger-watch' }],
  },
  {
    id: 'samp-chat-in-dec',
    status: 'now',
    date: '2026-12',
    when: 'Dec 2026 contributions',
    title: 'Samp.Chat.In private communication platform — December contributions',
    text: 'Continued work on the private communication and productivity platform with whitelisted access, built with Atharva Mahajan. It brings chat, records, sharing, meetings, schedules and AI assistance together on a personal server, with strong privacy and access-control defaults.',
    tags: ['privacy', 'chat', 'ai', 'private'],
    project: 'samp-chat-in',
  },
  {
    id: 'stryva-dec',
    status: 'done',
    date: '2026-12',
    when: 'Dec 2026 · completed',
    title: 'Stryva DSA desktop app — completed',
    text: 'Stryva is marked complete: the private DSA practice desktop app built with Atharva Mahajan, working standalone and alongside Samp.Chat.In, with focused problem solving, progress tracking and clear visual explanations of data structures and algorithms.',
    tags: ['dsa', 'algorithms', 'visualization', 'desktop', 'private'],
    project: 'stryva',
  },
  {
    id: 'cropiq-mobile-oct-dec',
    status: 'done',
    date: '2026-12',
    when: 'Oct 2026 – Dec 2026 · completed',
    title: 'CropIQ mobile app — October to December updates (completed)',
    text: 'CropIQ is marked complete. The Android app, built with Atharva Mahajan and Maaz, identifies crop diseases with an on-device TensorFlow Lite CNN, recommends treatment and prevention, and pairs Firebase-synced updates with a Material 3 interface and companion web portal.',
    tags: ['android', 'tensorflow', 'firebase', 'mobile', 'private'],
    project: 'cropiq',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/CropIQ-Crop-Disease-Detection-App' },
      { label: 'Website', href: 'https://cropiq-web-portal.vercel.app' },
    ],
  },

  // ── Done ───────────────────────────────────────────────────────────────
  {
    id: 'portfolio-rebuild',
    status: 'done',
    date: '2026-12-13',
    title: 'Shreyas Pawar — portfolio (completed)',
    text: 'This portfolio is marked complete: a new overview, project pages and timeline rebuilt around live GitHub data, with realtime contributions, Stack analytics, LeetCode analytics and private project pages.',
    tags: ['nextjs', 'portfolio'],
    project: 'Shreyas-Pawar-Portfolio',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/Shreyas-Pawar-Portfolio' },
      { label: 'Live site', href: 'https://shreyas-pawar-portfolio.vercel.app' },
    ],
  },
  {
    id: 'samp-chat-in-jun-oct',
    status: 'done',
    date: '2026-10',
    when: 'Jun 2026 – Oct 2026',
    title: 'Samp.Chat.In private communication platform — Jun–Oct expansion',
    text: 'Jun–Oct expansion of the private communication and productivity platform with Atharva Mahajan: chat, records, sharing, meetings, schedules and AI assistance on a personal server, with strong privacy and access-control defaults.',
    tags: ['privacy', 'chat', 'ai', 'private'],
    project: 'samp-chat-in',
  },
  {
    id: 'stryva-jun-jul',
    status: 'done',
    date: '2026-07',
    when: 'Jun 2026 – Jul 2026',
    title: 'Stryva DSA desktop app — Jun–Jul practice build',
    text: 'Jun–Jul build of Stryva with Atharva Mahajan: a private DSA practice desktop app with focused problem sets, progress tracking and visual explanations that also works alongside Samp.Chat.In.',
    tags: ['dsa', 'algorithms', 'visualization', 'desktop', 'private'],
    project: 'stryva',
  },
  {
    id: 'cropiq-mobile-apr-may',
    status: 'done',
    date: '2026-05',
    when: 'Apr 2026 – May 2026',
    title: 'CropIQ mobile app — Apr–May disease detection build',
    text: 'Apr–May build of the CropIQ Android app with Atharva Mahajan and Maaz. It identifies crop diseases with an on-device TensorFlow Lite CNN, recommends treatment and prevention, and pairs Firebase-synced updates with a Material 3 interface and companion web portal.',
    tags: ['android', 'tensorflow', 'firebase', 'mobile', 'private'],
    project: 'cropiq',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/CropIQ-Crop-Disease-Detection-App' },
      { label: 'Website', href: 'https://cropiq-web-portal.vercel.app' },
    ],
  },
  {
    id: 'samp-chat-in-jan-apr',
    status: 'done',
    date: '2026-04',
    when: 'Jan 2026 – Apr 2026',
    title: 'Samp.Chat.In private communication platform — Jan–Apr foundations',
    text: 'Jan–Apr foundations for the private communication and productivity platform with Atharva Mahajan: whitelisted access, chat, records and sharing on a personal server, with strong privacy and access-control defaults.',
    tags: ['privacy', 'chat', 'ai', 'private'],
    project: 'samp-chat-in',
  },
  {
    id: 'stryva-jan-mar',
    status: 'done',
    date: '2026-03',
    when: 'Jan 2026 – Mar 2026',
    title: 'Stryva DSA desktop app — Jan–Mar foundations',
    text: 'Jan–Mar foundations for Stryva with Atharva Mahajan: focused DSA problem solving, progress tracking and clear visual explanations in a private desktop app that also works alongside Samp.Chat.In.',
    tags: ['dsa', 'algorithms', 'visualization', 'desktop', 'private'],
    project: 'stryva',
  },
  {
    id: 'lifelens-web',
    status: 'done',
    date: '2026-12-02',
    title: 'LifeLensIQ Web: extension and dashboard',
    text: 'The web half of LifeLensIQ: a Chrome extension that captures browser activity and a React dashboard for stats, charts and CSV/JSON export, sharing one Firestore schema with the Android app. Recent commits hardened the dashboard and extension against quota and rate-limit failures.',
    tags: ['react', 'firebase', 'chrome-extension'],
    project: 'LifeLensIQ-Web',
    links: [{ label: 'Live demo', href: 'https://life-lens-iq-web.vercel.app' }],
  },
  {
    id: 'chatrixz',
    status: 'done',
    date: '2026-08-30',
    title: 'Chatrixz anonymous encrypted group chat',
    text: 'Zero-login group chat PWA: pick a name, join or create a room with a 4-digit code, and exchange AES-256-GCM encrypted messages in real time. It also supports encrypted file and image sharing, WebRTC voice calls and push notifications.',
    media: {
      src: '/projects/chatrixz.png',
      alt: 'Chatrixz room-code screen',
    },
    tags: ['encryption', 'pwa', 'webrtc'],
    project: 'Chatrix',
    links: [{ label: 'Live demo', href: 'https://chatrix-khaki.vercel.app' }],
  },
  {
    id: 'lifelens-app',
    status: 'done',
    date: '2026-08-29',
    title: 'LifeLensIQ Android app',
    text: 'The Android half of LifeLensIQ: a Kotlin and Jetpack Compose app that records app usage, screen time, pickups, steps, charging and study sessions, then syncs bidirectionally with the web dashboard through Firestore.',
    tags: ['android', 'kotlin', 'firebase'],
    project: 'LifeLensIQ-App',
  },
  {
    id: 'camptel-ai',
    status: 'done',
    date: '2026-08-04',
    title: 'Camptel AI campus decision intelligence',
    text: 'Built for the Google Cloud Gen AI Academy: BigQuery, Gemini and NVIDIA RAPIDS cuDF turn academic, attendance, placement and student-engagement data into dashboards and natural-language answers.',
    media: {
      src: '/projects/camptel-ai.png',
      alt: 'Camptel AI campus analytics dashboard',
    },
    tags: ['nextjs', 'gemini', 'bigquery'],
    project: 'camptel-ai',
    links: [{ label: 'Live demo', href: 'https://camptel-ai.vercel.app' }],
  },
  {
    id: 'kepler-404',
    status: 'done',
    date: '2026-07-26',
    title: 'Kepler-404 thermal super-resolution',
    text: 'ISRO SAC BAH 2026 prototype that upsamples Landsat 9 thermal infrared from 200 m to 100 m and colourises it into an RGB composite, keeping the CRS and affine transform for GeoTIFF export. The current build uses a mock inference layer with the real model’s input/output contract.',
    media: {
      src: '/projects/kepler-404.png',
      alt: 'Kepler-404 thermal analysis interface',
    },
    tags: ['landsat', 'thermal', 'gis'],
    project: 'Kepler-404',
    links: [{ label: 'Live demo', href: 'https://kepler-404.vercel.app' }],
  },
  {
    id: 'smart-city-traffic',
    status: 'done',
    date: '2026-10-11',
    title: 'Smart-city traffic forecasting',
    text: 'An ML prototype that learns traffic patterns from historical data and live TomTom and weather inputs, calibrates US-trained patterns to Indian cities, and serves forecasts through a Streamlit dashboard and React views.',
    tags: ['ml', 'streamlit', 'traffic'],
    project: 'Smart-City-Traffic-Forcasting',
  },
  {
    id: 'offline-mesh',
    status: 'done',
    date: '2026-09-26',
    title: 'Offline mesh messaging for Android',
    text: 'Android mesh chat that discovers peers over BLE, connects over Wi-Fi Direct, relays messages hop by hop and adds store-and-forward plus delivery acknowledgements when the network drops.',
    tags: ['android', 'ble', 'wifi-direct'],
    project: 'Offline-Mesh-Communication-Android-Application',
  },
  {
    id: 'cropiq-web',
    status: 'done',
    date: '2026-09-24',
    title: 'CropIQ Web Portal',
    text: 'Next.js portal for the CropIQ Android app: a landing page and feature showcase, APK download and version tracking, support and feedback, and an admin dashboard with Firebase authentication and live statistics.',
    media: {
      src: '/projects/cropiq.jpg',
      alt: 'CropIQ crop care artwork',
    },
    tags: ['nextjs', 'firebase', 'agriculture'],
    project: 'CropIQ-Web-Portal',
  },
  {
    id: 'resolvance',
    status: 'done',
    date: '2026-09-12',
    title: 'Resolvance Sentinel-2 super-resolution',
    text: 'SIH26142 NTRO Sentinel-SRM entry: 3× super-resolution for Sentinel-2, taking 10 m bands to 3.3 m with spectral fidelity (SAM) and per-pixel uncertainty. Built fresh from the project documents, not as a Kepler-404 fork.',
    tags: ['remote-sensing', 'pytorch', 'super-resolution'],
    project: 'Resolvance',
  },
  {
    id: 'aura-agi',
    status: 'done',
    date: '2026-10-15',
    title: 'AURA-AGI desktop voice assistant',
    text: 'Desktop voice assistant that combines speech recognition, LLM routing, vision, image generation and system control behind a single hotword. Recent commits focused on security, stability and documentation.',
    tags: ['python', 'llm', 'computer-vision'],
    project: 'AURA-AGI',
  },
  {
    id: 'sih-internal',
    status: 'done',
    date: '2026-09-01',
    title: 'SentinelARC agentic cybersecurity assistant',
    text: 'SIH26S01 pipeline that ingests and normalises logs, runs detection and correlation, then produces risk, explanation, response and report output through a dashboard.',
    tags: ['cybersecurity', 'agents', 'python'],
    project: 'SIH-Internal',
  },
  {
    id: 'notes-javafx',
    status: 'done',
    date: '2026-09-14',
    title: 'Modern Notes App in JavaFX',
    text: 'JavaFX 21 desktop app that combines task management with a freeform drawing and notes canvas. Tasks support priorities, due dates and tags; the canvas exports as PNG. Data persists locally.',
    tags: ['java', 'javafx', 'desktop'],
    project: 'Notes-Application-using-JavaFX',
  },
  {
    id: 'blog-app',
    status: 'done',
    date: '2026-07-12',
    title: 'Blog App for Android',
    text: 'Kotlin Android blog app with Firebase Authentication, Realtime Database and Storage. Users can create, edit, delete and bookmark articles, upload images and manage their profiles.',
    tags: ['kotlin', 'firebase', 'android'],
    project: 'Blog-App',
  },
  {
    id: 'segment-display',
    status: 'done',
    date: '2026-07-13',
    title: 'POS 7-segment display controller',
    text: 'Android app that controls a POS 7-segment LED/VFD display over UART, with baud-rate scanning, protocol discovery and text-to-7-segment character mapping for unknown displays.',
    tags: ['android', 'uart', 'hardware'],
    project: '7Segment-Display-Controller',
  },
  {
    id: 'msbte-result-fetcher',
    status: 'done',
    date: '2026-07-10',
    title: 'MSBTE Result Fetcher',
    text: 'Python CLI that scrapes MSBTE polytechnic results after a one-time manual CAPTCHA entry, fetches results for a range of seat numbers and exports them to a formatted Excel file.',
    tags: ['python', 'scraping', 'excel'],
    project: 'MSBTE-Result-Fetcher',
  },
  {
    id: 'geoguide',
    status: 'done',
    date: '2026-07-03',
    title: 'GeoGuide compass and location app',
    text: 'Android app that uses the magnetometer, accelerometer and GPS for a stabilised compass and current location, with a low-pass filter to reduce sensor noise and Google Maps support.',
    tags: ['android', 'sensors', 'maps'],
    project: 'GeoGuide',
  },
  {
    id: 'seatwise',
    status: 'done',
    date: '2026-04-28',
    title: 'SeatWise DSE college predictor',
    text: 'Client-side predictor that matches a diploma student’s percentile or rank against previous-year cutoff data. It filters by branch, seat type, college type and region, then exports the shortlist as a PDF.',
    tags: ['javascript', 'education', 'pdf'],
    project: 'SeatWise',
  },
  {
    id: 'sportify',
    status: 'done',
    date: '2026-04-07',
    title: 'Spotify Web API controller',
    text: 'JavaScript app for Spotify playback control: play, pause, skip and shuffle tracks, switch devices, browse playlists and view current-track metadata. It also saves device and playlist combinations for reuse.',
    tags: ['javascript', 'spotify-api', 'web'],
    project: 'Sportify-Web-API',
  },
  {
    id: 'cropiq-classifier',
    status: 'done',
    date: '2026-10-08',
    title: 'CropIQ fruit and vegetable classifier',
    text: 'TensorFlow/Keras project trained on a 13-class subset of Fruits-360 with MobileNetV2 and EfficientNetB0 transfer learning, then exported as TFLite and INT8 quantized edge models.',
    tags: ['tensorflow', 'tflite', 'computer-vision'],
    project: 'Tensorflow',
  },
  {
    id: 'tactiq',
    status: 'done',
    date: '2026-10',
    title: 'TactIQ B2B procurement negotiation platform',
    text: 'A private procurement negotiation platform built with Atharva Mahajan and Maaz. Next.js and FastAPI handle the product surface while LangGraph agents model negotiation strategy, supplier trade-offs and structured deal recommendations.',
    tags: ['nextjs', 'fastapi', 'langgraph', 'private'],
    project: 'tactiq',
  },
  {
    id: 'ecommerce-upi',
    status: 'done',
    date: '2026-07-17',
    title: 'E-commerce UPI payment flow',
    text: 'Java and Angular example that creates an order, authorizes, holds and captures a UPI payment through CheckoutEngine and UPIPaymentGateway, moving the order from NEW to Pending to PAID.',
    tags: ['java', 'angular', 'payments'],
    project: 'Ecommerce-Application-using-Java-Angular',
  },

  // ── Open-source contributions ──────────────────────────────────────────
  {
    id: 'checkerboard-rendering',
    status: 'done',
    date: '2026-12-08',
    title: 'Open-source contribution: RDR2 Checkerboard Rendering',
    text: 'Contributed tests and fixes to the Checkerboard Rendering Mod for Red Dead Redemption 2 (PC), a native ASI graphics mod that reconstructs PS4 Pro-style 2× MSAA checkerboard frames through Vulkan and DX12 hooks. Recent work added unit tests, Vulkan Stage-2 guided/debug coverage and shader invariants, and fixed Vulkan ABI asserts, swap-chain ordering and shader issues.',
    tags: ['c++', 'vulkan', 'graphics', 'open-source'],
    project: 'Checkerboard-Rendering',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/Checkerboard-Rendering' },
    ],
  },
  {
    id: 'edge-pos-analytics',
    status: 'done',
    date: '2026-11-09',
    title: 'Open-source contribution: KAN-Edge POS Analytics',
    text: 'Contributed to a hybrid edge-cloud POS analytics architecture that uses a Kolmogorov–Arnold Network gate to route analytics between a checkout terminal’s integrated GPU and the cloud. Work covered circuit breakers, rate limiting, idempotency and architecture documentation.',
    tags: ['ml', 'edge-computing', 'open-source'],
    project: 'Edge-Optimized-POS-Analytics',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/Edge-Optimized-POS-Analytics' },
    ],
  },
  {
    id: 'paynow-wallet',
    status: 'done',
    date: '2026-07-09',
    title: 'Open-source contribution: PayNow Flutter wallet',
    text: 'Contributed to PayNow, a local-only Flutter digital-wallet demo with 50+ screens for payments, budgets, investments, loans and rewards. Work included merging feature updates and README documentation.',
    tags: ['flutter', 'fintech', 'open-source'],
    project: 'PayNow',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/PayNow' }],
  },

  // ── Earlier repositories ───────────────────────────────────────────────
  {
    id: 'kan-experiment',
    status: 'done',
    date: '2026-10-10',
    title: 'KAN experiment repository',
    text: 'Placeholder repository created for Kolmogorov–Arnold Network experiments; the default branch is currently empty.',
    tags: ['ml', 'experiment'],
    project: 'KAN',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/KAN' }],
  },
  {
    id: 'data-science-notebooks',
    status: 'done',
    date: '2026-07-22',
    title: 'Data Science notebook collection',
    text: 'A working collection of Python notebooks and scripts covering NumPy, Pandas, Matplotlib, OpenCV, Scikit-learn, web scraping and small Flask pages, plus mini-projects on housing data, Iris classification and social-graph suggestions.',
    tags: ['python', 'ml', 'opencv'],
    project: 'Data-Science',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/Data-Science' }],
  },
  {
    id: 'algorithm-popular-posts',
    status: 'done',
    date: '2026-07-22',
    title: 'Popular-posts server-side algorithm',
    text: 'A Python server-side exercise implementing a popular-posts ranking algorithm, with a small test suite under the Server Side folder.',
    tags: ['python', 'algorithms'],
    project: 'Algorithm',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/Algorithm' }],
  },
  {
    id: 'smart-browser-home',
    status: 'done',
    date: '2026-06-27',
    title: 'Smart Browser Home start page',
    text: 'A space-themed, customizable start page PWA: multi-engine search, Tools and AI shortcut grids, drag-and-drop editing, JSON import/export and offline caching. Built with plain HTML, CSS and JavaScript.',
    tags: ['javascript', 'pwa', 'web'],
    project: 'Smart-Browser-Home-Page',
    links: [
      { label: 'Repository', href: 'https://github.com/ShreyasP10/Smart-Browser-Home-Page' },
    ],
  },
  {
    id: 'ml-student-performance',
    status: 'done',
    date: '2026-07-02',
    title: 'Student-performance ML notebook',
    text: 'A compact supervised-learning exercise on student performance data, with a Python data script and Jupyter notebooks for training and evaluation.',
    tags: ['python', 'ml'],
    project: 'ML-',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/ML-' }],
  },
  {
    id: 'stayease-hotel',
    status: 'done',
    date: '2025-09-25',
    title: 'StayEase hotel management app',
    text: 'Android Java hotel-management app with hotel and room listings, booking screens, services, an admin view and a local SQLite database.',
    tags: ['android', 'java', 'sqlite'],
    project: 'Hotel-Management-Application---StayEase',
    links: [
      {
        label: 'Repository',
        href: 'https://github.com/ShreyasP10/Hotel-Management-Application---StayEase',
      },
    ],
  },
  {
    id: 'coneectlink',
    status: 'done',
    date: '2025-06-24',
    title: 'ConeectLink shop and community Android app',
    text: 'Android Java app built around a shop/community workflow: registration and login, shop keys, manager and user dashboards, community posts, and bottle tracking backed by Firebase.',
    tags: ['android', 'java', 'firebase'],
    project: 'ConeectLink',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/ConeectLink' }],
  },
  {
    id: 'plantiq',
    status: 'done',
    date: '2025-02-22',
    title: 'PlantIQ Android plant-care app',
    text: 'Android Java app with splash, login and registration screens, Google Sign-In, a home screen and default/profile image support for a plant-care experience.',
    tags: ['android', 'java', 'firebase'],
    project: 'PlantIQ',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/PlantIQ' }],
  },
  {
    id: 'quizapp',
    status: 'done',
    date: '2025-02-13',
    title: 'QuizApp Android quiz',
    text: 'Android Java quiz app with a single-activity layout and an updated UI.',
    tags: ['android', 'java'],
    project: 'QuizApp',
    links: [{ label: 'Repository', href: 'https://github.com/ShreyasP10/QuizApp' }],
  },
]

export default timeline
