import { readFileSync, writeFileSync } from 'node:fs';

const DOUBLETAKE_LINK = /(raw\.githubusercontent\.com\/CasHil\/doubletake\/|github\.com\/CasHil\/doubletake\/blob\/)[^/]+(\/[^)\s"]+)/g;

interface Facts {
  release: string;
  lessons: number;
}

export function refreshed(readme: string, { release, lessons }: Facts): string {
  return readme.replace(DOUBLETAKE_LINK, `$1${release}$2`).replace(/\d+(?= free lessons)/, String(lessons));
}

export const doubletakeFiles = (readme: string): string[] => [...new Set([...readme.matchAll(DOUBLETAKE_LINK)].map(([, , path = '']) => path.slice(1)))];

export const lessonsIn = (paths: string[]): number => paths.filter((path) => /^lessen\/.+\/slides\.md$/.test(path)).length;

async function github(path: string): Promise<any> {
  const response = await fetch(`https://api.github.com/repos/CasHil/${path}`, { headers: { authorization: `Bearer ${process.env.GITHUB_TOKEN}` } });
  if (!response.ok) throw new Error(`GitHub answered ${response.status} for ${path}`);
  return response.json();
}

async function facts(): Promise<Facts> {
  const { tag_name: release } = await github('doubletake/releases/latest');
  const { tree, truncated } = await github('informatica/git/trees/main?recursive=1');
  const lessons = lessonsIn(tree.map(({ path }: { path: string }) => path));
  if (!release || truncated || lessons === 0) throw new Error('GitHub did not list the release or every lesson.');
  return { release, lessons };
}

if (import.meta.main) {
  const now = await facts();
  const next = refreshed(readFileSync('README.md', 'utf8'), now);
  for (const file of doubletakeFiles(next)) await github(`doubletake/contents/${file}?ref=${now.release}`);
  writeFileSync('README.md', next);
  console.log(`Doubletake ${now.release}, ${now.lessons} lessons.`);
}
