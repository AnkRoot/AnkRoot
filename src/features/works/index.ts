import { getCollection } from 'astro:content';
import { filterAndSortByActivityDesc } from '../../core/content-primitives';
import type { WorkEntry } from '../../core/content-contracts';
import { slugifyTag } from '../../lib/content-formatters';

export const loadVisibleWorks = async () => filterAndSortByActivityDesc(await getCollection('works'));

export type WorkMediumGroup = {
  slug: string;
  label: string;
  items: WorkEntry[];
};

export const buildWorkMediumGroups = (works: readonly WorkEntry[]): WorkMediumGroup[] => {
  const groups = new Map<string, WorkMediumGroup>();

  for (const work of works) {
    const label = work.data.medium;
    const slug = slugifyTag(label);
    const group = groups.get(slug);

    if (group && group.label !== label) {
      throw new Error(`创作媒介路由重复："${group.label}" 与 "${label}" 都映射到 "${slug}"`);
    }

    if (group) {
      group.items.push(work);
    } else {
      groups.set(slug, { slug, label, items: [work] });
    }
  }

  return [...groups.values()].sort((left, right) => left.label.localeCompare(right.label, 'zh-CN'));
};
