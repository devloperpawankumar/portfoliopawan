export interface Link { label: string; url: string; style?: string }

export interface Settings {
  siteTitle: string; brand: string; favicon: string; accentFrom: string; accentTo: string;
  heroGreeting: string; heroName: string; heroTagline: string; availability: string; heroImage: string;
  heroButtons: Link[];
  aboutImage: string; aboutHeading: string; aboutText: string;
  badgeTitle: string; badgeSubtitle: string; badgeNote: string;
  contactHeading: string; contactText: string; email: string; phone: string; location: string;
  whatsappNumber: string; whatsappMessage: string;
  resumeFile: string; footerText: string; copyright: string;
  socialLinks: { platform: string; url: string }[];
}

export interface Section {
  id: string; type: string; slug: string; navLabel: string; title: string;
  highlight: string; subtitle: string; showInNav: boolean;
}

export interface Project {
  id: string; title: string; category: string; description: string; image: string;
  tech: string[]; liveUrl: string; githubUrl: string; featured: boolean;
}
export interface Current {
  id: string; title: string; role: string; status: string; progress: number | null;
  description: string; tech: string[]; link: string; image: string;
}
export interface Update {
  id: string; title: string; date: string; tag: string; body: string; image: string; link: string;
}
export interface Skill { id: string; name: string; icon: string; items: string[] }
export interface ResumeEntry {
  id: string; group: string; icon: string; title: string; institution: string; year: string; details: string;
}
export interface Testimonial { id: string; name: string; role: string; quote: string; image: string }
export interface Block {
  id: string; section: string; title: string; body: string; image: string; linkLabel: string; linkUrl: string;
}

export interface Content {
  settings: Settings;
  collections: {
    sections: Section[]; projects: Project[]; current: Current[]; updates: Update[];
    skills: Skill[]; resume: ResumeEntry[]; testimonials: Testimonial[]; blocks: Block[];
  };
}
