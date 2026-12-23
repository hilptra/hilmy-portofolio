export interface MilestoneEntry {
  id: string;
  index: string;
  title: string;
  organization: string;
  period: string;
  category: string;
  summary: string;
  details?: readonly string[];
  note?: string;
  credentialId?: string;
  expiresAt?: string;
  skills?: readonly string[];
  linkUrl?: string;
  linkLabel?: string;
}

export const activityContent = {
  eyebrow: "Organizational, Volunteer & Academic",
  title: "Activity",
  entries: [
    {
      id: "badminton-club-finance",
      index: "01",
      title: "Finance Staff",
      organization: "Badminton Club",
      period: "September 2024 – September 2025",
      category: "Organization",
      summary:
        "Managed membership fees for 30+ members, operational budgets, equipment expenses, and financial records.",
      details: [
        "Managed membership fees for 30+ members",
        "Managed operational budgets and expenses, including sports equipment purchases",
        "Maintained accurate financial records and financial accountability",
      ],
    },
    {
      id: "sekolah-master-indonesia",
      index: "02",
      title: "Speaker / Course Final Project Volunteer",
      organization: "Sekolah Master Indonesia",
      period: "June 2025",
      category: "Volunteer",
      summary:
        "Delivered educational material on religious tolerance and social harmony through interactive sessions.",
      details: [
        "Delivered educational material on religious tolerance and social harmony",
        "Engaged participants through interactive activities",
        "Promoted awareness of diversity and peaceful coexistence",
      ],
    },
    {
      id: "ikn-sentiment-research",
      index: "03",
      title: "Research Paper Author",
      organization: "Public Sentiment Analysis of IKN on TikTok",
      period: "2025",
      category: "Academic Research",
      summary:
        "Conducted a research paper analyzing public sentiment toward IKN development on TikTok using a data analysis approach.",
      details: [
        "Title: Public Sentiment Analysis of the Nusantara Capital City (IKN) Development on TikTok",
        "Conducted a research paper analyzing public sentiment toward IKN development on TikTok using a data analysis approach",
      ],
      linkUrl: "https://ejurnal.provisi.ac.id/index.php/JUISI/article/view/1424",
      linkLabel: "Read Paper",
    },
    {
      id: "panti-asuhan-pyi",
      index: "04",
      title: "Speaker / Course Final Project Volunteer",
      organization: "Panti Asuhan PYI",
      period: "May 2024",
      category: "Volunteer",
      summary:
        "Delivered motivational sessions on goal-setting and guided students in identifying their potential.",
      details: [
        "Delivered motivational sessions on goal-setting and achieving aspirations",
        "Guided students in identifying their potential and setting future goals",
        "Facilitated interactive activities to build confidence",
      ],
    },
  ] satisfies readonly MilestoneEntry[],
} as const;
