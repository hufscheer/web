import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const AddCircleIcon = (props: IconProps) => {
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
            d="M11.998 17L12.002 17C12.553 17 13 16.553 13 16.002L13 13L16.002 13C16.553 13 17 12.553 17 12.002L17 11.998C17 11.447 16.553 11 16.002 11L13 11L13 7.998C13 7.447 12.553 7 12.002 7L11.998 7C11.447 7 11 7.447 11 7.998L11 11L7.998 11C7.447 11 7 11.447 7 11.998L7 12.002C7 12.553 7.447 13 7.998 13L11 13L11 16.002C11 16.553 11.447 17 11.998 17ZM12 22C10.617 22 9.317 21.738 8.1 21.212C6.883 20.688 5.825 19.975 4.925 19.075C4.025 18.175 3.313 17.117 2.788 15.9C2.263 14.683 2 13.383 2 12C2 10.617 2.263 9.317 2.788 8.1C3.313 6.883 4.025 5.825 4.925 4.925C5.825 4.025 6.883 3.313 8.1 2.788C9.317 2.263 10.617 2 12 2C13.383 2 14.683 2.263 15.9 2.788C17.117 3.313 18.175 4.025 19.075 4.925C19.975 5.825 20.688 6.883 21.212 8.1C21.738 9.317 22 10.617 22 12C22 13.383 21.738 14.683 21.212 15.9C20.688 17.117 19.975 18.175 19.075 19.075C18.175 19.975 17.117 20.688 15.9 21.212C14.683 21.738 13.383 22 12 22Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

AddCircleIcon.displayName = 'AddCircleIcon';
