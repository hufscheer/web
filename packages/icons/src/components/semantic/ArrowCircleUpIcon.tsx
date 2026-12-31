import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const ArrowCircleUpIcon = (props: IconProps) => {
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
            d="M11.998 16L12.002 16C12.553 16 13 15.553 13 15.002L13 11.8L13.901 12.701C14.287 13.087 14.913 13.087 15.299 12.701L15.301 12.699C15.687 12.313 15.687 11.687 15.301 11.301L12.707 8.707C12.317 8.317 11.683 8.317 11.293 8.707L8.699 11.301C8.313 11.687 8.313 12.313 8.699 12.699L8.701 12.701C9.087 13.087 9.713 13.087 10.099 12.701L11 11.8L11 15.002C11 15.553 11.447 16 11.998 16ZM12 22C10.617 22 9.317 21.738 8.1 21.212C6.883 20.688 5.825 19.975 4.925 19.075C4.025 18.175 3.313 17.117 2.788 15.9C2.263 14.683 2 13.383 2 12C2 10.617 2.263 9.317 2.788 8.1C3.313 6.883 4.025 5.825 4.925 4.925C5.825 4.025 6.883 3.313 8.1 2.788C9.317 2.263 10.617 2 12 2C13.383 2 14.683 2.263 15.9 2.788C17.117 3.313 18.175 4.025 19.075 4.925C19.975 5.825 20.688 6.883 21.212 8.1C21.738 9.317 22 10.617 22 12C22 13.383 21.738 14.683 21.212 15.9C20.688 17.117 19.975 18.175 19.075 19.075C18.175 19.975 17.117 20.688 15.9 21.212C14.683 21.738 13.383 22 12 22Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

ArrowCircleUpIcon.displayName = 'ArrowCircleUpIcon';
