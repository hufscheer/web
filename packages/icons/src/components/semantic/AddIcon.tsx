import type { IconProps } from '~/types';

import Icon from '~/icon';

export const AddIcon = (props: IconProps) => {
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M11 13L5.998 13C5.447 13 5 12.553 5 12.002L5 11.998C5 11.447 5.447 11 5.998 11L11 11L11 5.998C11 5.447 11.447 5 11.998 5L12.002 5C12.553 5 13 5.447 13 5.998L13 11L18.002 11C18.553 11 19 11.447 19 11.998L19 12.002C19 12.553 18.553 13 18.002 13L13 13L13 18.002C13 18.553 12.553 19 12.002 19L11.998 19C11.447 19 11 18.553 11 18.002L11 13Z"
          fill="currentColor"
        />
      </svg>
    </Icon>
  );
};

AddIcon.displayName = 'AddIcon';
