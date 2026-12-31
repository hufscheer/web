import type { IconProps } from '~/types';

import Icon from '~/icon';

export const CaptainIcon = (props: IconProps) => (
  <Icon {...props}>
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M18.75 7.5a7.5 7.5 0 1 0 0 9" />
    </svg>
  </Icon>
);

CaptainIcon.displayName = 'CaptainIcon';
