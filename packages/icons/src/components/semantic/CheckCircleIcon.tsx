import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const CheckCircleIcon = (props: IconProps) => {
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
            d="M11.307 15.293L16.951 9.649C17.337 9.263 17.337 8.637 16.951 8.251L16.949 8.249C16.563 7.863 15.937 7.863 15.551 8.249L10.6 13.2L8.449 11.049C8.063 10.663 7.437 10.663 7.051 11.049L7.049 11.051C6.663 11.437 6.663 12.063 7.049 12.449L9.893 15.293C10.283 15.683 10.917 15.683 11.307 15.293ZM12 22C10.617 22 9.317 21.738 8.1 21.212C6.883 20.688 5.825 19.975 4.925 19.075C4.025 18.175 3.313 17.117 2.788 15.9C2.263 14.683 2 13.383 2 12C2 10.617 2.263 9.317 2.788 8.1C3.313 6.883 4.025 5.825 4.925 4.925C5.825 4.025 6.883 3.313 8.1 2.788C9.317 2.263 10.617 2 12 2C13.383 2 14.683 2.263 15.9 2.788C17.117 3.313 18.175 4.025 19.075 4.925C19.975 5.825 20.688 6.883 21.212 8.1C21.738 9.317 22 10.617 22 12C22 13.383 21.738 14.683 21.212 15.9C20.688 17.117 19.975 18.175 19.075 19.075C18.175 19.975 17.117 20.688 15.9 21.212C14.683 21.738 13.383 22 12 22Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

CheckCircleIcon.displayName = 'CheckCircleIcon';
