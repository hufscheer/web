import { useId } from 'react';

import type { IconProps } from '~/types';

import Icon from '~/icon';

export const SendFillIcon = (props: IconProps) => {
  const id = useId();
  return (
    <Icon {...props}>
      <svg
        width="24"
        height="24"
        viewBox="-1.772 0.482422 24 24"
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
          width="25"
          height="25"
        >
          <rect x="0.127563" y="0.482422" width="24" height="24" fill="currentColor" />
        </mask>
        <g mask={`url(#${id})`}>
          <path
            d="M4.528 19.908C4.194 20.041 3.878 20.012 3.578 19.82C3.278 19.628 3.128 19.349 3.128 18.983L3.128 15.263C3.128 14.805 3.44 14.405 3.885 14.293L11.128 12.483L3.885 10.672C3.44 10.561 3.128 10.161 3.128 9.702L3.128 5.983C3.128 5.616 3.278 5.337 3.578 5.145C3.878 4.953 4.194 4.924 4.528 5.058L19.928 11.558C20.344 11.741 20.553 12.049 20.553 12.483C20.553 12.916 20.344 13.224 19.928 13.408L4.528 19.908Z"
            fill="currentColor"
          />
        </g>
      </svg>
    </Icon>
  );
};

SendFillIcon.displayName = 'SendFillIcon';
