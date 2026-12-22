import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getSiteContent } from '../site-content';
import { getDisplayDate } from '../core/content-primitives';
import { SITE_NAME } from '../lib/site-config';

export async function GET(context: APIContext) {
  const { activityItems, works } = await getSiteContent();
  const items = [];

  for (const item of activityItems) {
    if (item.kind === 'link') continue;

    items.push({
      title: item.title,
      description: item.abstract,
      link: item.href,
      pubDate: getDisplayDate(item),
      categories: item.tags,
    });
  }

  for (const work of works) {
    items.push({
      title: work.data.title,
      description: work.data.abstract,
      link: `/works/${work.slug}/`,
      pubDate: getDisplayDate(work.data),
      categories: [work.data.medium, ...work.data.tags],
    });
  }

  items.sort((left, right) => right.pubDate.getTime() - left.pubDate.getTime());

  return rss({
    title: SITE_NAME,
    description: `${SITE_NAME} 的笔记、文章与作品更新。`,
    site: context.site!,
    items,
    customData: '<language>zh-cn</language>',
  });
}
