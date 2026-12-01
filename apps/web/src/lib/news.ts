import { getCollection } from 'astro:content';

export async function getNews(locale: string) {
  const posts = await getCollection(
    'news',
    (p) => p.id.startsWith(`${locale}/`) && !p.id.split('/').pop()!.startsWith('_') && !p.data.draft,
  );
  return posts
    .map((p) => ({ ...p, slug: p.id.slice(locale.length + 1) }))
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
