export interface Settings {
  heroName: string; heroRole: string; heroHeadline: string; heroTagline: string; heroImage: string;
  heroHighlight: string; availability: string; resumeFile: string;
  heroButtons: { label: string; url: string; style?: string }[];
  aboutImage: string; aboutHeading: string; aboutText: string; aboutFocus: string; aboutInterests?: string[];
  badgeTitle: string; badgeSubtitle: string; badgeNote: string;
  contactHeading: string; contactText: string; email: string; phone: string; location: string;
  whatsappNumber: string; whatsappMessage: string;
  socialLinks: { platform: string; url: string }[];
  brand: string; logo?: string; favicon: string; accentColor: string; accentColorDark: string;
  defaultTheme: string; siteTitle: string; siteDescription: string; footerText: string; copyright: string;
}

interface Base { id: string; popup?: boolean; popupAt?: string }
export interface Section extends Base { type: string; slug: string; eyebrow: string; title: string; subtitle: string }
export interface Project extends Base {
  slug: string; title: string; categoryId: string; description: string; image: string;
  screenshots?: { image: string; caption: string }[]; tech: string[]; features?: string[];
  challenges?: string; solutions?: string; status?: string; liveUrl: string; githubUrl: string; featured: boolean;
}
export interface Named extends Base { title: string }
export interface Experience extends Base {
  company: string; role: string; employmentType: string; location: string; startDate: string; endDate: string;
  current: boolean; description: string; highlights: string[]; tech: string[]; link: string; logo: string;
}
export interface Skill extends Base { name: string; icon: string; items: string[] }
export interface Education extends Base {
  degree: string; institution: string; startYear: string; endYear: string; grade: string; description: string; logo: string;
  marksObtained: number | null; marksTotal: number | null;
}
export interface Credential extends Base {
  title: string; issuer: string; date: string; description: string; link: string; image: string;
}
export interface Testimonial extends Base { name: string; role: string; company: string; quote: string; image: string }
export interface Post extends Base {
  slug: string; title: string; excerpt: string; cover: string; categoryId: string; tagIds: string[];
  publishedAt: string; readingMinutes: number; body?: string; seoTitle?: string; seoDescription?: string;
}
export interface Current extends Base {
  title: string; role: string; status: string; progress: number | null; description: string;
  tech: string[]; link: string; image: string;
}
export interface Update extends Base { title: string; date: string; tag: string; body: string; image: string; link: string }
export interface Block extends Base { section: string; title: string; body: string; image: string; linkLabel: string; linkUrl: string }
export interface NavItem extends Base { label: string; url: string }

export interface Content {
  settings: Settings;
  mediaAlt: Record<string, string>;
  collections: {
    sections: Section[]; projects: Project[]; projectCategories: Named[]; experience: Experience[];
    skills: Skill[]; education: Education[]; achievements: Credential[]; certifications: Credential[];
    testimonials: Testimonial[]; posts: Post[]; postCategories: Named[]; tags: Named[];
    current: Current[]; updates: Update[]; blocks: Block[]; navigation: NavItem[];
  };
}
