import { componentStyle } from '../_styles/component-style';
import { tokens } from '../_styles/globals.css';

export const trigger = componentStyle({
  cursor: 'pointer',
});

export const popup = componentStyle({
  position: 'relative',
  borderRadius: 8,
  backgroundColor: tokens.color.white,
  padding: '4px 12px',
  fontSize: 14,
  color: tokens.color.greyscale[300],
  border: '1px solid',
  borderColor: tokens.color.greyscale[50],
  boxShadow: '0px 4px 6px rgba(0, 0, 0, 0.1)',
  transition: 'transform 0.15s ease-in-out, opacity 0.15s ease-in-out',
  transformOrigin: 'var(--transform-origin)',

  selectors: {
    '&[data-ending-style]': {
      transform: 'scale(0.9)',
      opacity: 0,
    },
    '&[data-starting-style]': {
      transform: 'scale(0.9)',
      opacity: 0,
    },
  },
});

export const arrow = componentStyle({
  position: 'absolute',
  top: 0,
  color: tokens.color.white,
  strokeWidth: 1,
  stroke: tokens.color.greyscale[50],

  selectors: {
    '&[data-side=bottom]': {
      bottom: '100%',
      transform: 'translateY(1.5px) rotate(180deg)',
    },
    '&[data-side=left]': {
      right: '-13px',
      transform: 'rotate(90deg)',
    },
    '&[data-side=right]': {
      left: '-13px',
      transform: 'rotate(-90deg)',
    },
    '&[data-side=top]': {
      bottom: '-10px',
    },
  },
});
