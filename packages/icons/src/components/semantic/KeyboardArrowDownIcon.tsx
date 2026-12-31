import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const KeyboardArrowDownIcon = (props: IconProps) => {
  const id = useId();
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="0 -0.3 24 24"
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
            d="M11.293 14.693L6.699 10.099C6.313 9.713 6.313 9.087 6.699 8.701L6.701 8.699C7.087 8.313 7.713 8.313 8.099 8.699L12 12.6L15.901 8.699C16.287 8.313 16.913 8.313 17.299 8.699L17.301 8.701C17.687 9.087 17.687 9.713 17.301 10.099L12.707 14.693C12.317 15.083 11.683 15.083 11.293 14.693Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

KeyboardArrowDownIcon.displayName = 'KeyboardArrowDownIcon';
