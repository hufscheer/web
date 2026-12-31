import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const FilterHdrIcon = (props: IconProps) => {
  const id = useId();
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="0 1.2 24 24"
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
            d="M2.2 16.4L6.2 11.067C6.6 10.533 7.4 10.533 7.8 11.067L11.5 16L19 16L14 9.35L12.124 11.827C11.811 12.24 11.189 12.24 10.876 11.827L10.705 11.601C10.436 11.245 10.435 10.754 10.702 10.397L13.2 7.067C13.6 6.533 14.4 6.533 14.8 7.067L21.8 16.4C22.294 17.059 21.824 18 21 18L3 18C2.176 18 1.706 17.059 2.2 16.4ZM5.3 15.6C5.1 15.87 5.2 16 5.5 16L8.5 16C8.8 16 8.9 15.87 8.7 15.6L7.3 13.73C7.1 13.46 6.9 13.46 6.7 13.73Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

FilterHdrIcon.displayName = 'FilterHdrIcon';
