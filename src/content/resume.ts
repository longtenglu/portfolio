// Both public resumes shown on /resume match the two PDFs in public/resume/.
// Public copies stay email-only with no phone number and no GitHub link.

export type ResumeJob = {
  role: string;
  org: string;
  dates: string;
  points: string[];
};

export type ResumeProject = {
  title: string;
  org: string;
  dates: string;
  text: string;
};

export type ResumeSkill = {
  title: string;
  text: string;
};

export type ResumeVolunteering = {
  role: string;
  org: string;
  dates: string;
};

export type ResumeEducation = {
  title: string;
  org: string;
  dates: string;
};

export type ResumeVariant = {
  id: "programmes" | "marketing";
  tabLabel: string;
  headline: string;
  pdfName: string;
  downloadLabel: string;
  summary: string;
  experience: ResumeJob[];
  projects: ResumeProject[];
  volunteering?: ResumeVolunteering[];
  skills: ResumeSkill[];
  education: ResumeEducation[];
};

const AI_WORK =
  "Reduced a typical video edit from about three days to one, using AI-assisted captions, motion graphics and review.";
const MASCOT = "Directed and edited a three-film mascot travel series from conference photos and motion graphics.";

const SHARED_PROJECTS: ResumeProject[] = [
  {
    title: "EcoBuddy",
    org: "OpenAI community hackathon",
    dates: "Dec 2026",
    text: "Built the first prototype of a team recycling app for children, its map of 13,716 drop-off points, and the video.",
  },
];

const SHARED_EDUCATION: ResumeEducation[] = [
  {
    title: "BSc Psychology",
    org: "Singapore University of Social Sciences (SUSS)",
    dates: "2022 - 2025",
  },
  {
    title: "Diploma in Civil Engineering and Business",
    org: "Singapore Polytechnic",
    dates: "2017 - 2020",
  },
];

export const resume = {
  title: "Lu Longteng: resume",
  description:
    "Resumes of Lu Longteng, Programme Executive at Tax Academy in Singapore: Programmes and communications, and Marketing and content.",
  citizenship: "Singapore Citizen",
  portfolioLabel: "Portfolio and films:",
  experienceHeading: "Experience",
  projectsHeading: "Project",
  volunteeringHeading: "Volunteering",
  skillsHeading: "Skills",
  educationHeading: "Education",
  photoAlt: "Portrait of Lu Longteng in a black t-shirt",
  back: "Back to the site",
  switcherLabel: "Choose a resume version",
  programmesPdfName: "Lu-Longteng-Resume-Programmes.pdf",
  marketingPdfName: "Lu-Longteng-Resume.pdf",
  variants: [
    {
      id: "programmes",
      tabLabel: "Programmes and communications",
      headline: "Programmes, Events & Communications",
      pdfName: "Lu-Longteng-Resume-Programmes.pdf",
      downloadLabel: "Download PDF (Programmes)",
      summary:
        "Programme executive with a psychology degree who coordinates events from preparation to delivery, and makes the posts, emails and videos that promote them.",
      experience: [
        {
          role: "Programme Executive",
          org: "Tax Academy",
          dates: "Mar 2026 - Present",
          points: [
            "Plan, coordinate and help deliver tax programmes and events, 10 so far.",
            "Manage stakeholders, schedules and delivery details for each programme.",
            "Market each programme across LinkedIn, email (EDMs) and video.",
            "Helped with admin and filming at the 20th anniversary event (about 160 people) and edited the recap.",
            "Set up the podcast room and filmed 10 interviews, with 8 edited so far.",
            AI_WORK,
            MASCOT,
          ],
        },
        {
          role: "Independent E-commerce Project",
          org: "Own Shopify store",
          dates: "Dec 2025 - Apr 2026",
          points: ["Ran a Shopify store and its Meta Ads, writing the copy and setting up Meta Pixel tracking."],
        },
        {
          role: "Clinic Associate",
          org: "Intellect",
          dates: "Jun 2024 - Sep 2025",
          points: [
            "Handled client enquiries and intake for 15 months, matching over 500 people with suitable therapists.",
            "Recommended in writing by the CEO.",
          ],
        },
        {
          role: "Research Assistant",
          org: "Singapore University of Social Sciences",
          dates: "Oct 2023 - Jul 2024",
          points: ["Recruited and coordinated research participants, and supported neuroimaging data collection."],
        },
      ],
      projects: SHARED_PROJECTS,
      volunteering: [
        {
          role: "Volunteer Tutor",
          org: "Club Rainbow, primary school children",
          dates: "Jun - Oct 2018",
        },
        {
          role: "Organising Chairman",
          org: "Willing Hearts, class community service",
          dates: "Jul 2018",
        },
      ],
      skills: [
        {
          title: "Programmes",
          text: "Event planning and delivery, stakeholder management, scheduling, documentation",
        },
        {
          title: "Communications",
          text: "LinkedIn, email (EDM), copywriting, Canva, CapCut, video shooting and editing",
        },
        {
          title: "People",
          text: "Client intake, participant recruitment",
        },
        {
          title: "AI workflows",
          text: "Captions, video review, content planning, source-checked research",
        },
        {
          title: "Languages",
          text: "English and Chinese",
        },
      ],
      education: SHARED_EDUCATION,
    },
    {
      id: "marketing",
      tabLabel: "Marketing and content",
      headline: "Marketing, Content & Video",
      pdfName: "Lu-Longteng-Resume.pdf",
      downloadLabel: "Download PDF (Marketing)",
      summary:
        "Programme executive who markets events from first draft to finished video, with a psychology degree and AI workflows that speed up the work.",
      experience: [
        {
          role: "Programme Executive",
          org: "Tax Academy",
          dates: "Mar 2026 - Present",
          points: [
            "Market 10 programmes and events across LinkedIn, email campaigns (EDMs) and video.",
            "Write copy and design campaign graphics; one carousel drew 66 reactions and 10 reposts on LinkedIn.",
            "Set up the podcast room and filmed 10 interviews, with 8 edited and finished so far.",
            AI_WORK,
            MASCOT,
          ],
        },
        {
          role: "Independent E-commerce Project",
          org: "Own Shopify store",
          dates: "Dec 2025 - Apr 2026",
          points: [
            "Ran a Shopify store, writing the direct-response copy and setting up Meta Pixel tracking.",
            "Managed Meta Ads (CBO and ABO budgets), using CPM and CTR to guide creative and spend.",
          ],
        },
        {
          role: "Clinic Associate",
          org: "Intellect",
          dates: "Jun 2024 - Sep 2025",
          points: [
            "Handled client enquiries and intake, matching over 500 people with suitable therapists.",
            "Recommended in writing by the CEO.",
          ],
        },
        {
          role: "Research Assistant",
          org: "Singapore University of Social Sciences",
          dates: "Oct 2023 - Jul 2024",
          points: ["Supported neuroimaging data collection and scientific writing, and recruited participants."],
        },
      ],
      projects: SHARED_PROJECTS,
      skills: [
        {
          title: "Marketing",
          text: "Meta Ads Manager, Meta Pixel, Shopify, LinkedIn, email (EDM), copywriting",
        },
        {
          title: "Content",
          text: "Canva, CapCut, video shooting, directing and editing, motion graphics (HyperFrames)",
        },
        {
          title: "Coordination",
          text: "Event marketing, stakeholder management, project timelines",
        },
        {
          title: "AI workflows",
          text: "Captions, video review, content planning, source-checked research",
        },
        {
          title: "Languages",
          text: "English and Chinese",
        },
      ],
      education: SHARED_EDUCATION,
    },
  ] satisfies ResumeVariant[] as ResumeVariant[],
};
