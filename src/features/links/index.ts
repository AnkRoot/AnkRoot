import { getCollection } from 'astro:content';
import { buildCategoryItemGroups } from '../../core/category-primitives';
import { createActivityItem, filterAndSortByActivityDesc } from '../../core/content-primitives';
import type {
  CategoryEntry,
  CategoryReference,
  LinkActivityItem,
  LinkEntry,
  LinkIndexData,
} from '../../core/content-contracts';

export const loadVisibleLinks = async () => filterAndSortByActivityDesc(await getCollection('links'));

export const linkToActivityItem = (
  entry: LinkEntry,
  category: CategoryReference,
): LinkActivityItem => createActivityItem(
    entry,
    'link',
    entry.data.url,
    category,
    {
      pinned: entry.data.pinned,
      status: entry.data.status,
    },
  );

export const buildLinkIndexData = (
  categories: readonly CategoryEntry[],
  items: readonly LinkActivityItem[],
): LinkIndexData => ({
  pinned: items.filter((item) => item.pinned),
  groups: buildCategoryItemGroups(categories, items.filter((item) => !item.pinned))
    .filter(({ items: related }) => related.length > 0),
});
