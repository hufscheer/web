import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const CloseIcon = (props: IconProps) => {
  const id = useId();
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
          id={id}
          style={{ maskType: 'alpha' }}
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="24"
          height="24"
        >
          <rect width="24" height="24" fill="currentColor" />
        </mask>
        <g mask={`url(#${id})`}>
          <path
            d="M5.701 18.301L5.699 18.299C5.313 17.913 5.313 17.287 5.699 16.901L10.6 12L5.699 7.099C5.313 6.713 5.313 6.087 5.699 5.701L5.701 5.699C6.087 5.313 6.713 5.313 7.099 5.699L12 10.6L16.901 5.699C17.287 5.313 17.913 5.313 18.299 5.699L18.301 5.701C18.687 6.087 18.687 6.713 18.301 7.099L13.4 12L18.301 16.901C18.687 17.287 18.687 17.913 18.301 18.299L18.299 18.301C17.913 18.687 17.287 18.687 16.901 18.301L12 13.4L7.099 18.301C6.713 18.687 6.087 18.687 5.701 18.301Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

CloseIcon.displayName = 'CloseIcon';
