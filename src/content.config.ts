import { defineCollection, reference, z } from 'astro:content';
import { slugifyTag } from './lib/content-formatters';

const canCreateSlug = (value: string) => {
  try {
    slugifyTag(value);
    return true;
  } catch {
    return false;
  }
};

const tagSchema = z.string().trim().min(1).refine(canCreateSlug, '标签必须能生成稳定路由');

const externalUrlSchema = z.string().url().refine((value) => {
  try {
    const protocol = new URL(value).protocol;
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
}, '链接必须使用 HTTP 或 HTTPS 协议');

const workAssetPathSchema = z.string().trim().min(1).refine((value) => {
  try {
    const url = new URL(value, 'https://010314.xyz');
    return value.startsWith('/works/')
      && !value.includes('\\')
      && !value.split('/').some((segment) => segment === '.' || segment === '..')
      && url.origin === 'https://010314.xyz'
      && url.pathname.startsWith('/works/')
      && !url.search
      && !url.hash;
  } catch {
    return false;
  }
}, '作品素材必须使用 /works/ 下的站内绝对路径');

const workDimensionSchema = z.number().int().positive().max(16384);

const workImageVariantSchema = z.object({
  src: workAssetPathSchema,
  width: workDimensionSchema,
});

const workCoverSchema = z.object({
  src: workAssetPathSchema,
  alt: z.string().trim().min(1),
  width: workDimensionSchema,
  height: workDimensionSchema,
  variants: z.array(workImageVariantSchema).refine((variants) => (
    new Set(variants.map(({ width }) => width)).size === variants.length
  ), '图片变体宽度不能重复').default([]),
});

const workMediaSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('image'),
    ...workCoverSchema.shape,
    caption: z.string().trim().min(1).optional(),
  }),
  z.object({
    type: z.literal('video'),
    src: workAssetPathSchema,
    width: workDimensionSchema,
    height: workDimensionSchema,
    poster: workAssetPathSchema.optional(),
    caption: z.string().trim().min(1).optional(),
    captions: z.object({
      src: workAssetPathSchema,
      language: z.string().trim().min(2),
      label: z.string().trim().min(1),
    }).optional(),
  }),
  z.object({
    type: z.literal('audio'),
    src: workAssetPathSchema,
    title: z.string().trim().min(1),
    caption: z.string().trim().min(1).optional(),
  }),
]);

const baseSchema = {
  title: z.string().min(1),
  abstract: z.string().min(1),
  tags: z.array(tagSchema).default([]),
  date: z.coerce.date(),
  updated: z.coerce.date().optional(),
  draft: z.boolean().default(false),
};

const createEntrySchema = <TSchema extends z.ZodRawShape>(schema: TSchema) => z.object({
  ...baseSchema,
  ...schema,
}).refine((data) => !data.updated || !data.date || data.updated >= data.date, {
  path: ['updated'],
  message: 'updated 不能早于 date',
});

const categories = defineCollection({
  type: 'content',
  schema: z.object({
    title: z.string().min(1),
    abstract: z.string().min(1),
    draft: z.boolean().default(false),
    order: z.number().int().default(99),
  }),
});

const links = defineCollection({
  type: 'content',
  schema: createEntrySchema({
    url: externalUrlSchema,
    category: reference('categories'),
    status: z.enum(['active', 'stable', 'experimental', 'archived']).default('active'),
    pinned: z.boolean().default(false),
  }),
});

const notes = defineCollection({
  type: 'content',
  schema: createEntrySchema({
    category: reference('categories'),
  }),
});

const blog = defineCollection({
  type: 'content',
  schema: createEntrySchema({
    category: reference('categories'),
  }),
});

const works = defineCollection({
  type: 'content',
  schema: createEntrySchema({
    medium: z.string().trim().min(1).max(40).refine(canCreateSlug, '创作媒介必须能生成稳定路由'),
    cover: workCoverSchema.optional(),
    media: z.array(workMediaSchema).default([]),
    url: externalUrlSchema.optional(),
  }),
});

export const collections = {
  categories,
  links,
  notes,
  blog,
  works,
};
