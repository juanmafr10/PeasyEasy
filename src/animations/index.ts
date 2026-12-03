// Every article has its own animation, in this folder, named after the article folder.
import type { Lang } from '../config/site';

type Animation = (props: { lang: Lang }) => unknown;

const modules = import.meta.glob<{ default: Animation }>('./*.astro', { eager: true });
const byId = new Map(Object.entries(modules).map(([path, mod]) => [path.slice(2, -'.astro'.length), mod.default]));

export function hasAnimation(articleId: string): boolean {
  return byId.has(articleId);
}

export function animationFor(articleId: string): Animation {
  const animation = byId.get(articleId);
  if (!animation) throw new Error(`Falta src/animations/${articleId}.astro`);
  return animation;
}
