// All site copy lives in src/content/ so it can be read and edited in one
// place. The resume page adds its own lines in resume.ts, and vetted print
// work lives in publicity.ts.
//
// House rules for this copy: first person, plain, short, no em dashes, no
// jargon, no invented numbers, point first.

import type { ImageMetadata } from "astro";
import ecobuddyMapSearch from "../assets/ecobuddy/01-map-search.jpg";
import ecobuddyPlaceCard from "../assets/ecobuddy/02-place-card-directions.jpg";
import ecobuddyPrototype from "../assets/ecobuddy/03-prototype-7e9985b.jpg";
import podcastAudioInterface from "../assets/podcast/02-kit-audio-interface.jpg";
import podcastEmptyRoom from "../assets/podcast/01-empty-room.jpg";
import podcastTenthShoot from "../assets/podcast/03-tenth-shoot.jpg";
import intlTaxCountdown from "../assets/publicity/intl-tax-countdown-poster.png";

export const site = {
  name: "Lu Longteng",
  title: "Lu Longteng: programmes, video and AI projects",
  description:
    "Portfolio of Lu Longteng, Programme Executive at Tax Academy in Singapore. I coordinate events from planning to delivery, make the posts, emails and videos that promote them, and build practical AI workflows.",
  location: "Based in Singapore",
  email: "prestonlult@gmail.com",
  github: "https://github.com/longtenglu",
  linkedin: "https://www.linkedin.com/in/longteng-l-b458971bb/",
  url: "https://longtenglu.vercel.app",
};

export type TrackDoor = {
  id: "programmes" | "video" | "ai-projects";
  label: string;
  href: string;
  title: string;
  summary: string;
  cta: string;
};

export const tracks: TrackDoor[] = [
  {
    id: "programmes",
    label: "Programmes",
    href: "/programmes",
    title: "Programmes, events and communications",
    summary:
      "Events coordinated from planning to delivery, with the posts, emails and posters that promote them.",
    cta: "Open Programmes",
  },
  {
    id: "video",
    label: "Video",
    href: "/video",
    title: "Selected films, case studies and craft",
    summary:
      "Films I made to promote programmes, record a study trip and share expert interviews.",
    cta: "Open Video",
  },
  {
    id: "ai-projects",
    label: "AI projects",
    href: "/ai-projects",
    title: "An app, a live demo and the workflows behind my videos.",
    summary:
      "EcoBuddy, a live caption-timeline demo and the AI workflows behind my videos.",
    cta: "Open AI projects",
  },
];

export const doorsSection = {
  heading: "Explore by area",
  intro: "Three areas of work, each with its own page.",
};

export const hero = {
  claim: "I run programmes, make the videos, and build tools for the repetitive parts.",
  sub: "Programme Executive at Tax Academy in Singapore. I coordinate events from planning to delivery, and make the posts, emails and videos that promote them.",
  primaryCta: { label: "Selected work", href: "#selected-work" },
  secondaryCta: { label: "Resume", href: "/resume" },
  portraitAlt: "Portrait of Lu Longteng in a black t-shirt",
};

export const featured = {
  heading: "Selected work",
  intro: "A film, a campaign poster and an app, each with the full story behind it.",
  videoId: "claude-for-tax-professionals",
  posterCard: {
    image: intlTaxCountdown,
    title: "International Tax Law and Policy",
    line: "Countdown poster and LinkedIn carousel for a three-day Tax Academy course. The carousel drew 66 reactions and 10 reposts.",
    credit: "Publicity, poster and LinkedIn carousel",
    href: "/programmes#intl-tax-story",
    cta: "Read the story",
    format: "4:5 poster",
    alt: "Warm cream and claret 4:5 poster reading 'One month to go' for International Tax Law and Policy, showing 6 modules, 3 days, 2 trainers, fee and QR code.",
  },
  ecoCard: {
    image: ecobuddyMapSearch,
    title: "EcoBuddy",
    line: "A recycling app for children in Singapore, built in one day at an OpenAI community hackathon with a map of 13,716 drop-off points.",
    credit: "First prototype, recycling map and video",
    href: "/ai-projects#ecobuddy",
    cta: "See the project",
    format: "Web app",
    alt: "EcoBuddy Singapore recycling map with Batteries typed in the search box, showing 630 e-waste drop-off clusters across Singapore.",
  },
  moreLinks: [
    { label: "All videos", href: "/video" },
    { label: "All AI projects", href: "/ai-projects" },
  ],
};

export const recommendation = {
  heading: "Recommendation",
  text: "Written recommendation from the CEO of Intellect (18 August 2025), following 15 months as Clinic Associate. Full letter available on request.",
  links: [
    { label: "Full experience", href: "/programmes#experience" },
    { label: "View resumes", href: "/resume" },
  ],
};

export const about = {
  heading: "About",
  lead:
    "I'm Longteng. As a Programme Executive at Tax Academy, I plan, coordinate and help deliver tax programmes and events, and make the posts, emails and videos that promote them.",
  body: [
    "I studied psychology at SUSS, and it still shapes how I write, coordinate and edit: who is in the room or watching on a phone, and what makes them care enough to stay.",
    "Most of what I know, I learned by picking up a tool on a real deadline. Before my current role I spent 15 months handling front-line client intake at Intellect, 10 months as a Research Assistant at SUSS, and 5 months running my own Shopify store with Meta Ads.",
  ],
  resumeView: "View both resumes",
  resumeDownload: "Download programmes resume (PDF)",
  headshotAlt: "Portrait of Lu Longteng in a black t-shirt",
};

export const whatIDo = {
  heading: "What I handle",
  rows: [
    {
      title: "Programmes and events",
      text: "I plan, coordinate and help deliver tax programmes and events from preparation through delivery, keeping stakeholders, schedules and details on track.",
    },
    {
      title: "Campaigns and copy",
      text: "LinkedIn posts, email campaigns (EDMs), Canva graphics and direct-response copy, written for the person on the other end. I have also run Meta Ads for my own Shopify store.",
    },
    {
      title: "Video and motion",
      text: "I shoot, direct and edit short-form and horizontal video in CapCut, with motion graphics and titles rendered from code in HyperFrames.",
    },
    {
      title: "AI workflows",
      text: "I build practical AI workflows that speed up manual production steps: speech-to-text captions, frame-and-transcript video review, source-checked research and an HTML-to-PowerPoint converter.",
    },
  ],
};

export const intlTaxStory = {
  id: "intl-tax-story",
  heading: "Programme publicity story",
  title: "International Tax Law and Policy",
  subtitle: "Publicity for a three-day course at Tax Academy, from LinkedIn carousel to countdown poster.",
  meta: ["20 to 22 July 2026", "6 modules, 2 trainers", "66 reactions, 10 reposts"],
  carouselHref:
    "https://www.linkedin.com/posts/international-tax-law-and-policy-20-to-ugcPost-7468934375750057985-RbCB/",
  carouselLabel: "View LinkedIn carousel",
  posterId: "intl-tax-countdown",
  posterLabel: "Open countdown poster",
  blocks: [
    {
      label: "The programme",
      text: "A three-day, in-person course at Tax Academy, 20 to 22 July 2026, with six modules and two trainers, for tax professionals, policymakers, academics and advanced students.",
    },
    {
      label: "My part",
      text: "A colleague was in charge of the programme. I looked after its publicity, not the event days: the LinkedIn carousel, the countdown poster and the captions, and worked in the programme team's changes before the carousel went out.",
    },
    {
      label: "What I made",
      text: "A LinkedIn carousel introducing the programme, its modules and its trainers, posted on 8 June 2026; and a one-page \"One month to go\" poster with the dates, trainers, fee and QR code.",
    },
    {
      label: "What happened",
      text: "The programme ran on those dates. The carousel drew 66 reactions and 10 reposts on LinkedIn.",
    },
  ],
};

export type Role = {
  role: string;
  org: string;
  dates: string;
  points: string[];
};

export const experience: { heading: string; intro: string; roles: Role[] } = {
  heading: "Experience",
  intro: "Where I've worked so far, newest first.",
  roles: [
    {
      role: "Programme Executive",
      org: "Tax Academy",
      dates: "Mar 2026 - Present",
      points: [
        "Plan, coordinate and help deliver tax programmes and events, 10 so far.",
        "Manage stakeholders, schedules and delivery details for each programme.",
        "Market each programme across LinkedIn, email campaigns (EDMs), Canva graphics and short-form and horizontal video.",
        "Helped with admin and filming at Tax Academy's 20th anniversary event (about 160 people) and edited the recap.",
        "Set up Tax Academy's podcast room (camera, lighting and seating) and filmed 10 interviews, with 8 edited and finished so far.",
        "Reduced a typical video edit from about three days to one, using AI-assisted captions, motion graphics and review.",
        "Directed and edited a three-film mascot travel series from conference photos and motion graphics.",
      ],
    },
    {
      role: "Independent e-commerce and marketing project",
      org: "Own Shopify store",
      dates: "Dec 2025 - Apr 2026",
      points: [
        "Launched and ran a Shopify store end to end with Meta Pixel event tracking.",
        "Planned and managed Meta Ads with CBO and ABO budget strategies, using CPM and CTR to guide creative and spend.",
        "Wrote direct-response copy informed by consumer psychology.",
      ],
    },
    {
      role: "Clinic Associate",
      org: "Intellect",
      dates: "Jun 2024 - Sep 2025",
      points: [
        "Handled client enquiries and intake for 15 months, matching over 500 people with suitable therapists.",
        "Recommended in writing by the CEO (August 2025).",
      ],
    },
    {
      role: "Research Assistant",
      org: "Singapore University of Social Sciences (SUSS)",
      dates: "Oct 2023 - Jul 2024",
      points: [
        "Recruited and coordinated research participants for university studies.",
        "Supported neuroimaging data collection, preprocessing and scientific writing.",
      ],
    },
  ],
};

export const education = {
  heading: "Education",
  items: [
    {
      title: "Bachelor of Science in Psychology",
      org: "Singapore University of Social Sciences (SUSS)",
      dates: "2022 - 2025",
      note: "Coursework includes AI and Marketing, and Psychology of Consumer Behaviour.",
    },
    {
      title: "Diploma in Civil Engineering and Business",
      org: "Singapore Polytechnic",
      dates: "2017 - 2020",
    },
  ],
};

export type Film = { id: string; title: string };
export type VideoCopy = {
  id: string;
  title: string;
  line: string;
  /** One short line of what I did on the film, in plain words. */
  credit: string;
  /** Optional month and year for dated promos and event films. */
  date?: string;
  /** Optional anchor or path to a case study for this film. */
  caseStudyHref?: string;
  films?: Film[];
};

export const videos = {
  heading: "Selected videos",
  intro: "Event recaps, a study trip, a programme promo and a mascot film.",
  hint: "Hover for a preview, click to watch with sound.",
  hintTouch: "Tap any film to watch it with sound.",
  play: "Play",
  close: "Close",
  items: [
    {
      id: "anniversary-recap",
      title: "20th Anniversary Dinner Reception Recap",
      date: "July 2026",
      line: "Recap of Tax Academy's 20th anniversary dinner reception, attended by about 160 people. I helped with admin and filming, and edited the film.",
      credit: "Admin, filming and edit",
    },
    {
      id: "claude-for-tax-professionals",
      title: "Claude for Tax Professionals",
      line: "A hands-on AI workshop recap for tax professionals building skills in Claude, cut vertical with motion graphics and live demos.",
      credit: "Edit and motion graphics built in HyperFrames",
      caseStudyHref: "/video#case-claude-workshop",
    },
    {
      id: "tax-is-networking",
      title: "Tax is Networking",
      line: "A masterclass day told through the connections people made, each one numbered and linked on screen.",
      credit: "Concept and edit, with motion graphics built in HyperFrames",
    },
    {
      id: "china-trip",
      title: "China trip recap",
      line: "Five cities in fifteen days on a research and exchange study, assembled in code as an editorial recap.",
      credit: "Story, information design and a code-built edit",
      caseStudyHref: "/video#case-china-trip",
    },
    {
      id: "atp-promo",
      title: "Advanced Tax Programme Promo",
      date: "June 2026",
      line: "A promo for Tax Academy's Advanced Tax Programme, with motion graphics and voiceover.",
      credit: "Edited by me",
    },
    {
      id: "bear-munich",
      title: "Bear to Munich",
      line: "Tax Academy's mascot travels to the International Tax Conference in Munich, told through conference photos and motion graphics.",
      credit: "Directed and edited, using conference photos and motion graphics built in code",
    },
  ] satisfies VideoCopy[] as VideoCopy[],
};

export type VideoGroup = {
  id: string;
  heading: string;
  items: VideoCopy[];
};

export const moreVideos: {
  id: string;
  heading: string;
  intro: string;
  groups: VideoGroup[];
} = {
  id: "more-films",
  heading: "More films",
  intro: "More event recaps, programme promos, interviews and mascot films.",
  groups: [
    {
      id: "event-recaps",
      heading: "Event recaps",
      items: [
        {
          id: "scciob-mou",
          title: "TA x SCCIOB MOU Signing",
          date: "November 2026",
          line: "Highlights from the Tax Academy and SCCIOB memorandum of understanding signing ceremony.",
          credit: "Edited by me",
        },
      ],
    },
    {
      id: "programme-promos",
      heading: "Programme promos",
      items: [
        {
          id: "iivt-early-bird",
          title: "IIVT Early Bird Promo",
          date: "September 2026",
          line: "Countdown promo for the October 2026 Integrated IP, Valuation and Tax programme (early-bird deadline: 18 September 2026).",
          credit: "Edited by me",
        },
        {
          id: "wenz-promo",
          title: "Wenz UHNWI Masterclass Promo",
          date: "October 2026",
          line: "Professor Dr Martin Wenz introduces the two-day masterclass on international taxation of UHNWI, family offices and trusts.",
          credit: "Edited by me",
        },
        {
          id: "stari-vincent-promo",
          title: "STARI Conference: Vincent Ooi Promo",
          date: "July 2026",
          line: "Asst Prof Vincent Ooi previews the 31 July 2026 STARI Annual Conference keynote and four panel topics.",
          credit: "Edited by me",
        },
        {
          id: "rosenbloom-promo",
          title: "David Rosenbloom Masterclass Promo",
          date: "July 2026",
          line: "Professor H. David Rosenbloom previews the 31 August to 2 September 2026 international tax masterclass, edited from a Zoom call.",
          credit: "Edited by me",
        },
      ],
    },
    {
      id: "interviews-tributes",
      heading: "Interviews and tributes",
      items: [
        {
          id: "e-filing-interview",
          title: "Income Tax E-Filing Street Interview",
          date: "April 2026",
          line: "Street interview at Revenue House on the 18 April 2026 e-filing deadline, closing with a Basic Income Tax Course (Intake 1/2026) promo.",
          credit: "Edited by me",
        },
        {
          id: "farewell-tribute",
          title: "Farewell Tribute",
          date: "July 2026",
          line: "A tribute film marking the outgoing chairman's six years with Tax Academy (2020 to 2026).",
          credit: "Edited by me",
        },
      ],
    },
    {
      id: "mascot-films",
      heading: "Mascot films",
      items: [
        {
          id: "bear-amsterdam-during",
          title: "TA Bear to Amsterdam (During the Trip)",
          date: "May 2026",
          line: "Tax Academy's mascot reports from a conference trip to Amsterdam, using trip photos and motion graphics.",
          credit: "Directed and edited, using conference photos and motion graphics built in code",
        },
        {
          id: "bear-conference",
          title: "TA Bears to the conference",
          date: "May 2026",
          line: "Tax Academy's two bear mascots head on a treasure hunt to the conference venue.",
          credit: "Edited by me",
        },
      ],
    },
  ],
};

export type PodcastEpisode = {
  id: string;
  guest: string;
  topic: string;
  kind: "Published clip" | "Preview";
  fullDuration: string;
  note?: string;
};

export const podcastSection = {
  id: "podcast",
  legacyId: "case-podcast-room",
  heading: "Tax Academy podcast",
  subtitle: "Ten interviews filmed in a small office, eight finished so far.",
  meta: ["10 filmed", "8 finished", "125 minutes finished"],
  contributionLabel: "What I did",
  contribution:
    "I set up the camera, lighting and seating, filmed ten interviews and edited the eight finished so far. A colleague hosted.",
  problemLabel: "The setup",
  problem:
    "Tax Academy wanted to film interviews in a small white office with a table, two chairs and two microphones. The first episode came out dark, and my crop cut off the sign on the wall.",
  decisionsLabel: "Shoot by shoot",
  decisions: [
    "Second shoot: a brighter picture, the whole sign in frame, and a plant.",
    "Third shoot: a second camera for closer shots.",
    "Fourth shoot: 4K, a warm lamp on the table, and a separate channel for each microphone, which an audio specialist had advised.",
    "Latest episode: an outside engineer cleaned the sound.",
  ],
  learnedLabel: "What was learned",
  learned: "Film one, watch it back, and fix the clearest problem before the next.",
  stills: [
    {
      image: podcastEmptyRoom,
      caption: "The room before.",
      alt: "Empty white office in September, with an oval table, two mesh chairs, boom arms and an audio interface.",
    },
    {
      image: podcastAudioInterface,
      caption: "Two microphones, one channel each.",
      alt: "Red audio interface on the table with two microphone cables plugged into separate input channels.",
    },
    {
      image: podcastTenthShoot,
      caption: "The tenth shoot.",
      alt: "Guest speaking at the microphone in the lit podcast room on the tenth shoot, with a warm table lamp glowing on the table.",
    },
  ] satisfies CaseStudyStill[] as CaseStudyStill[],
  episodesHeading: "Finished episodes",
  episodesIntro:
    "Previews run up to 60 seconds each. The published vertical clip from Vincent Ooi's episode plays in full.",
  episodes: [
    {
      id: "podcast-economic-substance",
      guest: "Vincent Ooi",
      topic: "Economic substance and international tax (published clip).",
      kind: "Published clip",
      fullDuration: "22:09",
    },
    {
      id: "podcast-schon",
      guest: "Prof. Dr. Wolfgang Schön",
      topic: "Why international businesses care most about certainty and avoiding double tax.",
      kind: "Preview",
      fullDuration: "9:51",
    },
    {
      id: "podcast-pistone",
      guest: "Prof. Dr. Pasquale Pistone",
      topic: "Why taxpayers hold fundamental rights in cross-border tax disputes.",
      kind: "Preview",
      fullDuration: "16:34",
    },
    {
      id: "podcast-gepp",
      guest: "Mr Ignacio Gepp",
      topic: "Why trust between people cannot be replaced by AI.",
      kind: "Preview",
      fullDuration: "13:49",
    },
    {
      id: "podcast-septriadi",
      guest: "Danny Septriadi",
      topic: "Why future tax practitioners must combine tax principles with technology.",
      kind: "Preview",
      fullDuration: "11:16",
    },
    {
      id: "podcast-koh",
      guest: "Associate Professor Darren Koh",
      topic: "Why curious problem-solvers should give tax a second look.",
      kind: "Preview",
      fullDuration: "20:15",
    },
    {
      id: "podcast-de-la-feria",
      guest: "Professor Rita de la Feria",
      topic: "Why wealth and inheritance taxes are declining despite high inequality.",
      kind: "Preview",
      fullDuration: "19:01",
    },
    {
      id: "podcast-rosenbloom",
      guest: "Professor David Rosenbloom",
      topic: "Why international tax rules need simplicity over complex tailoring.",
      kind: "Preview",
      fullDuration: "12:02",
    },
  ] satisfies PodcastEpisode[] as PodcastEpisode[],
};

export type CaseStudyStill = {
  image: ImageMetadata;
  caption: string;
  alt: string;
};

export type CaseStudy = {
  id: string;
  num: string;
  track: "video" | "ai-projects";
  title: string;
  subtitle: string;
  meta: string[];
  videoId?: string;
  watchLabel?: string;
  problem: string;
  decisions: string[];
  result?: string;
  learned: string;
  stills?: CaseStudyStill[];
};

export const caseStudies: CaseStudy[] = [
  {
    id: "case-claude-workshop",
    num: "01",
    track: "video",
    title: "Claude for Tax Professionals",
    subtitle: "From 58 handheld clips and 14 minutes of footage to a beat-synced vertical recap across nine versions.",
    meta: ["58 clips reviewed", "9 iterations", "HyperFrames + Whisper"],
    videoId: "claude-for-tax-professionals",
    problem:
      "An evening hands-on AI workshop run by Tax Academy in collaboration with ICAEW produced 58 handheld clips (14.2 minutes, 2.2 GB). The recap needed to capture the room's energy, show what the trainer actually taught about AI agents, and read cleanly on a phone.",
    decisions: [
      "Reviewed and labelled all 58 clips before cutting, filing 52 usable takes and dropping 6 duplicates or unusable pans.",
      "Transcribed every clip with Whisper and replaced a scripted slide-quote card with the trainer's actual spoken lines, timed word by word so nothing put words in his mouth.",
      "Generated the HyperFrames timeline from a script locked to a 105 BPM music grid, pairing warm light bands, directional pushes and a camera-flash freeze on the posed group photo.",
      "Refined the cut across nine versions: reordering speaker introductions, moving the date plate clear of faces, dropping an extra buffet shot, and removing a music loop caught by chord analysis.",
    ],
    learned:
      "Real spoken lines carry more weight than polished slide text, even when the phrasing is informal. Inspecting frames at real phone width (390 px) catches face overlaps and tiny text that look fine on a desktop monitor. Keeping the timeline in code let nine rounds of notes land without breaking audio sync.",
  },
  {
    id: "case-china-trip",
    num: "02",
    track: "video",
    title: "China trip recap",
    subtitle: "Five cities in fifteen days, edited as a 77-second vertical film built in code.",
    meta: ["9:16 vertical", "1:17 runtime", "Code-built edit"],
    videoId: "china-trip",
    problem:
      "A fifteen-day research and exchange study across five cities produces a pile of clips and travel photos that easily turns into an unfocused slideshow. The recap needed to stay short, keep the five-city route clear, and read cleanly on a phone.",
    decisions: [
      "Started with a timed beat sheet listing every beat, its duration, its visual material and its opening on-screen line before touching the edit.",
      "Built the route map, city titles and location cards in code instead of keyframing them by hand, so type, pacing and layout stayed consistent across all five stops.",
      "Structured the cut as an editorial recap running 77 seconds in 9:16 framing, opening with the flight and route map so viewers know where they are from the first seconds.",
    ],
    learned:
      "Writing the beat sheet first keeps a multi-stop recap from dragging. Building maps and title cards in code takes more setup than a template, but any timing or wording change takes seconds instead of redoing keyframes across five cities.",
  },
  {
    id: "case-ai-editing",
    num: "01",
    track: "ai-projects",
    title: "The AI editing workflow",
    subtitle: "Automating captions, motion graphics and frame checks while keeping story and pacing human.",
    meta: ["Whisper", "HyperFrames", "Frame + transcript review", "CapCut"],
    problem:
      "Making event and programme videos regularly meant repeating the same slow steps on every cut: transcribing speech, timing captions by hand, keyframing recurring titles and lower thirds, and catching small framing or text slips before export.",
    decisions: [
      "Broke production into six modular steps rather than looking for one all-in-one tool: beat sheet, footage, motion in code, captions, AI review and final edit.",
      "Used Whisper to extract word-level timestamps so captions land with the speaker's voice and plates stay fixed in size without reflowing mid-sentence.",
      "Moved recurring titles, maps, name cards and lower thirds into HTML scenes rendered to video with HyperFrames, driven by scripts so timing changes propagate cleanly.",
      "Added an AI review pass that reads sampled video frames alongside the transcript to flag visual clashes, caption errors or pacing gaps before finishing.",
      "Kept final story selection, music choice, sound feel and polish in CapCut and human review.",
    ],
    result:
      "Reduced a typical video edit from about three days to one, using AI-assisted captions, motion graphics and review.",
    learned:
      "Automation pays off on the rigid, repeatable parts: beat math, word timestamps, consistent title plates and pre-export checks. Story judgement, music feel and final pacing still belong to a human editor.",
  },
];

export type Step = { id: string; title: string; caption: string; film: string; alt: string };

// "How a film gets made": one real production still per step. The id of each
// step is the id of its still in src/data/media.json.
export const process: { heading: string; intro: string; from: string; steps: Step[] } = {
  heading: "How a film gets made",
  intro: "The steps behind most of my films, with a still from the work for each one.",
  from: "From",
  steps: [
    {
      id: "step-script",
      title: "Script",
      caption: "It starts as a beat sheet: what happens, in what order, in how many seconds.",
      film: "China trip recap",
      alt: "The beat sheet for the China trip recap: a table of beats with their times and material, and the first line of on-screen text.",
    },
    {
      id: "step-footage",
      title: "Footage and b-roll",
      caption: "Footage from the day, or AI b-roll when there is no shot to film.",
      film: "Bear to Munich",
      alt: "Looking up the spiral staircase of a conference venue, a photo from the shoot.",
    },
    {
      id: "step-motion",
      title: "Motion in code",
      caption: "Titles, maps and cards written in HTML and rendered to video with HyperFrames.",
      film: "Bear to Munich",
      alt: "An airport departures board with a boarding-pass style card reading SIN to MUC, a code-built title frame.",
    },
    {
      id: "step-captions",
      title: "Captions",
      caption: "Speech to text, timed to the cut, so the words land with the voice.",
      film: "Tax Academy podcast",
      alt: "A speaker at a microphone, with the caption under Singapore's in a navy box.",
    },
    {
      id: "step-review",
      title: "Review",
      caption: "An AI pass reads the frames and the transcript together before I finish the cut.",
      film: "Bear to Munich",
      alt: "A contact sheet of four frames with their times: a bear at an airport, a bear by a window, a flight path and a title card.",
    },
    {
      id: "step-edit",
      title: "Final edit in CapCut",
      caption: "Pacing, sound and polish by hand, in CapCut.",
      film: "Claude for Tax Professionals",
      alt: "The timeline of a finished film, with lanes for captions, name cards, shots, speech and music.",
    },
  ],
};

export type Build = {
  title: string;
  kicker: string;
  text: string;
  examples?: string[];
  link?: { label: string; href: string };
};

export const builds: { heading: string; intro: string; items: Build[] } = {
  heading: "Workflows and systems",
  intro:
    "Practical workflow and productivity tools I've set up for my own work. I own the briefs, testing and day-to-day use, and work with AI coding agents to build them.",
  items: [
    {
      title: "HyperFrames video workflow",
      kicker: "Video in code",
      text:
        "HyperFrames renders HTML scenes directly to video. I use it for motion graphics, titles, name cards and word-timed captions inside my AI editing workflow.",
      examples: [
        "Speech-to-text captions timed to the speaker's words, with fixed-width plates that never jump",
        "Titles, maps and lower thirds rendered from code instead of keyframed by hand",
        "An AI review pass that checks sampled frames and the transcript together before I finish in CapCut",
        "An HTML-to-PowerPoint converter for turning coded visual layouts into editable slides",
      ],
      link: { label: "HyperFrames", href: "https://hyperframes.studio" },
    },
    {
      title: "My AI OS",
      kicker: "Personal system",
      text:
        "A folder of notes, memory and agent instructions that every AI session I start reads first. It keeps context from one session to the next, so I'm not explaining myself every morning.",
      examples: [
        "A morning brief that gathers what changed overnight",
        "A research routine that runs five expert viewpoints side by side, maps where they disagree, then checks key citations against primary sources",
        "A memory log that each session adds what it learned to",
        "A library of packaged playbooks any agent can pick up",
      ],
    },
    {
      title: "A multi-agent setup",
      kicker: "Runs on Infinitary",
      text:
        "I use Infinitary, an open-source desktop app built by Kun Chen for directing a team of AI agents. I mainly use it to run local AI models and build my own AI projects. I decide what gets built and check what comes back.",
      examples: [
        "One lead agent takes my brief and hands each task to an agent working in its own copy of the project",
        "Work comes back as a decision to make or a result to check",
      ],
      link: { label: "Infinitary on GitHub", href: "https://github.com/infinitary-labs/infinitary-apps" },
    },
  ],
};

export type EcoBuddyStill = {
  image: ImageMetadata;
  caption: string;
  alt: string;
  main?: boolean;
};

export const ecobuddy = {
  id: "ecobuddy",
  eyebrow: "Featured project",
  title: "EcoBuddy",
  subtitle: "A recycling app for children in Singapore, built in one day.",
  meta: ["OpenAI community hackathon", "22 December 2026", "Team project"],
  videoId: "ecobuddy",
  appHref: "https://karinaykh.github.io/ecobuddy/",
  appLabel: "Open the app",
  githubHref: "https://github.com/karinaykh/ecobuddy",
  githubLabel: "GitHub",
  watchLabel: "Watch the video",
  whatItIs:
    "EcoBuddy helps children aged 6 to 12 learn what can be recycled and where to take it. We built it at an OpenAI community hackathon, using AI coding tools.",
  myPart: [
    "Built the first prototype that the team extended.",
    "Built the recycling map with 13,716 drop-off points from public data.",
    "Built the map's item search, nearby lookup, and directions.",
    "Made the two-minute video.",
  ],
  learned:
    "Public data needs checking. I corrected 139 location records, removed one mismatched pin, and labelled older listings that could not be confirmed.",
  stills: [
    {
      image: ecobuddyMapSearch,
      caption: "Item search across 13,716 drop-off points.",
      alt: "EcoBuddy Singapore recycling map with Batteries typed in the search box, showing 630 purple e-waste drop-off clusters across a 3D map of Singapore and ten recycling category tiles.",
      main: true,
    },
    {
      image: ecobuddyPlaceCard,
      caption: "Place card with directions and an older-listing notice.",
      alt: "EcoBuddy recycling map zoomed into Orchard Road with a place card open for Sony at Wisma Atria, displaying a 2022 check-before-you-go notice, accepted e-waste items, walking distance, and a Take me there directions button.",
    },
    {
      image: ecobuddyPrototype,
      caption: "The first prototype.",
      alt: "First EcoBuddy hackathon prototype home screen from commit 7e9985b showing the Small acts, Big impact banner, an illustrated globe mascot, and four starter everyday item cards.",
    },
  ] satisfies EcoBuddyStill[] as EcoBuddyStill[],
};

export const captionDemo = {
  heading: "Try one workflow live",
  badge: "Sample data, real browser code",
  intro:
    "This is a small working version of the speech-to-text caption step in my video workflow. Edit the sample timed words or change the wrap rules below: the browser groups the words into two-line plates, places them on the timeline, previews word-by-word reveals in 9:16 safe-zone framing, and generates ready-to-use SRT or HyperFrames HTML.",
  samples: [
    {
      id: "workshop-sample",
      label: "Sample 1: Workshop clip (8.4s)",
      note: "Made-up sample transcript showing how pause splitting and two-line wrapping work.",
      words: [
        { word: "Start", start: 0.2, end: 0.52 },
        { word: "with", start: 0.52, end: 0.72 },
        { word: "one", start: 0.72, end: 0.96 },
        { word: "clear", start: 0.96, end: 1.28 },
        { word: "beat", start: 1.28, end: 1.56 },
        { word: "sheet", start: 1.56, end: 1.94 },
        { word: "before", start: 2.02, end: 2.38 },
        { word: "you", start: 2.38, end: 2.54 },
        { word: "open", start: 2.54, end: 2.86 },
        { word: "the", start: 2.86, end: 3.02 },
        { word: "editor.", start: 3.02, end: 3.55 },
        { word: "Then", start: 4.15, end: 4.44 },
        { word: "let", start: 4.44, end: 4.64 },
        { word: "code", start: 4.64, end: 4.98 },
        { word: "handle", start: 4.98, end: 5.34 },
        { word: "the", start: 5.34, end: 5.48 },
        { word: "captions", start: 5.48, end: 6.02 },
        { word: "and", start: 6.1, end: 6.28 },
        { word: "title", start: 6.28, end: 6.62 },
        { word: "cards,", start: 6.62, end: 7.04 },
        { word: "so", start: 7.16, end: 7.36 },
        { word: "you", start: 7.36, end: 7.52 },
        { word: "keep", start: 7.52, end: 7.82 },
        { word: "the", start: 7.82, end: 7.96 },
        { word: "pacing.", start: 7.96, end: 8.4 },
      ],
    },
    {
      id: "event-sample",
      label: "Sample 2: Speaker quote (7.2s)",
      note: "Made-up sample quote testing tight phone-width wrapping and a mid-sentence pause.",
      words: [
        { word: "A", start: 0.15, end: 0.28 },
        { word: "good", start: 0.28, end: 0.56 },
        { word: "recap", start: 0.56, end: 0.96 },
        { word: "does", start: 0.96, end: 1.2 },
        { word: "not", start: 1.2, end: 1.44 },
        { word: "need", start: 1.44, end: 1.72 },
        { word: "every", start: 1.72, end: 2.04 },
        { word: "slide.", start: 2.04, end: 2.52 },
        { word: "Show", start: 3.12, end: 3.44 },
        { word: "the", start: 3.44, end: 3.6 },
        { word: "room", start: 3.6, end: 3.92 },
        { word: "working,", start: 3.92, end: 4.42 },
        { word: "keep", start: 4.58, end: 4.86 },
        { word: "one", start: 4.86, end: 5.12 },
        { word: "honest", start: 5.12, end: 5.52 },
        { word: "line,", start: 5.52, end: 5.95 },
        { word: "and", start: 6.08, end: 6.26 },
        { word: "end", start: 6.26, end: 6.54 },
        { word: "clean.", start: 6.54, end: 7.2 },
      ],
    },
  ],
};

export const contact = {
  heading: "Contact",
  title: "Got a role in mind? Let's talk.",
  lead: "Email is the fastest way to reach me.",
  copy: "Copy email",
  copied: "Copied",
  copiedStatus: "Email address copied",
  resumeLabel: "Resumes",
  programmesResumeLabel: "Programmes resume (PDF)",
  links: [
    { label: "LinkedIn", href: "https://www.linkedin.com/in/longteng-l-b458971bb/" },
    { label: "GitHub", href: "https://github.com/longtenglu" },
  ],
};
