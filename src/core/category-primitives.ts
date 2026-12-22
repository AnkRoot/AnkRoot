import type {
  ActivityItem,
  BlogEntry,
  CategoryEntry,
  CategoryItemGroup,
  CategoryMap,
  CategoryReference,
  LinkEntry,
  NoteEntry,
} from './content-contracts';

export const getCategoryId = (entry: LinkEntry | NoteEntry | BlogEntry) => entry.data.category.id;

const normalizeCategoryKey = (categoryId: string) => categoryId.replace(/\.md$/, '');

export const getCategoryKey = (category: CategoryEntry) => normalizeCategoryKey(category.slug ?? category.id);

const getCategory = (categoryId: string, categoryMap: CategoryMap) => {
  const categoryKey = normalizeCategoryKey(categoryId);
  const category = categoryMap.get(categoryKey);

  if (!category) {
    throw new Error(`找不到分类 "${categoryKey}"`);
  }

  return category;
};

export const getCategoryReference = (categoryId: string, categoryMap: CategoryMap): CategoryReference => {
  const category = getCategory(categoryId, categoryMap);

  return {
    label: category.data.title,
    slug: category.slug,
  };
};

export const createCategoryMap = (categories: readonly CategoryEntry[]): CategoryMap => {
  const categoryMap = new Map<string, CategoryEntry>();

  categories.forEach((entry) => {
    const categoryKey = getCategoryKey(entry);

    if (categoryMap.has(categoryKey)) {
      throw new Error(`分类 key 重复："${categoryKey}"`);
    }

    categoryMap.set(categoryKey, entry);
  });

  return categoryMap;
};

export const assertVisibleCategoryReferences = (
  entries: readonly (LinkEntry | NoteEntry | BlogEntry)[],
  categoryMap: CategoryMap,
  collection: 'links' | 'notes' | 'blog',
) => {
  entries.forEach((entry) => {
    const categoryId = normalizeCategoryKey(getCategoryId(entry));

    if (!categoryMap.has(categoryId)) {
      throw new Error(`集合 ${collection} 中的条目 "${entry.id}" 引用了不可见或不存在的分类 "${categoryId}"`);
    }
  });
};

export const buildCategoryItemGroups = <TItem extends ActivityItem>(
  categories: readonly CategoryEntry[],
  items: readonly TItem[],
): CategoryItemGroup<TItem>[] => {
  const itemsByCategory = new Map<string, TItem[]>();

  items.forEach((item) => {
    const group = itemsByCategory.get(item.category.slug);

    if (group) {
      group.push(item);
      return;
    }

    itemsByCategory.set(item.category.slug, [item]);
  });

  return categories.map((category) => {
    return {
      category,
      items: itemsByCategory.get(getCategoryKey(category)) ?? [],
    };
  });
};
