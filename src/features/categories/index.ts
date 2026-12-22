import { getCollection } from 'astro:content';
import { buildCategoryItemGroups } from '../../core/category-primitives';
import { isVisible } from '../../core/content-primitives';
import type {
  ActivityItem,
  CategoryDirectoryItem,
  CategoryEntry,
} from '../../core/content-contracts';

export const loadVisibleCategories = async () => {
  const entries = await getCollection('categories');

  return entries
    .filter(isVisible)
    .sort((left, right) => (
      left.data.order - right.data.order
      || left.data.title.localeCompare(right.data.title, 'zh-CN')
      || (left.slug < right.slug ? -1 : left.slug > right.slug ? 1 : 0)
    ));
};

export const buildCategoryDirectory = (
  categories: readonly CategoryEntry[],
  items: readonly ActivityItem[],
): CategoryDirectoryItem[] => (
  buildCategoryItemGroups(categories, items)
    .map(({ category, items: related }) => {
      const counts = { link: 0, note: 0, blog: 0 };
      related.forEach(({ kind }) => {
        counts[kind] += 1;
      });

      return {
        category,
        total: related.length,
        linkCount: counts.link,
        noteCount: counts.note,
        blogCount: counts.blog,
        latest: related[0] ?? null,
      };
    })
);
