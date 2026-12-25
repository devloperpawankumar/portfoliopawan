import type { ReactElement } from 'react';
import About from '../sections/About';
import Contact from '../sections/Contact';
import Credentials from '../sections/Credentials';
import Custom from '../sections/Custom';
import Education from '../sections/Education';
import Experience from '../sections/Experience';
import Hero from '../sections/Hero';
import Now from '../sections/Now';
import Skills from '../sections/Skills';
import Testimonials from '../sections/Testimonials';
import Updates from '../sections/Updates';
import Work from '../sections/Work';
import Writing from '../sections/Writing';
import { useContent } from '../content/useContent';
import { useMeta } from '../lib/meta';
import type { Content, Section } from '../content/types';

const components: Record<string, (props: { section: Section }) => ReactElement> = {
  hero: Hero, about: About, experience: Experience, skills: Skills, projects: Work, education: Education,
  achievements: Credentials, certifications: Credentials, now: Now, updates: Updates,
  testimonials: Testimonials, blog: Writing, contact: Contact, custom: Custom,
};

// A section with nothing to show is left out.
function hasContent(section: Section, { collections: c }: Content) {
  const lists: Record<string, unknown[]> = {
    experience: c.experience, skills: c.skills, projects: c.projects, education: c.education,
    achievements: c.achievements, certifications: c.certifications, now: c.current, updates: c.updates,
    testimonials: c.testimonials, blog: c.posts, custom: c.blocks.filter((b) => b.section === section.slug),
  };
  return !(section.type in lists) || lists[section.type].length > 0;
}

const Home = () => {
  const content = useContent();
  useMeta(content.settings.siteTitle, content.settings.siteDescription);

  return content.collections.sections
    .filter((s) => components[s.type] && hasContent(s, content))
    .map((section) => {
      const Component = components[section.type];
      return <Component key={section.id} section={section} />;
    });
};

export default Home;
