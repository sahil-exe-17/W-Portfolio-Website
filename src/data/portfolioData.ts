export type ProjectCategory = 'cv' | 'govtech' | 'dsa' | 'fintech' | 'fullstack';

export interface ProjectItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  category: ProjectCategory;
  tags: string[];
  liveUrl?: string;
  repoUrl?: string;
  badge?: string;
  schematic:
    | 'blueprint'
    | 'pose'
    | 'bst'
    | 'stack'
    | 'trading'
    | 'nlp'
    | 'valuation'
    | 'vault'
    | 'xpeer'
    | 'quiz';
}

export const PERSONAL_DATA = {
  name: 'SAHIL LALE',
  firstName: 'SAHIL',
  lastName: 'LALE',
  handle: 'sahil-exe-17',
  location: 'PUNE, INDIA',
  fullLocation: 'Pune, Maharashtra, India',
  coordinates: '18.5204° N · 73.8567° E',
  education: 'Integrated B.Tech CSE, MIT-WPU · 8.9 CGPA (2023 – Present)',
  focus: 'AI Systems, Computer Vision, Full-Stack Architecture',
  hackathons: 'Smart India Hackathon 2025 & 2026 · Academic Distinction (2024)',
  email: 'sahillale17@gmail.com',
  github: 'https://github.com/sahil-exe-17',
  linkedin: 'https://linkedin.com/in/sahil-lale-199072355',
  legacyPortfolio: 'https://sahil-tech.netlify.app/',
};

export const ROLES = [
  'AI SYSTEMS ARCHITECT',
  'COMPUTER VISION ENGINEER',
  'FULL-STACK BUILDER',
  'INTERACTIVE WEBGL DEVELOPER',
];

export const PROJECTS: ProjectItem[] = [
  {
    id: 'prudence-ai',
    index: '01',
    title: 'Prudence AI',
    subtitle: 'Architectural & Civil Blueprint Compliance Engine',
    description:
      'Automated architectural and civil blueprint compliance engine built for Smart India Hackathon 2026. Parses structural floor plans, validates municipal zoning rules, and flags dimensional violations in real time.',
    category: 'govtech',
    tags: ['Computer Vision', 'Python', 'FastAPI', 'React', 'SIH 2026'],
    liveUrl: 'https://prudence-ai.vercel.app',
    repoUrl: 'https://github.com/sahil-exe-17/Prudence-ai',
    badge: 'SIH 2026',
    schematic: 'blueprint',
  },
  {
    id: 'kinetiq',
    index: '02',
    title: 'KInetiQ',
    subtitle: 'Real-Time 33-Landmark Physiotherapy Coach',
    description:
      'Real-time 33-landmark MediaPipe pose estimation and physiotherapy coaching platform. Tracks joint angles, evaluates repetition form, and delivers corrective biomechanical feedback.',
    category: 'cv',
    tags: ['MediaPipe', 'Computer Vision', 'TypeScript', 'React'],
    liveUrl: 'https://kinetiq-gamma-three.vercel.app',
    repoUrl: 'https://github.com/sahil-exe-17/AI-Physiotherapy-Coach',
    badge: 'CV · POSE',
    schematic: 'pose',
  },
  {
    id: 'codevault',
    index: '03',
    title: 'CodeVault',
    subtitle: 'AI-Assisted Engineering Lab & Viva Prep Platform',
    description:
      'Structured engineering lab repository and AI-assisted viva preparation platform designed for technical coursework, code walkthroughs, and concept verification.',
    category: 'fullstack',
    tags: ['React', 'TypeScript', 'AI Systems', 'Full-Stack'],
    liveUrl: 'https://codevault-app-azure.vercel.app',
    repoUrl: 'https://github.com/sahil-exe-17/CodeVault',
    badge: 'FULL-STACK',
    schematic: 'vault',
  },
  {
    id: 'xpeer',
    index: '04',
    title: 'Xpeer',
    subtitle: 'Full-Stack Collaborative Web Platform',
    description:
      'Modern full-stack web application engineered for peer collaboration, clean state synchronization, and responsive low-latency workflows.',
    category: 'fullstack',
    tags: ['Next.js', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    liveUrl: 'https://xpeer.vercel.app',
    repoUrl: 'https://github.com/sahil-exe-17/Xpeer',
    badge: 'PLATFORM',
    schematic: 'xpeer',
  },
  {
    id: 'quizgenius-ai',
    index: '05',
    title: 'QuizGenius AI',
    subtitle: 'Adaptive Quiz & Assessment Platform',
    description:
      'Adaptive assessment engine that generates contextual technical quizzes, evaluates response patterns, and adjusts difficulty dynamically.',
    category: 'fullstack',
    tags: ['React', 'AI Systems', 'TypeScript', 'Assessment'],
    liveUrl: 'https://quizgenius-ai-plum.vercel.app',
    repoUrl: 'https://github.com/sahil-exe-17/quizgenius-ai',
    badge: 'ADAPTIVE AI',
    schematic: 'quiz',
  },
  {
    id: 'crypto-trading-bot',
    index: '06',
    title: 'Crypto Trading Bot',
    subtitle: 'AI-Based Crypto Trading Engine',
    description:
      'Algorithmic cryptocurrency trading engine powered by FastAPI, quantitative signal pipelines, and automated execution guards.',
    category: 'fintech',
    tags: ['Python', 'FastAPI', 'XGBoost', 'FinTech'],
    repoUrl: 'https://github.com/sahil-exe-17/crypto-trading-bot',
    badge: 'FINTECH',
    schematic: 'trading',
  },
  {
    id: 'india-intern-ai',
    index: '07',
    title: 'India Intern AI',
    subtitle: 'NLP Internship Recommendation & Recruiter Ranking',
    description:
      'NLP-driven internship matching and recruiter ranking engine built for Smart India Hackathon 2025 to pair student skill profiles with national opportunities.',
    category: 'govtech',
    tags: ['NLP', 'Python', 'Scikit-Learn', 'SIH 2025'],
    liveUrl: 'https://lnkd.in/dt8WygUn',
    badge: 'SIH 2025',
    schematic: 'nlp',
  },
  {
    id: 'estateiq-ai',
    index: '08',
    title: 'EstateIQ AI',
    subtitle: 'PropTech Valuation & Algorithmic ROI Scoring',
    description:
      'Predictive real-estate valuation and algorithmic ROI scoring engine combining spatial features, comparable market regressions, and investment risk modeling.',
    category: 'fintech',
    tags: ['Python', 'XGBoost', 'Scikit-Learn', 'PropTech'],
    badge: 'PROPTECH',
    schematic: 'valuation',
  },
  {
    id: 'treenova',
    index: '09',
    title: 'TreeNova',
    subtitle: 'BST Visualizer with Synthesized Web Audio API',
    description:
      'Interactive Binary Search Tree visualizer that pairs real-time node insertion, deletion, and traversals with synthesized Web Audio API harmonic chimes.',
    category: 'dsa',
    tags: ['TypeScript', 'Web Audio API', 'DSA', 'Canvas'],
    repoUrl: 'https://github.com/sahil-exe-17/treenova-bst-visualizer',
    badge: 'DSA · AUDIO',
    schematic: 'bst',
  },
  {
    id: 'stackflow',
    index: '10',
    title: 'StackFlow',
    subtitle: 'Interactive Stack & Data-Structure Execution Visualizer',
    description:
      'Step-by-step execution visualizer for stack frames, LIFO memory operations, and algorithmic expression evaluation.',
    category: 'dsa',
    tags: ['React', 'TypeScript', 'DSA', 'Visualizer'],
    repoUrl: 'https://github.com/sahil-exe-17/stackflow-ai',
    badge: 'DSA',
    schematic: 'stack',
  },
];

export interface TechLanguage {
  id: string;
  name: string;
  targets: string[];
}

export const NEURAL_LANGUAGES: TechLanguage[] = [
  { id: 'python', name: 'Python', targets: ['fastapi', 'sklearn', 'xgboost', 'mediapipe'] },
  { id: 'typescript', name: 'TypeScript', targets: ['react19', 'vite', 'nextjs', 'tailwind', 'threejs', 'gsap', 'webaudio'] },
  { id: 'javascript', name: 'JavaScript', targets: ['react19', 'vite', 'threejs', 'gsap', 'webaudio'] },
  { id: 'cpp', name: 'C++', targets: ['mediapipe', 'threejs'] },
  { id: 'c', name: 'C', targets: ['postgresql'] },
  { id: 'java', name: 'Java', targets: ['postgresql', 'fastapi'] },
  { id: 'sql', name: 'SQL', targets: ['postgresql', 'fastapi'] },
];

export const NEURAL_FRAMEWORKS: { id: string; name: string }[] = [
  { id: 'react19', name: 'React 19' },
  { id: 'vite', name: 'Vite' },
  { id: 'nextjs', name: 'Next.js' },
  { id: 'tailwind', name: 'Tailwind CSS' },
  { id: 'threejs', name: 'Three.js' },
  { id: 'gsap', name: 'GSAP' },
  { id: 'fastapi', name: 'FastAPI' },
  { id: 'postgresql', name: 'PostgreSQL' },
  { id: 'sklearn', name: 'Scikit-Learn' },
  { id: 'xgboost', name: 'XGBoost' },
  { id: 'mediapipe', name: 'MediaPipe' },
  { id: 'webaudio', name: 'Web Audio API' },
];

export interface LyricLine {
  time: number; // seconds
  text: string;
}

export interface QueueTrack {
  id: string;
  title: string;
  artist: string;
  audioSrc: string;
  artPattern: 'wave' | 'pulse' | 'grid' | 'ring';
  lyrics: LyricLine[];
}

export const QUEUE_TRACKS: QueueTrack[] = [
  {
    id: 'blinding-lights-live',
    title: 'Blinding Lights (Live)',
    artist: 'The Weeknd',
    audioSrc: '/songs/track-1.mp3',
    artPattern: 'wave',
    lyrics: [
      { time: 78, text: 'I BEEN TRYNA CALL' },
      { time: 81, text: "I BEEN ON MY OWN FOR LONG ENOUGH" },
      { time: 84, text: 'MAYBE YOU CAN SHOW ME HOW TO LOVE, MAYBE' },
      { time: 92, text: "I'M GOING THROUGH WITHDRAWALS" },
      { time: 95, text: "YOU DON'T EVEN HAVE TO DO TOO MUCH" },
      { time: 99, text: 'YOU CAN TURN ME ON WITH JUST A TOUCH, BABY' },
      { time: 106, text: "I LOOK AROUND AND SIN CITY'S COLD AND EMPTY" },
      { time: 111, text: "NO ONE'S AROUND TO JUDGE ME" },
      { time: 115, text: "I SAID, OOH, I'M BLINDED BY THE LIGHTS" },
      { time: 118, text: "NO, I CAN'T SLEEP UNTIL I FEEL YOUR TOUCH" },
      { time: 125, text: "I SAID, OOH, I'M DROWNING IN THE NIGHT" },
      { time: 130, text: "OH, WHEN I'M LIKE THIS, YOU'RE THE ONE I TRUST" },
      { time: 148, text: 'I BEEN RUNNING OUT OF TIME' },
      { time: 152, text: "CAN SEE THE SUN LIGHT UP THE SKY" },
      { time: 156, text: "SO I HIT THE ROAD IN OVERDRIVE, BABY" },
      { time: 174, text: "SIN CITY'S COLD AND EMPTY" },
      { time: 183, text: "OOH, I'M BLINDED BY THE LIGHTS" },
      { time: 188, text: "NO, I CAN'T SLEEP UNTIL I FEEL YOUR TOUCH" },
      { time: 210, text: "I'M JUST WALKING BY TO LET YOU KNOW" },
      { time: 215, text: "I CAN NEVER SAY IT ON THE PHONE" },
      { time: 224, text: "OOH, I'M BLINDED BY THE LIGHTS" },
      { time: 235, text: "NO, I CAN'T SLEEP UNTIL I FEEL YOUR TOUCH" },
    ],
  },
  {
    id: 'die-for-you-live',
    title: 'Die For You (Live)',
    artist: 'The Weeknd',
    audioSrc: '/songs/track-2.mp3',
    artPattern: 'pulse',
    lyrics: [
      { time: 28, text: "I'M FINDIN' WAYS TO ARTICULATE THE FEELIN' I'M GOIN' THROUGH" },
      { time: 32, text: "I JUST CAN'T SAY I DON'T LOVE YOU" },
      { time: 37, text: "'CAUSE I LOVE YOU, YEAH" },
      { time: 41, text: "IT'S HARD FOR ME TO COMMUNICATE THE THOUGHTS THAT I HOLD" },
      { time: 46, text: "BUT TONIGHT I'M GONNA LET YOU KNOW" },
      { time: 54, text: "YOU KNOW WHAT I'M THINKING, SEE IT IN YOUR EYES" },
      { time: 59, text: "YOU HATE THAT YOU WANT ME, HATE IT WHEN YOU CRY" },
      { time: 67, text: "EVEN THOUGH WE'RE GOING THROUGH IT" },
      { time: 72, text: "AND IT MAKES YOU FEEL ALONE" },
      { time: 89, text: 'JUST KNOW THAT I WOULD DIE FOR YOU' },
      { time: 93, text: 'BABY, I WOULD DIE FOR YOU, YEAH' },
      { time: 96, text: 'THE DISTANCE AND THE TIME BETWEEN US' },
      { time: 102, text: "IT'LL NEVER CHANGE MY MIND, 'CAUSE BABY" },
      { time: 106, text: 'I WOULD DIE FOR YOU' },
      { time: 120, text: "I'M FINDIN' WAYS TO MANIPULATE THE FEELIN' YOU'RE GOIN' THROUGH" },
      { time: 138, text: "YOU KNOW WHAT I'M THINKING, SEE IT IN YOUR EYES" },
      { time: 165, text: "EVEN THOUGH WE'RE GOING THROUGH IT" },
      { time: 172, text: 'BABY, I WOULD DIE FOR YOU, YEAH' },
      { time: 179, text: 'THE DISTANCE AND THE TIME BETWEEN US' },
      { time: 185, text: 'I WOULD DIE FOR YOU' },
    ],
  },
  {
    id: 'save-your-tears-live',
    title: 'Save Your Tears (Live)',
    artist: 'The Weeknd',
    audioSrc: '/songs/track-3.mp3',
    artPattern: 'grid',
    lyrics: [
      { time: 9, text: 'I SAW YOU DANCING IN A CROWDED ROOM' },
      { time: 12, text: "YOU LOOK SO HAPPY WHEN I'M NOT WITH YOU" },
      { time: 16, text: 'BUT THEN YOU SAW ME, CAUGHT YOU BY SURPRISE' },
      { time: 20, text: 'A SINGLE TEARDROP FALLING FROM YOUR EYE' },
      { time: 25, text: "I DON'T KNOW WHY I RUN AWAY" },
      { time: 33, text: 'I MAKE YOU CRY WHEN I RUN AWAY' },
      { time: 41, text: "YOU COULD'VE ASKED ME WHY I BROKE YOUR HEART" },
      { time: 45, text: 'YOU TOLD ME THAT YOU FELL APART' },
      { time: 52, text: 'AND NOW WE PASS EACH OTHER ON THE STREET' },
      { time: 57, text: "I DON'T KNOW WHY I RUN AWAY" },
      { time: 65, text: 'I MAKE YOU CRY WHEN I RUN AWAY' },
      { time: 77, text: 'TAKE ME BACK CUZ I WANNA STAY' },
      { time: 87, text: 'SAVE YOUR TEARS FOR ANOTHER DAY' },
      { time: 105, text: 'SAVE YOUR TEARS FOR ANOTHER DAY' },
      { time: 127, text: 'I REALIZED THAT I WAS LATE' },
      { time: 135, text: 'AND YOU DESERVE SOMEONE BETTER' },
      { time: 150, text: 'SAVE YOUR TEARS FOR ANOTHER DAY' },
    ],
  },
  {
    id: 'after-hours-live',
    title: 'After Hours (Live)',
    artist: 'The Weeknd',
    audioSrc: '/songs/track-4.mp3',
    artPattern: 'ring',
    lyrics: [
      { time: 22, text: 'THOUGHT I ALMOST DIED IN MY DREAM AGAIN' },
      { time: 28, text: 'BABY, ALMOST DIED IN MY DREAM AGAIN' },
      { time: 34, text: 'FIGHTING FOR MY LIFE, I COULD NOT BREATHE AGAIN' },
      { time: 42, text: "FALLING IN TOO DEEP, OH, WITHOUT YOU, I CAN'T SLEEP" },
      { time: 56, text: 'MY HEART BELONGS TO YOU' },
      { time: 68, text: 'I PUT MYSELF ON YOU' },
      { time: 86, text: 'OH BABY, WHERE ARE YOU NOW WHEN I NEED YOU MOST?' },
      { time: 96, text: "I'D GIVE IT ALL JUST TO HOLD YOU CLOSE" },
      { time: 106, text: 'SORRY THAT I BROKE YOUR HEART' },
      { time: 124, text: 'THIS HOUSE IS NOT A HOME WITHOUT MY BABY' },
      { time: 145, text: "WHERE ARE YOU NOW WHEN I NEED YOU MOST?" },
      { time: 170, text: "I'D GIVE IT ALL JUST TO HOLD YOU CLOSE" },
      { time: 205, text: 'FALLING IN TOO DEEP' },
    ],
  },
  {
    id: 'the-hills',
    title: 'The Hills',
    artist: 'The Weeknd',
    audioSrc: '/songs/track-5.mp3',
    artPattern: 'wave',
    lyrics: [
      { time: 9, text: 'YOUR MAN ON THE ROAD, HE DOING PROMO' },
      { time: 13, text: 'YOU SAID KEEP OUR BUSINESS ON THE LOW-LOW' },
      { time: 17, text: "I'M JUST TRYNA GET YOU OUT THE FRIEND ZONE" },
      { time: 22, text: "'CAUSE YOU LOOK EVEN BETTER THAN THE PHOTOS" },
      { time: 27, text: "I CAN'T FIND YOUR HOUSE, SEND ME THE INFO" },
      { time: 32, text: 'DRIVING THROUGH THE GATED RESIDENTIAL' },
      { time: 43, text: "I ONLY CALL YOU WHEN IT'S HALF PAST FIVE" },
      { time: 47, text: "THE ONLY TIME THAT I'D BE BY YOUR SIDE" },
      { time: 52, text: 'I ONLY LOVE IT WHEN YOU TOUCH ME, NOT FEEL ME' },
      { time: 55, text: "WHEN I'M FUCKED UP, THAT'S THE REAL ME" },
      { time: 64, text: "WHEN I'M FUCKED UP, THAT'S THE REAL ME, YEAH" },
      { time: 96, text: "I'M JUST TRYNA LIVE LIFE FOR THE MOMENT" },
      { time: 112, text: "I ONLY CALL YOU WHEN IT'S HALF PAST FIVE" },
      { time: 120, text: 'I ONLY LOVE IT WHEN YOU TOUCH ME, NOT FEEL ME' },
      { time: 165, text: 'THE HILLS HAVE EYES — WHO ARE YOU TO JUDGE?' },
      { time: 195, text: "I ONLY CALL YOU WHEN IT'S HALF PAST FIVE" },
    ],
  },
];
