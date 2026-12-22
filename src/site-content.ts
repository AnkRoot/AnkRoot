import { blogToActivityItem, loadVisibleBlog } from './features/blog';
import { loadVisibleWorks } from './features/works';
import { loadVisibleCategories } from './features/categories';
import { linkToActivityItem, loadVisibleLinks } from './features/links';
import { loadVisibleNotes, noteToActivityItem } from './features/notes';
import {
  assertVisibleCategoryReferences,
  createCategoryMap,
} from './core/category-primitives';
import { mapActivityItems, sortActivityItemsInPlace } from './core/content-primitives';
import type { SiteContent } from './core/content-contracts';

const loadSiteContent = async (): Promise<SiteContent> => {
  const [categories, links, notes, blog, works] = await Promise.all([
    loadVisibleCategories(),
    loadVisibleLinks(),
    loadVisibleNotes(),
    loadVisibleBlog(),
    loadVisibleWorks(),
  ]);

  const categoryMap = createCategoryMap(categories);

  assertVisibleCategoryReferences(links, categoryMap, 'links');
  assertVisibleCategoryReferences(notes, categoryMap, 'notes');
  assertVisibleCategoryReferences(blog, categoryMap, 'blog');

  const linkItems = mapActivityItems(links, categoryMap, linkToActivityItem);
  const noteItems = mapActivityItems(notes, categoryMap, noteToActivityItem);
  const blogItems = mapActivityItems(blog, categoryMap, blogToActivityItem);

  const activityItems = sortActivityItemsInPlace([...linkItems, ...noteItems, ...blogItems]);

  return {
    categories,
    categoryMap,
    notes,
    blog,
    linkItems,
    noteItems,
    blogItems,
    works,
    activityItems,
  };
};

let siteContentPromise: Promise<SiteContent> | undefined;

export const getSiteContent = () => {
  if (import.meta.env.DEV) {
    return loadSiteContent();
  }

  siteContentPromise ??= loadSiteContent();
  return siteContentPromise;
};
