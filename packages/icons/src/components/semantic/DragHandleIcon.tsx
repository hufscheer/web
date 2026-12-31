import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const DragHandleIcon = (props: IconProps) => {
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
            d="M4 14.002L4 13.998C4 13.447 4.447 13 4.998 13L19.002 13C19.553 13 20 13.447 20 13.998L20 14.002C20 14.553 19.553 15 19.002 15L4.998 15C4.447 15 4 14.553 4 14.002ZM4 10.002L4 9.998C4 9.447 4.447 9 4.998 9L19.002 9C19.553 9 20 9.447 20 9.998L20 10.002C20 10.553 19.553 11 19.002 11L4.998 11C4.447 11 4 10.553 4 10.002Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

DragHandleIcon.displayName = 'DragHandleIcon';
