import type { IconProps } from '~/types';

import Icon from '~/icon';

export const ArrowBackIcon = (props: IconProps) => {
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <mask
          style={{ maskType: 'alpha' }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect width="24" height="24" fill="currentColor" />
        </mask>
        <g>
          <path
            d="M7.825 13L12.72 17.895C13.108 18.283 13.106 18.914 12.714 19.299L12.707 19.305C12.316 19.69 11.687 19.687 11.299 19.299L4.707 12.707C4.317 12.317 4.317 11.683 4.707 11.293L11.299 4.701C11.687 4.313 12.316 4.31 12.707 4.695L12.714 4.701C13.106 5.086 13.108 5.717 12.72 6.105L7.825 11L19.002 11C19.553 11 20 11.447 20 11.998L20 12.002C20 12.553 19.553 13 19.002 13L7.825 13Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

ArrowBackIcon.displayName = 'ArrowBackIcon';
