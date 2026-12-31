import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const SendIcon = (props: IconProps) => {
  const id = useId();
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="-1.049 0.640869 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <mask
          id={id}
          style={{ maskType: 'alpha' }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="25"
          height="25"
        >
          <rect x="0.85083" y="0.640869" width="24" height="24" fill="currentColor" />
        </mask>
        <g mask={`url(#${id})`}>
          <path
            d="M20.651 13.566L5.251 20.066C4.918 20.199 4.601 20.17 4.301 19.978C4.001 19.787 3.851 19.508 3.851 19.141L3.851 6.141C3.851 5.774 4.001 5.495 4.301 5.303C4.601 5.112 4.918 5.083 5.251 5.216L20.651 11.716C21.067 11.899 21.276 12.207 21.276 12.641C21.276 13.074 21.067 13.383 20.651 13.566ZM7.24 17.055L15.517 13.562C16.332 13.218 16.332 12.063 15.517 11.719L7.24 8.227C6.58 7.949 5.851 8.433 5.851 9.148L5.851 10.36C5.851 10.819 6.163 11.219 6.608 11.33L11.851 12.641L6.608 13.951C6.163 14.063 5.851 14.463 5.851 14.922L5.851 16.133C5.851 16.849 6.58 17.333 7.24 17.055Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

SendIcon.displayName = 'SendIcon';
