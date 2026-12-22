import { SITE_NAME, SITE_OWNER } from './site-config';

const SITE_URL = import.meta.env.SITE as string;

const absoluteUrl = (path: string) => new URL(path, SITE_URL).toString();
const SITE_HOME_URL = absoluteUrl('/');

export const OG_IMAGE_URL = absoluteUrl('/og-default.png');
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export type JsonLdObject = Record<string, unknown>;

type BreadcrumbItem = {
  name: string;
  path: string;
};

type BlogPostingOptions = {
  title: string;
  description: string;
  path: string;
  date: Date;
  updated?: Date;
  tags: string[];
  categoryLabel: string;
};

type CreativeWorkOptions = {
  title: string;
  description: string;
  path: string;
  date: Date;
  updated?: Date;
  medium: string;
  tags: string[];
  image?: string;
};

/** 序列化为可安全内联进 <script> 的 JSON-LD 字符串（转义 `<` 防止提前闭合 script 标签） */
export const serializeJsonLd = (data: JsonLdObject): string =>
  JSON.stringify(data).replace(/</g, '\\u003c');

export const buildWebSiteJsonLd = (): JsonLdObject => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: SITE_NAME,
  url: SITE_HOME_URL,
  inLanguage: 'zh-CN',
});

export const buildBreadcrumbJsonLd = (items: BreadcrumbItem[]): JsonLdObject => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const buildCreativeWorkJsonLd = (options: CreativeWorkOptions): JsonLdObject => {
  const url = absoluteUrl(options.path);

  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: options.title,
    description: options.description,
    url,
    mainEntityOfPage: url,
    dateCreated: options.date.toISOString(),
    ...(options.updated ? { dateModified: options.updated.toISOString() } : {}),
    inLanguage: 'zh-CN',
    genre: options.medium,
    ...(options.image ? { image: options.image } : {}),
    keywords: options.tags.join(', '),
    creator: {
      '@type': 'Person',
      name: SITE_OWNER,
      url: SITE_HOME_URL,
    },
  };
};

export const buildBlogPostingJsonLd = (options: BlogPostingOptions): JsonLdObject => {
  const url = absoluteUrl(options.path);

  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: options.title,
    description: options.description,
    url,
    mainEntityOfPage: url,
    datePublished: options.date.toISOString(),
    ...(options.updated ? { dateModified: options.updated.toISOString() } : {}),
    inLanguage: 'zh-CN',
    image: OG_IMAGE_URL,
    keywords: options.tags.join(', '),
    articleSection: options.categoryLabel,
    author: {
      '@type': 'Person',
      name: SITE_OWNER,
      url: SITE_HOME_URL,
    },
  };
};
