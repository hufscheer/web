import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const DeleteForeverOutlineIcon = (props: IconProps) => {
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
            d="M10.099 15.801L12 13.9L13.901 15.801C14.287 16.187 14.913 16.187 15.299 15.801L15.301 15.799C15.687 15.413 15.687 14.787 15.301 14.401L13.4 12.5L15.301 10.599C15.687 10.213 15.687 9.587 15.301 9.201L15.299 9.199C14.913 8.813 14.287 8.813 13.901 9.199L12 11.1L10.099 9.199C9.713 8.813 9.087 8.813 8.701 9.199L8.699 9.201C8.313 9.587 8.313 10.213 8.699 10.599L10.6 12.5L8.699 14.401C8.313 14.787 8.313 15.413 8.699 15.799L8.701 15.801C9.087 16.187 9.713 16.187 10.099 15.801ZM7 21C6.45 21 5.979 20.804 5.588 20.413C5.196 20.021 5 19.55 5 19L5 6L4.9 6C4.403 6 4 5.597 4 5.1L4 4.998C4 4.447 4.447 4 4.998 4L9 4L9 3.9C9 3.403 9.403 3 9.9 3L14.1 3C14.597 3 15 3.403 15 3.9L15 4L19.002 4C19.553 4 20 4.447 20 4.998L20 5.1C20 5.597 19.597 6 19.1 6L19 6L19 19C19 19.55 18.804 20.021 18.413 20.413C18.021 20.804 17.55 21 17 21L7 21ZM16 6L8 6C7.448 6 7 6.448 7 7L7 18C7 18.552 7.448 19 8 19L16 19C16.552 19 17 18.552 17 18L17 7C17 6.448 16.552 6 16 6Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

DeleteForeverOutlineIcon.displayName = 'DeleteForeverOutlineIcon';
