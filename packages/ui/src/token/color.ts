// 원본 값이다. 컴포넌트에서는 앱의 재정의가 적용되도록 _styles/globals.css의 tokens를 쓴다.
export const color = {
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
} as const;
