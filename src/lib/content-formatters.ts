import type { EntryKind, LinkStatus, Timestamped } from '../core/content-contracts';

const dateFormatter = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'UTC',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

export const formatDate = (date: Date) => dateFormatter.format(date);

export const hasBeenUpdated = <T extends Timestamped>(value: T) => (
  Boolean(value.updated && value.updated.getTime() > value.date.getTime())
);

const kindLabels: Record<EntryKind, string> = {
  link: '链接',
  note: '笔记',
  blog: '文章',
};

export const formatKindLabel = (kind: EntryKind) => kindLabels[kind];

const statusLabels: Record<LinkStatus, string> = {
  active: '常用',
  stable: '稳定',
  experimental: '实验中',
  archived: '已归档',
};

export const formatStatusLabel = (status?: LinkStatus) => (status ? statusLabels[status] : '');

export const slugifyTag = (value: string) => {
  const slug = value
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\p{L}\p{N}-]/gu, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!slug) {
    throw new Error(`标签无效："${value}" 无法生成稳定路由`);
  }

  return slug;
};
