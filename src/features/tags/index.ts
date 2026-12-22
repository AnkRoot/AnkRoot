import { slugifyTag } from '../../lib/content-formatters';
import type { ActivityItem, TagDirectoryItem, TagPageData, WorkEntry } from '../../core/content-contracts';

type TagGroup = {
  tag: string;
  slug: string;
  items: ActivityItem[];
  works: WorkEntry[];
};

const buildTagIndex = (items: readonly ActivityItem[], works: readonly WorkEntry[]): TagPageData[] => {
  const tagGroups = new Map<string, TagGroup>();

  const getTagGroup = (tag: string) => {
    const slug = slugifyTag(tag);
    const group = tagGroups.get(slug);

    if (group && group.tag !== tag) {
      throw new Error(`标签路由冲突："${group.tag}" 与 "${tag}" 都会生成 /tags/${slug}/`);
    }

    if (group) return group;

    const newGroup: TagGroup = { tag, slug, items: [], works: [] };
    tagGroups.set(slug, newGroup);
    return newGroup;
  };

  items.forEach((item) => {
    const seenSlugs = new Set<string>();

    item.tags.forEach((tag) => {
      const group = getTagGroup(tag);
      if (seenSlugs.has(group.slug)) return;
      seenSlugs.add(group.slug);
      group.items.push(item);
    });
  });

  works.forEach((work) => {
    const seenSlugs = new Set<string>();

    work.data.tags.forEach((tag) => {
      const group = getTagGroup(tag);
      if (seenSlugs.has(group.slug)) return;
      seenSlugs.add(group.slug);
      group.works.push(work);
    });
  });

  return [...tagGroups.values()]
    .map((group) => ({
      tag: {
        tag: group.tag,
        count: group.items.length + group.works.length,
        slug: group.slug,
      },
      items: group.items,
      works: group.works,
    }))
    .sort((left, right) => right.tag.count - left.tag.count || left.tag.tag.localeCompare(right.tag.tag, 'zh-CN'));
};

export const buildTagDirectory = (
  items: readonly ActivityItem[],
  works: readonly WorkEntry[],
): TagDirectoryItem[] => buildTagIndex(items, works).map(({ tag }) => tag);

export const buildTagPages = (
  items: readonly ActivityItem[],
  works: readonly WorkEntry[],
): TagPageData[] => buildTagIndex(items, works);
