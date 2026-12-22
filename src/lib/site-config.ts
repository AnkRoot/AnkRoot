export const SITE_NAME = '010314.xyz';
export const SITE_OWNER = 'tzy';
export const SITE_IDENTITY = `${SITE_OWNER}@${SITE_NAME}`;
const GITHUB_PROFILE_URL = 'https://github.com/AnkRoot';

export type PrimaryNavKey = 'home' | 'links' | 'works' | 'blog' | 'notes';
export type AuxiliarySectionKey = 'categories' | 'tags';

type HeaderAction = {
  href: string;
  label: string;
  ariaLabel?: string;
  external?: boolean;
};

export const PRIMARY_NAV_ITEMS = [
  { key: 'home', href: '/', label: '~/' },
  { key: 'links', href: '/links/', label: '~/links' },
  { key: 'works', href: '/works/', label: '~/works' },
  { key: 'blog', href: '/blog/', label: '~/blog' },
  { key: 'notes', href: '/notes/', label: '~/notes' },
] as const;

export const AUXILIARY_SECTION_LABELS: Record<AuxiliarySectionKey, string> = {
  categories: '分类',
  tags: '标签',
};

const STATIC_HEADER_ACTIONS: HeaderAction[] = [
  {
    href: '/categories/',
    label: '分类',
    ariaLabel: '查看全部分类',
  },
  {
    href: GITHUB_PROFILE_URL,
    label: 'GitHub',
    ariaLabel: 'GitHub（新窗口打开）',
    external: true,
  },
];

const TAG_HEADER_ACTION: HeaderAction = {
  href: '/tags/',
  label: '标签',
  ariaLabel: '查看全部标签',
};

export const buildHeaderActions = (auxiliarySection?: AuxiliarySectionKey): HeaderAction[] => {
  const hiddenHref = auxiliarySection ? `/${auxiliarySection}/` : undefined;

  return [TAG_HEADER_ACTION, ...STATIC_HEADER_ACTIONS].filter((item) => item.href !== hiddenHref);
};
