import type { values } from '../_styles/contract';

import { tokens } from '../_styles/globals.css';

type Override<Tokens> = {
  [Key in keyof Tokens]?: Tokens[Key] extends string ? string : Override<Tokens[Key]>;
};

export type Theme = Override<typeof values>;

type TokenTree = { [key: string]: string | TokenTree };
type OverrideTree = { [key: string]: string | OverrideTree | undefined };

const getDeclarations = (theme: OverrideTree, references: TokenTree): string[] =>
  Object.entries(theme).flatMap(([key, value]) => {
    const reference = references[key];

    if (typeof value === 'string' && typeof reference === 'string') {
      return [`${reference.slice('var('.length, -1)}:${value};`];
    }
    if (typeof value === 'object' && typeof reference === 'object') {
      return getDeclarations(value, reference);
    }
    return [];
  });

// 레이어에 넣지 않아야 스타일시트를 불러오는 순서와 관계없이 기본값(@layer theme)보다 우선한다.
export const createThemeCss = (theme: Theme) => `:root{${getDeclarations(theme, tokens).join('')}}`;
