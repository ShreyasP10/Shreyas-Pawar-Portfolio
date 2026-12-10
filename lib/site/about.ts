export const ABOUT_LINKS = {
  github: 'https://github.com/ShreyasP10',
  linkedin: 'https://www.linkedin.com/in/shreyaspawar10/',
  resume: '/resume/ShreyasPawar_Resume.pdf',
}

export const ABOUT_PROFILE = {
  name: 'Shreyas Pawar',
  headline: 'Data Science & DSA | Building ML & mobile solutions for real-world use cases',
  place: 'Thane, Maharashtra, India',
  lede: 'Computer Engineering student at A.P. Shah Institute of Technology, Thane. Android developer and AI/ML enthusiast building practical products across mobile, data science and full-stack web.',
  education: 'B.Tech Computer Engineering, 2025–2028',
}

export const ABOUT_BIO = [
  'I began my journey in technology by pursuing a Diploma in Information Technology after 10th, building a foundation in C, C++, Java, Python, Kotlin, HTML, CSS, JavaScript, ReactJS and MySQL.',
  'I am currently pursuing a B.Tech in Computer Engineering at A.P. Shah Institute of Technology, Thane. Over the years I have gained hands-on experience in Android development with Java and Kotlin, Flutter through an internship during my diploma, and data science projects.',
  'I am deepening my problem-solving skills with Data Structures and Algorithms in Python, and currently exploring data engineering and pipelines. My goal is to build impactful, real-world applications, from encrypted messaging and satellite-imagery AI to campus intelligence and crop disease detection.',
]

export const ABOUT_FOCUS = [
  'Android & Flutter',
  'AI & computer vision',
  'Data science & ML',
  'Data engineering',
  'Full-stack web',
  'DSA in Python',
]

export const ABOUT_EXPLORING = [
  'Data pipelines',
  'Computer vision',
  'ML systems',
  'Android + AI',
  'Modern full-stack apps',
]

export interface AboutEntry {
  title: string
  org: string
  period: string
  description: string
  href: string
}

export const ABOUT_EXPERIENCE: AboutEntry[] = [
  {
    title: 'Mobile Application Development Intern',
    org: 'NASTECH',
    period: 'Jun 2025 – Jul 2025',
    description:
      'Completed a six-week industrial training programme in cross-platform mobile development with Dart and Flutter, covering state management, widgets, navigation, debugging and testing workflows.',
    href: ABOUT_LINKS.linkedin,
  },
  {
    title: 'CropIQ Presenter',
    org: 'MSBTE State Level Project Competition 2025',
    period: 'Mar 2025',
    description:
      'Represented Muchhala Polytechnic at the Mumbai Region competition, presenting CropIQ, an AI-powered crop disease detection app built with Android, TensorFlow and Firebase.',
    href: ABOUT_LINKS.linkedin,
  },
]

export const ABOUT_EDUCATION: AboutEntry[] = [
  {
    title: 'B.Tech in Computer Engineering',
    org: 'A.P. Shah Institute of Technology, Thane',
    period: '2025 – 2028',
    description:
      'Deepening data structures and algorithms in Python, machine learning and modern full-stack development while shipping ML and mobile projects.',
    href: ABOUT_LINKS.linkedin,
  },
  {
    title: 'Diploma in Information Technology',
    org: 'Muchhala Polytechnic, Thane',
    period: 'Aug 2022 – May 2025',
    description:
      'Built foundations in C, C++, Java, Python, Kotlin, web development and MySQL, and shipped the first version of CropIQ.',
    href: ABOUT_LINKS.linkedin,
  },
]

export const ABOUT_CERTIFICATIONS = [
  {
    title: 'Data Science Master Virtual Internship',
    issuer: 'Siemens',
    issued: 'Apr 2026',
  },
  {
    title: 'The Ultimate Job Ready Data Science Course',
    issuer: 'CodeWithHarry',
    issued: 'Mar 2026',
  },
]
