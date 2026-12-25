export const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString(undefined, { dateStyle: 'medium' });
};

export const paragraphs = (text = '') => text.split(/\n\s*\n/).filter(Boolean);
