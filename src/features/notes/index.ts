import { getCollection } from 'astro:content';
import { createActivityItem, filterAndSortByActivityDesc } from '../../core/content-primitives';
import type { ActivityItem, CategoryReference, NoteEntry } from '../../core/content-contracts';

export const loadVisibleNotes = async () => filterAndSortByActivityDesc(await getCollection('notes'));

export const noteToActivityItem = (
  entry: NoteEntry,
  category: CategoryReference,
): ActivityItem => createActivityItem(
  entry,
  'note',
  `/notes/${entry.slug}/`,
  category,
);
