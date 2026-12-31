import type { IconProps } from '~/types';

import Icon from '~/icon';

export const MenuIcon = (props: IconProps) => (
  <Icon {...props}>
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none">
      <path
        d="M3.998 6L20.002 6C20.553 6 21 6.447 21 6.998L21 7.002C21 7.553 20.553 8 20.002 8L3.998 8C3.447 8 3 7.553 3 7.002L3 6.998C3 6.447 3.447 6 3.998 6ZM3.998 11L20.002 11C20.553 11 21 11.447 21 11.998L21 12.002C21 12.553 20.553 13 20.002 13L3.998 13C3.447 13 3 12.553 3 12.002L3 11.998C3 11.447 3.447 11 3.998 11ZM3.998 16L20.002 16C20.553 16 21 16.447 21 16.998L21 17.002C21 17.553 20.553 18 20.002 18L3.998 18C3.447 18 3 17.553 3 17.002L3 16.998C3 16.447 3.447 16 3.998 16Z"
        fill="currentColor"
      />
    </svg>
  </Icon>
);

MenuIcon.displayName = 'MenuIcon';
