import { getCategoryId, getCategoryReference } from './category-primitives';
import type {
  ActivityItem,
  BlogEntry,
  CategoryMap,
  CategoryReference,
  EntryKind,
  LinkActivityItem,
  LinkActivityItemSpecificFields,
  LinkEntry,
  NoteEntry,
} from './content-contracts';

export const isVisible = <T extends { data: { draft?: boolean } }>(entry: T) => !entry.data.draft;

export const getDisplayDate = <T extends { date: Date; updated?: Date }>(value: T) => value.updated ?? value.date;

const compareStableKeys = (left: string, right: string) => (
  left < right ? -1 : left > right ? 1 : 0
);

const compareActivityDates = (left: { date: Date; updated?: Date }, right: { date: Date; updated?: Date }) => (
  getDisplayDate(right).getTime() - getDisplayDate(left).getTime()
);

export const filterAndSortByActivityDesc = <T extends { slug: string; data: { draft?: boolean; date: Date; updated?: Date } }>(
  entries: readonly T[],
) => (
  entries.filter(isVisible).sort((left, right) => (
    compareActivityDates(left.data, right.data) || compareStableKeys(left.slug, right.slug)
  ))
);

export const mapActivityItems = <TEntry extends LinkEntry | NoteEntry | BlogEntry, TItem extends ActivityItem>(
  entries: readonly TEntry[],
  categoryMap: CategoryMap,
  converter: (entry: TEntry, category: CategoryReference) => TItem,
) => entries.map((entry) => converter(entry, getCategoryReference(getCategoryId(entry), categoryMap)));

export const sortActivityItemsInPlace = (items: ActivityItem[]) => (
  items.sort((left, right) => (
    compareActivityDates(left, right)
    || compareStableKeys(left.kind, right.kind)
    || compareStableKeys(left.href, right.href)
  ))
);

export function createActivityItem(
  entry: LinkEntry,
  kind: 'link',
  href: string,
  category: CategoryReference,
  specificFields: LinkActivityItemSpecificFields,
): LinkActivityItem;
export function createActivityItem(
  entry: NoteEntry | BlogEntry,
  kind: 'note' | 'blog',
  href: string,
  category: CategoryReference,
): ActivityItem;
export function createActivityItem(
  entry: LinkEntry | NoteEntry | BlogEntry,
  kind: EntryKind,
  href: string,
  category: CategoryReference,
  specificFields?: LinkActivityItemSpecificFields,
): ActivityItem | LinkActivityItem {
  const item = {
    title: entry.data.title,
    abstract: entry.data.abstract,
    date: entry.data.date,
    updated: entry.data.updated,
    href,
    tags: entry.data.tags,
    category,
    kind,
  } as ActivityItem & Partial<LinkActivityItemSpecificFields>;

  if (kind === 'link') {
    if (!specificFields) {
      throw new Error(`链接条目 "${entry.id}" 缺少链接状态`);
    }

    item.pinned = specificFields.pinned ?? false;
    item.status = specificFields.status;
  }

  return item;
}

export const buildEntryStaticPaths = <TEntry extends NoteEntry | BlogEntry>(
  entries: readonly TEntry[],
  categoryMap: CategoryMap,
) => entries.filter(isVisible).map((entry) => ({
  params: { slug: entry.slug },
  props: {
    entry,
    category: getCategoryReference(getCategoryId(entry), categoryMap),
  },
}));
