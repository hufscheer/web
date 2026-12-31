import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const ChevronForwardIcon = (props: IconProps) => {
  const id = useId();
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="-0.3 0 24 24"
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
            d="M12.6 12L8.699 8.099C8.313 7.713 8.313 7.087 8.699 6.701L8.701 6.699C9.087 6.313 9.713 6.313 10.099 6.699L14.693 11.293C15.083 11.683 15.083 12.317 14.693 12.707L10.099 17.301C9.713 17.687 9.087 17.687 8.701 17.301L8.699 17.299C8.313 16.913 8.313 16.287 8.699 15.901L12.6 12Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

ChevronForwardIcon.displayName = 'ChevronForwardIcon';
