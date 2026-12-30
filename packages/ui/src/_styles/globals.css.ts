import { createGlobalTheme, createGlobalThemeContract, globalLayer } from '@vanilla-extract/css';

// Tailwind의 theme 레이어와 이름을 맞춰, 앱이 @layer base에서 토큰을 재정의할 수 있게 한다.
const themeLayer = globalLayer('theme');

// 토큰을 추가하면 Tailwind 클래스로 쓸 수 있도록 css/theme.css에도 연결한다.
export const tokens = createGlobalThemeContract({
  colors: {
    white: 'color-white',
    'white-alpha-30': 'color-white-alpha-30',
    black: 'color-black',
    toast: 'color-toast',

    primary: {
      50: 'color-primary-50',
      100: 'color-primary-100',
      200: 'color-primary-200',
      500: 'color-primary-500',
      600: 'color-primary-600',
      700: 'color-primary-700',
    },

    danger: {
      50: 'color-danger-50',
      100: 'color-danger-100',
      200: 'color-danger-200',
      600: 'color-danger-600',
      700: 'color-danger-700',
      800: 'color-danger-800',
    },

    green: {
      600: 'color-green-600',
    },

    neutral: {
      50: 'color-neutral-50',
      100: 'color-neutral-100',
      200: 'color-neutral-200',
      300: 'color-neutral-300',
      400: 'color-neutral-400',
      500: 'color-neutral-500',
      600: 'color-neutral-600',
      700: 'color-neutral-700',
      800: 'color-neutral-800',
      900: 'color-neutral-900',
    },

    greyscale: {
      25: 'color-greyscale-25',
      50: 'color-greyscale-50',
      100: 'color-greyscale-100',
      200: 'color-greyscale-200',
      300: 'color-greyscale-300',
      400: 'color-greyscale-400',
      500: 'color-greyscale-500',
      600: 'color-greyscale-600',
      700: 'color-greyscale-700',
      900: 'color-greyscale-900',
    },
  },

  zIndex: {
    above: 'z-index-above',
    header: 'z-index-header',
    overlay: 'z-index-overlay',
    modal: 'z-index-modal',
  },

  app: {
    maxWidth: 'app-max-width',
    inlinePadding: 'app-inline-padding',
  },
});

createGlobalTheme(':root', tokens, {
  '@layer': themeLayer,

  colors: {
    white: '#ffffff',
    'white-alpha-30': 'rgba(255, 255, 255, 0.3)',
    black: '#000000',
    toast: '#374553',

    primary: {
      50: '#f8fbff',
      100: '#f2f8ff',
      200: '#e0edff',
      500: '#4d9fff',
      600: '#007aff',
      700: '#0056cc',
    },

    danger: {
      50: '#fff8f7',
      100: '#fff0ef',
      200: '#ffe0de',
      600: '#fc5555',
      700: '#e63939',
      800: '#cc2626',
    },

    green: {
      600: '#1ada3b',
    },

    neutral: {
      50: 'oklch(98.5% 0 0)',
      100: 'oklch(97% 0 0)',
      200: 'oklch(92.2% 0 0)',
      300: 'oklch(87% 0 0)',
      400: 'oklch(70.8% 0 0)',
      500: 'oklch(55.6% 0 0)',
      600: 'oklch(43.9% 0 0)',
      700: 'oklch(37.1% 0 0)',
      800: 'oklch(26.9% 0 0)',
      900: 'oklch(20.5% 0 0)',
    },

    greyscale: {
      25: '#f5f5f7',
      50: '#ebecee',
      100: '#c1c5ca',
      200: '#a3a9b0',
      300: '#79828c',
      400: '#5f6a75',
      500: '#374553',
      600: '#323f4c',
      700: '#27313b',
      900: '#141b21',
    },
  },

  zIndex: {
    above: '1',
    header: '10',
    overlay: '1000',
    modal: '1001',
  },

  app: {
    maxWidth: '400px',
    inlinePadding: '20px',
  },
});
