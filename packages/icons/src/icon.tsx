import { cloneElement, type ReactElement, type SVGAttributes } from 'react';

import type { IconProps } from './types';

const DEFAULT_ICON_SIZE = 16;

type IconBaseProps = Omit<IconProps, 'children'> & {
  children: ReactElement<SVGAttributes<SVGElement>>;
};

const Icon = ({ children, width, height, size = DEFAULT_ICON_SIZE, ...props }: IconBaseProps) => {
  const isLabelled = Boolean(props['aria-label'] || props['aria-labelledby']);

  return cloneElement(children, {
    width: width ?? size,
    height: height ?? size,
    ...(isLabelled ? { role: 'img' } : { 'aria-hidden': true }),
    ...props,
  });
};

export default Icon;
