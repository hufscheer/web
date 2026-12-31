import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const CheckSmallIcon = (props: IconProps) => {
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
            d="M9.293 15.693L6.699 13.099C6.313 12.713 6.313 12.087 6.699 11.701L6.701 11.699C7.087 11.313 7.713 11.313 8.099 11.699L10 13.6L15.901 7.699C16.287 7.313 16.913 7.313 17.299 7.699L17.301 7.701C17.687 8.087 17.687 8.713 17.301 9.099L10.707 15.693C10.317 16.083 9.683 16.083 9.293 15.693Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

CheckSmallIcon.displayName = 'CheckSmallIcon';
