// The single definition of everything that can be edited from the admin panel.
// The admin builds its forms from this and the API validates against it, so a new
// field or content type only needs to be added here.

const ICONS = [
  'Globe', 'Database', 'Code', 'Zap', 'GraduationCap', 'Briefcase', 'Award', 'Trophy',
  'Rocket', 'Star', 'Cpu', 'Cloud', 'Smartphone', 'Palette', 'Shield', 'Wrench',
]

const SECTION_TYPES = [
  'hero', 'about', 'now', 'updates', 'resume', 'projects', 'testimonials', 'contact', 'custom',
]

const f = (name, label, type = 'text', extra = {}) => ({ name, label, type, ...extra })

const settings = [
  {
    group: 'General',
    fields: [
      f('siteTitle', 'Browser tab title'),
      f('brand', 'Logo text'),
      f('favicon', 'Favicon', 'image'),
      f('accentFrom', 'Accent colour 1', 'color'),
      f('accentTo', 'Accent colour 2', 'color'),
    ],
  },
  {
    group: 'Hero',
    fields: [
      f('heroGreeting', 'Greeting'),
      f('heroName', 'Your name'),
      f('heroTagline', 'Tagline', 'textarea'),
      f('availability', 'Status badge (e.g. "Open to work"), empty to hide'),
      f('heroImage', 'Photo (optional)', 'image'),
      f('heroButtons', 'Buttons', 'repeater', {
        fields: [
          f('label', 'Label'),
          f('url', 'Link (#projects, https://...)', 'url'),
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
      f('aboutText', 'Text (blank line starts a new paragraph)', 'textarea'),
      f('badgeTitle', 'Badge title (empty to hide)'),
      f('badgeSubtitle', 'Badge subtitle'),
      f('badgeNote', 'Badge note'),
    ],
  },
  {
    group: 'Contact',
    fields: [
      f('contactHeading', 'Heading'),
      f('contactText', 'Text', 'textarea'),
      f('email', 'Email'),
      f('phone', 'Phone'),
      f('location', 'Location'),
      f('whatsappNumber', 'WhatsApp number (empty to hide the button)'),
      f('whatsappMessage', 'WhatsApp pre-filled message', 'textarea'),
    ],
  },
  {
    group: 'Resume & footer',
    fields: [
      f('resumeFile', 'Resume PDF', 'file'),
      f('footerText', 'Footer text', 'textarea'),
      f('copyright', 'Copyright line ({year} becomes the current year)'),
      f('socialLinks', 'Social links', 'repeater', {
        fields: [
          f('platform', 'Platform', 'select', {
            options: ['LinkedIn', 'GitHub', 'Instagram', 'Email', 'Twitter', 'YouTube', 'Facebook', 'Website'],
          }),
          f('url', 'Link', 'url'),
        ],
      }),
    ],
  },
]

const collections = {
  sections: {
    label: 'Page sections',
    help: 'Order, hide, rename or add sections. Use type "custom" for a brand new section, then fill it under "Custom section cards".',
    titleField: 'title',
    fields: [
      f('type', 'Type', 'select', { options: SECTION_TYPES, required: true }),
      f('slug', 'ID used in links (e.g. services)', 'text', { required: true }),
      f('navLabel', 'Menu label'),
      f('title', 'Heading'),
      f('highlight', 'Coloured part of heading'),
      f('subtitle', 'Subtitle', 'textarea'),
      f('showInNav', 'Show in menu', 'boolean'),
    ],
  },
  current: {
    label: 'Currently working on',
    titleField: 'title',
    fields: [
      f('title', 'Project / work', 'text', { required: true }),
      f('role', 'Role or company'),
      f('status', 'Status (e.g. In progress)'),
      f('progress', 'Progress %', 'number'),
      f('description', 'Description', 'textarea'),
      f('tech', 'Tech (comma separated)', 'list'),
      f('link', 'Link', 'url'),
      f('image', 'Image', 'image'),
    ],
  },
  updates: {
    label: 'News & updates',
    titleField: 'title',
    newOnTop: true,
    fields: [
      f('title', 'Title', 'text', { required: true }),
      f('date', 'Date', 'date'),
      f('tag', 'Tag (e.g. Launch, Award, Blog)'),
      f('body', 'Text', 'textarea'),
      f('image', 'Image', 'image'),
      f('link', 'Link', 'url'),
    ],
  },
  projects: {
    label: 'Projects',
    titleField: 'title',
    newOnTop: true,
    fields: [
      f('title', 'Title', 'text', { required: true }),
      f('category', 'Category (becomes a filter tab)'),
      f('description', 'Description', 'textarea'),
      f('image', 'Screenshot', 'image'),
      f('tech', 'Tech (comma separated)', 'list'),
      f('liveUrl', 'Live link', 'url'),
      f('githubUrl', 'GitHub link', 'url'),
      f('featured', 'Featured', 'boolean'),
    ],
  },
  skills: {
    label: 'Skill groups',
    titleField: 'name',
    fields: [
      f('name', 'Group name', 'text', { required: true }),
      f('icon', 'Icon', 'select', { options: ICONS }),
      f('items', 'Skills (comma separated)', 'list'),
    ],
  },
  resume: {
    label: 'Resume entries',
    titleField: 'title',
    fields: [
      f('group', 'Column (Education, Experience...)', 'text', { required: true }),
      f('icon', 'Column icon', 'select', { options: ICONS }),
      f('title', 'Title', 'text', { required: true }),
      f('institution', 'Institution / company'),
      f('year', 'Year'),
      f('details', 'Details', 'textarea'),
    ],
  },
  testimonials: {
    label: 'Testimonials',
    titleField: 'name',
    fields: [
      f('name', 'Name', 'text', { required: true }),
      f('role', 'Role / company'),
      f('quote', 'What they said', 'textarea'),
      f('image', 'Photo', 'image'),
    ],
  },
  blocks: {
    label: 'Custom section cards',
    help: 'Cards for sections of type "custom" (services, certificates, gallery...).',
    titleField: 'title',
    fields: [
      f('section', 'Section ID (the "ID used in links" of a custom section)', 'text', { required: true }),
      f('title', 'Title', 'text', { required: true }),
      f('body', 'Text', 'textarea'),
      f('image', 'Image', 'image'),
      f('linkLabel', 'Link label'),
      f('linkUrl', 'Link', 'url'),
    ],
  },
}

module.exports = { settings, collections }
