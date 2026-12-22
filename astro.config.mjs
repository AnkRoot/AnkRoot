import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

const markdownUrlNodeTypes = new Set(['definition', 'image', 'link']);

const isSafeMarkdownUrl = (value) => {
  if (typeof value !== 'string' || value.trim() === '') {
    return false;
  }

  const normalizedValue = value.trim().replace(/[\u0000-\u0020]/g, '');

  if (/^\\/.test(normalizedValue) || /^\/[\\/]/.test(normalizedValue)) {
    return false;
  }

  try {
    const protocol = new URL(normalizedValue, 'https://example.invalid/').protocol;
    return protocol === 'http:' || protocol === 'https:';
  } catch {
    return false;
  }
};

const rejectUnsafeMarkdown = () => (tree, file) => {
  const filePath = file.path ?? '未知 Markdown 文件';
  const visit = (node) => {
    if (node.type === 'html') {
      throw new Error(`Markdown 不允许原始 HTML：${filePath}`);
    }

    if (markdownUrlNodeTypes.has(node.type) && !isSafeMarkdownUrl(node.url)) {
      throw new Error(`Markdown 链接必须使用站内相对路径或 HTTP/HTTPS：${filePath}`);
    }

    node.children?.forEach(visit);
  };

  visit(tree);
};

const codeBlockTransformer = {
  pre(node) {
    node.properties.tabIndex = 0;
    node.properties.style = `${node.properties.style ?? ''} white-space: pre;`;
  },
};

export default defineConfig({
  site: 'https://010314.xyz',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [rejectUnsafeMarkdown],
    remarkRehype: {
      allowDangerousHtml: false,
    },
    shikiConfig: {
      theme: 'github-dark',
      wrap: false,
      transformers: [codeBlockTransformer],
    },
  },
});
