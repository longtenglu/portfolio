// Vetted and owner-approved print and publicity work shown on the Programmes
// page. Each entry opens in a full-resolution, phone-readable inspection dialog.

import type { ImageMetadata } from "astro";
import boardroomEdm from "../assets/publicity/boardroom-dialogue-edm.png";
import intlTaxCountdown from "../assets/publicity/intl-tax-countdown-poster.png";

export type PublicityPiece = {
  label: string;
  image: ImageMetadata;
  alt: string;
  wide?: boolean;
};

export type PublicityNote = {
  before: string;
  linkLabel: string;
  href: string;
  after: string;
};

export type PublicityItem = {
  id: string;
  title: string;
  format: string;
  line: string;
  note?: PublicityNote;
  credit: string;
  aspect: "portrait" | "wide";
  pieces: PublicityPiece[];
};

export const publicity = {
  heading: "Print and publicity",
  intro:
    "Selected event publicity built to promote Tax Academy programmes. Open either piece to inspect it at reading size.",
  inspect: "Open to read",
  close: "Close",
  items: [
    {
      id: "intl-tax-countdown",
      title: "International Tax Law and Policy countdown",
      format: "4:5 poster",
      line: "A portrait social reminder for a three-day course at Tax Academy, set in a warm print palette.",
      note: {
        before: "The ",
        linkLabel: "LinkedIn carousel",
        href: "https://www.linkedin.com/posts/international-tax-law-and-policy-20-to-ugcPost-7468934375750057985-RbCB/",
        after: " for the same programme drew 66 reactions and 10 reposts.",
      },
      credit: "Layout, type and HTML build",
      aspect: "portrait",
      pieces: [
        {
          label: "Countdown poster",
          image: intlTaxCountdown,
          alt: "Warm cream and claret 4:5 poster reading 'One month to go' for International Tax Law and Policy, showing 6 modules, 3 days, 2 trainers, portraits of the two trainers, early-bird fee and QR code.",
        },
      ],
    },
    {
      id: "boards-blindspot-mailer",
      title: "Board's Blindspot joint seminar mailer",
      format: "2:1 event mailer",
      line: "A widescreen event mailer co-branded with the Singapore Institute of Directors, organising six panellists, a moderator and ten boardroom topics on one page.",
      credit: "Layout, visual design and production",
      aspect: "wide",
      pieces: [
        {
          label: "Joint seminar mailer",
          image: boardroomEdm,
          alt: "Widescreen 2:1 joint seminar mailer for Board's Blindspot co-branded with Singapore Institute of Directors, showing ten boardroom questions and decisions on the left and six panellists, a moderator and registration details on the right.",
          wide: true,
        },
      ],
    },
  ] satisfies PublicityItem[] as PublicityItem[],
};
