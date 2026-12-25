export const formatDate = (date: string) => {
  const parsed = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsed.getTime()) ? date : parsed.toLocaleDateString(undefined, { dateStyle: 'medium' });
};

export const percentage = (score: unknown, total: unknown) => {
  if (score === '' || score == null || !(Number(total) > 0)) return '';
  return `${Number(((Number(score) / Number(total)) * 100).toFixed(2))}%`;
};

export const paragraphs = (text = '') => text.split(/\n\s*\n/).filter(Boolean);
