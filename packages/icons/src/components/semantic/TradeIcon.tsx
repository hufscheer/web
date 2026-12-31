import type { IconProps } from '~/types';

import Icon from '~/icon';

export const TradeIcon = (props: IconProps) => (
  <Icon {...props}>
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M8 19V5.5M3.9 9.5L8 5.4L12.1 9.5" color="#34C759" />
      <path d="M16 5V18.5M20.1 14.5L16 18.6L11.9 14.5" color="#FC5555" />
    </svg>
  </Icon>
);

TradeIcon.displayName = 'TradeIcon';
