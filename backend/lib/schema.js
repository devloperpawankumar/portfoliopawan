// The single definition of everything that can be edited from the admin panel.
// The admin builds its forms from this and the API validates against it, so a new
// field or content type only needs to be added here.

const ICONS = [
  'Globe', 'Database', 'Code', 'Zap', 'GraduationCap', 'Briefcase', 'Award', 'Trophy',
  'Rocket', 'Star', 'Cpu', 'Cloud', 'Smartphone', 'Palette', 'Shield', 'Wrench', 'Layers', 'Terminal',
]

const SECTION_TYPES = [
  'hero', 'about', 'experience', 'skills', 'projects', 'education', 'achievements',
  'certifications', 'now', 'updates', 'testimonials', 'blog', 'contact', 'custom',
]

const PLATFORMS = ['LinkedIn', 'GitHub', 'Instagram', 'Email', 'Twitter', 'YouTube', 'Facebook', 'Website']

const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra })
const title = (label = 'Title') => f('title', label, 'text', { required: true })
const slug = f('slug', 'Web address (filled in automatically)', 'slug')

const settings = [
  {
    group: 'Profile & hero',
    fields: [
      f('heroName', 'Your name', 'text', { required: true }),
      f('heroRole', 'Designation'),
      f('heroHeadline', 'Headline', 'textarea'),
      f('heroTagline', 'Short summary', 'textarea'),
      f('heroImage', 'Profile photo', 'image'),
      f('heroHighlight', 'Highlight line (e.g. Gold Medalist)'),
      f('availability', 'Status badge (e.g. "Open to work"), empty to hide'),
      f('resumeFile', 'Resume / CV (PDF)', 'file'),
      f('heroButtons', 'Buttons', 'repeater', {
        fields: [
          f('label', 'Label'),
          f('url', 'Link (#contact, /projects, https://...)', 'url'),
          f('style', 'Style', 'select', { options: ['primary', 'secondary'] }),
        ],
      }),
    ],
  },
  {
    group: 'About',
    fields: [
      f('aboutImage', 'Photo', 'image'),
      f('aboutHeading', 'Heading'),
      f('aboutText', 'Biography (blank line starts a new paragraph)', 'textarea'),
      f('aboutFocus', 'Current professional focus', 'textarea'),
      f('aboutInterests', 'Professional interests', 'list'),
      f('badgeTitle', 'Badge title (empty to hide)'),
      f('badgeSubtitle', 'Badge subtitle'),
      f('badgeNote', 'Badge note'),
    ],
  },
  {
    group: 'Contact & social',
    fields: [
      f('contactHeading', 'Heading'),
      f('contactText', 'Text', 'textarea'),
      f('email', 'Public email'),
      f('notifyEmail', 'Send contact form alerts to (private, empty = mail account)'),
      f('phone', 'Phone'),
      f('location', 'Location'),
      f('whatsappNumber', 'WhatsApp number (empty to hide the button)'),
      f('whatsappMessage', 'WhatsApp pre-filled message', 'textarea'),
      f('socialLinks', 'Social links', 'repeater', {
        fields: [f('platform', 'Platform', 'select', { options: PLATFORMS }), f('url', 'Link', 'url')],
      }),
    ],
  },
  {
    group: 'Appearance',
    fields: [
      f('brand', 'Logo text'),
      f('logo', 'Logo image (replaces the text)', 'image'),
      f('favicon', 'Favicon', 'image'),
      f('accentColor', 'Primary colour (light theme)', 'color'),
      f('accentColorDark', 'Primary colour (dark theme)', 'color'),
      f('defaultTheme', 'Default theme', 'select', { options: ['system', 'light', 'dark'] }),
    ],
  },
  {
    group: 'SEO',
    fields: [
      f('siteTitle', 'Website title'),
      f('siteDescription', 'Website description', 'textarea'),
      f('siteUrl', 'Website address (https://...)', 'url'),
      f('ogImage', 'Image shown when the site is shared', 'image'),
    ],
  },
  {
    group: 'Footer',
    fields: [
      f('footerText', 'Footer text', 'textarea'),
      f('copyright', 'Copyright line ({year} becomes the current year)'),
    ],
  },
]

const credential = (label) => ({
  label,
  group: 'Profile',
  titleField: 'title',
  fields: [
    title(),
    f('issuer', 'Issued by'),
    f('date', 'Year or date'),
    f('description', 'Description', 'textarea'),
    f('link', 'Verification link', 'url'),
    f('image', 'Image', 'image'),
  ],
})

const collections = {
  projects: {
    label: 'Projects',
    group: 'Work',
    titleField: 'title',
    newOnTop: true,
    slugFrom: 'title',
    fields: [
      title(),
      slug,
      f('categoryId', 'Category', 'ref', { ref: 'projectCategories' }),
      f('description', 'Short description', 'textarea'),
      f('image', 'Cover image', 'image'),
      f('screenshots', 'Screenshots', 'repeater', { fields: [f('image', 'Image', 'image'), f('caption', 'Caption')] }),
      f('tech', 'Technologies', 'list'),
      f('features', 'Key features (one per line)', 'lines'),
      f('challenges', 'Challenges', 'textarea'),
      f('solutions', 'Solutions', 'textarea'),
      f('status', 'Status', 'select', { options: ['Completed', 'In progress', 'Maintained', 'Archived'] }),
      f('liveUrl', 'Live demo link', 'url'),
      f('githubUrl', 'GitHub link', 'url'),
      f('featured', 'Featured on the home page', 'boolean'),
    ],
  },
  projectCategories: {
    label: 'Project categories',
    group: 'Work',
    titleField: 'title',
    fields: [title('Name')],
  },
  experience: {
    label: 'Experience',
    group: 'Work',
    titleField: 'company',
    newOnTop: true,
    fields: [
      f('company', 'Company', 'text', { required: true }),
      f('role', 'Role', 'text', { required: true }),
      f('employmentType', 'Type', 'select', { options: ['Full-time', 'Part-time', 'Contract', 'Freelance', 'Internship'] }),
      f('location', 'Location'),
      f('startDate', 'Start (e.g. Jan 2025)'),
      f('endDate', 'End'),
      f('current', 'I work here now', 'boolean'),
      f('description', 'Description', 'textarea'),
      f('highlights', 'Highlights (one per line)', 'lines'),
      f('tech', 'Technologies', 'list'),
      f('link', 'Company link', 'url'),
      f('logo', 'Logo', 'image'),
    ],
  },
  skills: {
    label: 'Skills',
    group: 'Work',
    titleField: 'name',
    fields: [
      f('name', 'Category name', 'text', { required: true }),
      f('icon', 'Icon', 'select', { options: ICONS }),
      f('items', 'Skills', 'list'),
    ],
  },
  education: {
    label: 'Education',
    group: 'Profile',
    titleField: 'degree',
    fields: [
      f('degree', 'Degree or programme', 'text', { required: true }),
      f('institution', 'Institution', 'text', { required: true }),
      f('startYear', 'Start year'),
      f('endYear', 'End year'),
      f('grade', 'Grade or honour'),
      f('marksObtained', 'Marks or CGPA obtained', 'number'),
      f('marksTotal', 'Out of', 'number', { percentOf: 'marksObtained' }),
      f('description', 'Description', 'textarea'),
      f('logo', 'Logo', 'image'),
    ],
  },
  achievements: credential('Achievements'),
  certifications: credential('Certifications'),
  testimonials: {
    label: 'Testimonials',
    group: 'Profile',
    titleField: 'name',
    fields: [
      f('name', 'Client name', 'text', { required: true }),
      f('role', 'Designation'),
      f('company', 'Company'),
      f('quote', 'Testimonial', 'textarea', { required: true }),
      f('image', 'Photo', 'image'),
    ],
  },
  posts: {
    label: 'Blog posts',
    group: 'Writing',
    titleField: 'title',
    newOnTop: true,
    slugFrom: 'title',
    fields: [
      title(),
      slug,
      f('excerpt', 'Summary shown in lists', 'textarea'),
      f('cover', 'Featured image', 'image'),
      f('body', 'Article', 'richtext'),
      f('categoryId', 'Category', 'ref', { ref: 'postCategories' }),
      f('tagIds', 'Tags', 'refs', { ref: 'tags' }),
      f('publishedAt', 'Publication date', 'date'),
      f('seoTitle', 'SEO title'),
      f('seoDescription', 'SEO description', 'textarea'),
    ],
  },
  postCategories: { label: 'Blog categories', group: 'Writing', titleField: 'title', fields: [title('Name')] },
  tags: { label: 'Blog tags', group: 'Writing', titleField: 'title', fields: [title('Name')] },
  current: {
    label: 'Currently working on',
    group: 'Writing',
    titleField: 'title',
    fields: [
      title('Project / work'),
      f('role', 'Role or company'),
      f('status', 'Status (e.g. In progress)'),
      f('progress', 'Progress %', 'number'),
      f('description', 'Description', 'textarea'),
      f('tech', 'Technologies', 'list'),
      f('link', 'Link', 'url'),
      f('image', 'Image', 'image'),
    ],
  },
  updates: {
    label: 'News & updates',
    group: 'Writing',
    titleField: 'title',
    newOnTop: true,
    fields: [
      title(),
      f('date', 'Date', 'date'),
      f('tag', 'Tag (e.g. Launch, Award)'),
      f('body', 'Text', 'textarea'),
      f('image', 'Image', 'image'),
      f('link', 'Link', 'url'),
    ],
  },
  sections: {
    label: 'Page sections',
    group: 'Layout',
    help: 'Order, hide, rename or add home page sections. A section with nothing in it is hidden automatically.',
    titleField: 'title',
    fields: [
      f('type', 'Type', 'select', { options: SECTION_TYPES, required: true }),
      f('slug', 'ID used in links (e.g. services)', 'text', { required: true }),
      f('eyebrow', 'Small label above the heading'),
      f('title', 'Heading'),
      f('subtitle', 'Introduction', 'textarea'),
    ],
  },
  blocks: {
    label: 'Custom section cards',
    group: 'Layout',
    help: 'Cards for sections of type "custom" (services, gallery...).',
    titleField: 'title',
    fields: [
      f('section', 'Section ID (of a custom section)', 'text', { required: true }),
      title(),
      f('body', 'Text', 'textarea'),
      f('image', 'Image', 'image'),
      f('linkLabel', 'Link label'),
      f('linkUrl', 'Link', 'url'),
    ],
  },
  navigation: {
    label: 'Navigation menu',
    group: 'Layout',
    titleField: 'label',
    fields: [
      f('label', 'Label', 'text', { required: true }),
      f('url', 'Link (/#about, /projects, /blog, https://...)', 'url', { required: true }),
    ],
  },
}

// Anything with something to announce can greet visitors in a popup.
const POPUP_TYPES = ['updates', 'current', 'projects', 'posts', 'experience', 'education', 'achievements', 'certifications', 'testimonials', 'blocks']
for (const type of POPUP_TYPES) {
  // Copied first, because some collections share one list of fields.
  const [first, ...rest] = collections[type].fields
  collections[type].fields = [first, f('popup', 'Show as a popup to visitors', 'boolean'), ...rest]
}

module.exports = { settings, collections, PLATFORMS }
