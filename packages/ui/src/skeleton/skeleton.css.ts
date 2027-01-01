import { keyframes } from '@vanilla-extract/css';

import { componentStyle } from '../_styles/component-style';
import { tokens } from '../_styles/globals.css';

const pulse = keyframes({
  '50%': { opacity: 0.5 },
});

export const skeleton = componentStyle({
  width: '100%',
  padding: '0.75rem',
  borderRadius: '0.375rem',
  backgroundColor: tokens.color.neutral[200],
  animation: `${pulse} 2s cubic-bezier(0.4, 0, 0.6, 1) infinite`,
  '@media': {
    '(prefers-reduced-motion: reduce)': { animation: 'none' },
  },
});
