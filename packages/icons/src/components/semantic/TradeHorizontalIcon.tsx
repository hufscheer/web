import type { IconProps } from '~/types';

import Icon from '~/icon';

export const TradeHorizontalIcon = (props: IconProps) => (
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
      <path d="M5 8H18.5M14.5 3.9L18.6 8L14.5 12.1" color="#34C759" />
      <path d="M19 16H5.5M9.5 20.1L5.4 16L9.5 11.9" color="#FC5555" />
    </svg>
  </Icon>
);

TradeHorizontalIcon.displayName = 'TradeHorizontalIcon';
