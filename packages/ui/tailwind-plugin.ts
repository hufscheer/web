import type { Plugin } from 'vite';

import { tokens } from './src/_styles/contract';
import { breakpoint } from './src/token/layout';
import { utilities } from './src/token/utilities';

type TokenTree = { [key: string]: string | TokenTree };

const getReferences = (tree: TokenTree): string[] =>
  Object.values(tree).flatMap((node) => (typeof node === 'string' ? [node] : getReferences(node)));

const toKebabCase = (property: string) =>
  property.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

const createBlock = (header: string, declarations: [property: string, value: string][]) =>
  [`${header} {`, ...declarations.map(([key, value]) => `  ${key}: ${value};`), '}', ''].join('\n');

const createTailwindCss = () =>
  [
    createBlock(
      '@theme reference inline',
      getReferences({ color: tokens.color, zIndex: tokens.zIndex }).map((reference) => [
        reference.slice('var('.length, -1),
        reference,
      ]),
    ),
    createBlock('@theme', [
      ['--breakpoint-*', 'initial'],
      ...Object.entries(breakpoint).map(([name, value]): [string, string] => [
        `--breakpoint-${name}`,
        value,
      ]),
    ]),
    ...Object.entries(utilities).map(([name, rule]) =>
      createBlock(
        `@utility ${name}`,
        Object.entries(rule).map(([property, value]) => [toKebabCase(property), value]),
      ),
    ),
  ].join('\n');

// @theme과 @utility는 Tailwind 전용 문법이라 vanilla-extract로 출력할 수 없어 토큰에서 만든다.
export const tailwindPlugin = (): Plugin => ({
  name: 'hcc-tailwind-css',
  apply: 'build',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'tailwind.css', source: createTailwindCss() });
  },
});
