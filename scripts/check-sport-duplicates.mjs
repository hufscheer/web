#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const orgRoot = join(repoRoot, 'apps/spectator/src/app/org/[orgId]');
const sharedDir = relative(repoRoot, join(orgRoot, '_components'));

const ROUTE_FILE = /^(page|layout|loading|error|not-found|template|default|route)\.(tsx?|jsx?)$/;
const EXTENSIONS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];

const hasSportConstants = (name) => existsSync(join(orgRoot, name, '_constants.ts'));
const sports = readdirSync(orgRoot).filter(hasSportConstants);

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const filesBySport = new Map(
  sports.map((sport) => {
    const root = join(orgRoot, sport);
    return [sport, new Set(walk(root).map((file) => relative(root, file)))];
  }),
);

const read = (sport, file) => readFileSync(join(orgRoot, sport, file), 'utf8');

const [first, ...rest] = sports;
const shared = [...(filesBySport.get(first) ?? [])].filter((file) =>
  rest.every((sport) => filesBySport.get(sport).has(file)),
);
const isIdentical = (file) => rest.every((sport) => read(sport, file) === read(first, file));

const leavesSportTree = (file, specifier) => join(dirname(file), specifier).startsWith('..');

const resolveInSportTree = (file, specifier) => {
  const base = join(dirname(file), specifier);
  return EXTENSIONS.map((ext) => base + ext).find((candidate) =>
    sports.some((sport) => filesBySport.get(sport).has(candidate)),
  );
};

const importsSportBoundFile = (file, specifier) => {
  if (leavesSportTree(file, specifier)) return false;
  const target = resolveInSportTree(file, specifier);
  return target === undefined || sportBound.has(target);
};

const relativeImports = (file) =>
  [...read(first, file).matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)].map(
    ([, specifier]) => specifier,
  );

const sportBound = new Set(
  [
    ...(filesBySport.get(first) ?? []),
    ...rest.flatMap((sport) => [...filesBySport.get(sport)]),
  ].filter((file) => !shared.includes(file) || !isIdentical(file)),
);
for (let changed = true; changed; ) {
  changed = false;
  for (const file of shared) {
    if (sportBound.has(file)) continue;
    if (relativeImports(file).some((specifier) => importsSportBoundFile(file, specifier))) {
      sportBound.add(file);
      changed = true;
    }
  }
}

const offenders = shared.filter(
  (file) => !sportBound.has(file) && !ROUTE_FILE.test(file.split('/').pop()),
);

if (offenders.length > 0) {
  console.error(
    `Found ${offenders.length} file(s) copied unchanged across sport trees (${sports.join(', ')}):\n`,
  );
  for (const file of offenders) console.error(`  ${file}`);
  console.error(
    `\nMove each file to ${sharedDir}/ and import it from every sport tree via '~/app/org/[orgId]/_components/...'.` +
      '\nKeep a per-sport copy only when its content differs per sport.',
  );
  process.exit(1);
}

console.log(`check-sport-duplicates: no shared copies across ${sports.join(', ')}.`);
