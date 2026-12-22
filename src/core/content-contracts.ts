import type { CollectionEntry } from 'astro:content';

export type CategoryEntry = CollectionEntry<'categories'>;
export type LinkEntry = CollectionEntry<'links'>;
export type NoteEntry = CollectionEntry<'notes'>;
export type BlogEntry = CollectionEntry<'blog'>;
export type WorkEntry = CollectionEntry<'works'>;
export type EntryKind = 'link' | 'note' | 'blog';

export type Timestamped = {
  date: Date;
  updated?: Date;
};

export type CategoryMap = ReadonlyMap<string, CategoryEntry>;
export type LinkStatus = 'active' | 'stable' | 'experimental' | 'archived';

export type LinkActivityItemSpecificFields = {
  pinned?: boolean;
  status: LinkStatus;
};

type ActivityItemBase = {
  title: string;
  abstract: string;
  date: Date;
  updated?: Date;
  href: string;
  tags: string[];
  category: CategoryReference;
};

export type CategoryReference = {
  label: string;
  slug: string;
};

export type ActivityItem = ActivityItemBase & (
  | (LinkActivityItemSpecificFields & { kind: 'link'; pinned: boolean })
  | { kind: 'note' | 'blog' }
);

export type LinkActivityItem = Extract<ActivityItem, { kind: 'link' }>;

export type CategoryItemGroup<TItem extends ActivityItem = ActivityItem> = {
  category: CategoryEntry;
  items: TItem[];
};

export type TagDirectoryItem = {
  tag: string;
  count: number;
  slug: string;
};

export type CategoryDirectoryItem = {
  category: CategoryEntry;
  total: number;
  linkCount: number;
  noteCount: number;
  blogCount: number;
  latest: ActivityItem | null;
};

export type TagPageData = {
  tag: TagDirectoryItem;
  items: ActivityItem[];
  works: WorkEntry[];
};

export type LinkIndexData = {
  pinned: LinkActivityItem[];
  groups: CategoryItemGroup<LinkActivityItem>[];
};

export type SiteContent = {
  categories: readonly CategoryEntry[];
  categoryMap: CategoryMap;
  notes: readonly NoteEntry[];
  blog: readonly BlogEntry[];
  linkItems: readonly LinkActivityItem[];
  noteItems: readonly ActivityItem[];
  blogItems: readonly ActivityItem[];
  works: readonly WorkEntry[];
  activityItems: readonly ActivityItem[];
};
