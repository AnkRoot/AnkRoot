import { getCollection } from 'astro:content';
import { createActivityItem, filterAndSortByActivityDesc } from '../../core/content-primitives';
import type { ActivityItem, BlogEntry, CategoryReference } from '../../core/content-contracts';

export const loadVisibleBlog = async () => filterAndSortByActivityDesc(await getCollection('blog'));

export const blogToActivityItem = (
  entry: BlogEntry,
  category: CategoryReference,
): ActivityItem => createActivityItem(
  entry,
  'blog',
  `/blog/${entry.slug}/`,
  category,
);
