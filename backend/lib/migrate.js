// Moves content from the first CMS version to the current one. It only adds:
// old entries are left in place, and running it again changes nothing.
const { slugify } = require('./validate')

const SECTIONS = [
  ['hero', 'home', '', ''],
  ['about', 'about', 'About', 'About me'],
  ['experience', 'experience', 'Career', 'Experience'],
  ['skills', 'skills', 'Toolbox', 'Technical skills'],
  ['projects', 'work', 'Selected work', 'Projects'],
  ['education', 'education', 'Academics', 'Education'],
  ['achievements', 'achievements', 'Recognition', 'Achievements'],
  ['certifications', 'certifications', 'Learning', 'Certifications'],
  ['now', 'now', 'Now', 'Currently working on'],
  ['updates', 'updates', 'News', 'Latest updates'],
  ['testimonials', 'testimonials', 'Feedback', 'Testimonials'],
  ['blog', 'writing', 'Writing', 'Articles'],
  ['contact', 'contact', 'Contact', 'Get in touch'],
]

const NAVIGATION = [
  ['About', '/#about'], ['Experience', '/#experience'], ['Skills', '/#skills'],
  ['Projects', '/projects'], ['Blog', '/blog'], ['Contact', '/#contact'],
]

async function migrate(store, { dryRun = false, log = () => {} } = {}) {
  const list = (type) => store.listItems(type)
  const create = async (type, data, published = true) => {
    log(`add ${type}: ${data.title || data.company || data.degree || data.label || data.type}${published ? '' : ' (hidden draft)'}`)
    return dryRun ? { id: '0'.repeat(24), data } : store.createItem(type, { data, published })
  }
  const update = async (type, item, data, published = item.published) => {
    if (!dryRun) await store.updateItem(type, item.id, { data, published })
  }

  // Project categories and web addresses
  const projects = await list('projects')
  const categories = new Map((await list('projectCategories')).map((c) => [c.data.title, c.id]))
  const slugs = new Set(projects.map((p) => p.data.slug).filter(Boolean))
  for (const project of projects) {
    const data = { ...project.data }
    let changed = false
    if (data.category && !data.categoryId) {
      if (!categories.has(data.category)) {
        categories.set(data.category, (await create('projectCategories', { title: data.category })).id)
      }
      data.categoryId = categories.get(data.category)
      changed = true
    }
    if (!data.slug) {
      let slug = slugify(data.title) || 'project'
      while (slugs.has(slug)) slug += '-2'
      slugs.add(slug)
      data.slug = slug
      changed = true
    }
    if (changed) {
      log(`update project: ${data.title} -> /projects/${data.slug}`)
      await update('projects', project, data)
    }
  }

  // Old resume columns become education, experience, achievements and certifications
  const resume = await list('resume')
  const empty = {}
  for (const type of ['education', 'experience', 'achievements', 'certifications']) {
    empty[type] = (await list(type)).length === 0
  }
  for (const { data: r, published } of resume) {
    const [startYear, endYear = ''] = String(r.year || '').split('-')
    if (/educat/i.test(r.group) && empty.education) {
      await create('education', { degree: r.title, institution: r.institution, startYear, endYear, description: r.details, grade: /gold medal/i.test(r.details) ? 'Gold Medalist' : '' }, published)
    } else if (/certif/i.test(r.group) && empty.certifications) {
      await create('certifications', { title: r.title, issuer: r.institution, date: r.year, description: r.details }, published)
    } else if (/competition|participant|award/i.test(r.title) && empty.achievements) {
      await create('achievements', { title: r.title, issuer: r.institution, date: r.year, description: r.details }, published)
    } else if (/experien/i.test(r.group) && empty.experience) {
      await create('experience', { company: r.institution, role: r.title, startDate: r.year, description: r.details }, published)
    }
  }

  const settings = await store.getSettings()
  if (empty.achievements && /gold medal/i.test(settings.badgeTitle || '')) {
    await create('achievements', { title: 'Gold Medalist', issuer: 'NED University of Engineering & Technology', description: 'Gold Medal for the highest academic performance in the Department of Computer Science.' })
  }
  if (empty.experience) {
    await create('experience', { company: 'SESSI', role: 'Forward Deployed Engineer', current: true })
    // Hidden until the dates and details are confirmed in the admin panel.
    await create('experience', { company: 'Freelancing', role: 'Web Developer', employmentType: 'Freelance' }, false)
  }

  // New home page sections
  const sections = await list('sections')
  const existing = new Set(sections.map((s) => s.data.type))
  const added = []
  for (const [type, slug, eyebrow, title] of SECTIONS) {
    if (!existing.has(type)) added.push(await create('sections', { type, slug, eyebrow, title, subtitle: '' }))
  }
  const resumeSection = sections.find((s) => s.data.type === 'resume')
  if (resumeSection?.published) {
    log('hide section: resume (replaced by experience, education and certifications)')
    await update('sections', resumeSection, resumeSection.data, false)
  }
  // Headings from the first version were split into two parts.
  for (const section of sections) {
    const { data } = section
    if (data.highlight) {
      await update('sections', section, { ...data, title: `${data.title} ${data.highlight}`.trim(), highlight: '' },
        data.type === 'resume' ? false : section.published)
    }
  }
  if (added.length && !dryRun) {
    const position = (s) => {
      const i = SECTIONS.findIndex(([type]) => type === s.data.type)
      return i === -1 ? SECTIONS.length - 1.5 : i
    }
    const ordered = (await list('sections')).sort((a, b) => position(a) - position(b))
    await store.reorderItems('sections', ordered.map((s) => s.id))
  }

  if ((await list('navigation')).length === 0) {
    for (const [label, url] of NAVIGATION) await create('navigation', { label, url })
  }

  // New settings, only where nothing is set yet
  const defaults = {
    heroRole: 'Forward Deployed Engineer at SESSI · Full Stack Developer',
    heroHeadline: 'I build real-world web applications and digital solutions.',
    heroHighlight: settings.badgeTitle ? `${settings.badgeTitle}, NED University of Engineering & Technology` : '',
    accentColor: '#1d4ed8',
    accentColorDark: '#8ab4ff',
    defaultTheme: 'system',
    siteDescription: settings.heroTagline || '',
    siteUrl: 'https://pawanportfolio-plum.vercel.app',
    heroButtons: [{ label: 'Get in touch', url: '#contact', style: 'primary' }],
  }
  const firstRun = !settings.heroRole
  const next = { ...settings }
  for (const [key, value] of Object.entries(defaults)) {
    if (key === 'heroButtons' ? firstRun : !next[key]) next[key] = value
  }
  if (firstRun) {
    log('update settings: add profile, theme and SEO fields')
    if (!dryRun) await store.saveSettings(next)
  }
}

module.exports = { migrate }
