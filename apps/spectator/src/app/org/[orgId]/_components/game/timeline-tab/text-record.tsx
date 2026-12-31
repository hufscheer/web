import type { ComponentProps } from 'react';

import { tokens, Typography } from '@hcc/ui';
import { twMerge } from 'tailwind-merge';

type Props = ComponentProps<'div'> & {
  showDividerLine?: boolean;
};

export const TextRecord = ({ showDividerLine = false, className, children, ...props }: Props) => {
  return (
    <div
      className={twMerge(
        'flex items-center justify-between gap-2.5 px-4 py-2',
        className,
        !showDividerLine && 'justify-center',
      )}
      {...props}
    >
      {showDividerLine && <div className="h-px w-full flex-1 bg-neutral-50" aria-hidden />}
      <Typography
        className="text-center"
        color={tokens.color.neutral[500]}
        fontSize={12}
        weight="medium"
      >
        {children}
      </Typography>
      {showDividerLine && <div className="h-px w-full flex-1 bg-neutral-50" aria-hidden />}
    </div>
  );
};
