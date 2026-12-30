import { readFileSync } from 'node:fs';
import { defineConfig } from 'rolldown';
import { dts } from 'rolldown-plugin-dts';

// 각 패키지 루트에서 실행된다. dependencies와 peerDependencies는 번들에 넣지 않는다.
const { dependencies, peerDependencies } = JSON.parse(readFileSync('package.json', 'utf8'));
const externals = Object.keys({ ...dependencies, ...peerDependencies });

export default defineConfig({
  input: 'src/index.ts',
  external: (id) => externals.some((name) => id === name || id.startsWith(`${name}/`)),
  tsconfig: 'tsconfig.json',
  plugins: [dts()],
  output: {
    dir: 'dist',
    format: 'esm',
    cleanDir: true,
    entryFileNames: '[name].mjs',
    // 파일 단위로 출력해야 'use client'가 선언한 모듈에만 남는다.
    preserveModules: true,
    preserveModulesRoot: 'src',
  },
});
