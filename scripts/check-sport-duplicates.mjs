#!/usr/bin/env node
// Fails when a file is copied byte-for-byte across sport route trees
// (apps/spectator/src/app/org/[orgId]/<sport>/). A copied file must be fixed twice and drifts.
// Allowed: Next.js route files (each sport route needs its own) and files that import a
// sport-specific sibling (their behavior differs per sport even though the text is the same).
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const orgRoot = join(repoRoot, 'apps/spectator/src/app/org/[orgId]');
const sharedDir = relative(repoRoot, join(orgRoot, '_components'));

const ROUTE_FILE = /^(page|layout|loading|error|not-found|template|default|route)\.(tsx?|jsx?)$/;
const EXTENSIONS = ['', '.ts', '.tsx', '/index.ts', '/index.tsx'];

// A sport tree is a direct child of org/[orgId] that has its own _constants.ts (SPORT_SLUG).
const sports = readdirSync(orgRoot).filter((name) =>
  existsSync(join(orgRoot, name, '_constants.ts')),
);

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

// Resolve a relative import to a tree-relative file path; null when it leaves the sport tree.
const resolveImport = (file, specifier) => {
  const base = join(dirname(file), specifier);
  if (base.startsWith('..')) return null;
  return EXTENSIONS.map((ext) => base + ext).find((candidate) =>
    sports.some((sport) => filesBySport.get(sport).has(candidate)),
  );
};

const relativeImports = (file) =>
  [...read(first, file).matchAll(/(?:from|import)\s*\(?\s*['"](\.{1,2}\/[^'"]+)['"]/g)].map(
    ([, specifier]) => specifier,
  );

// A file is sport-bound if it differs per sport, or imports a sport-bound file (fixpoint).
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
    const imports = relativeImports(file).map((specifier) => resolveImport(file, specifier));
    if (
      imports.some((target) => target !== null && (target === undefined || sportBound.has(target)))
    ) {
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
