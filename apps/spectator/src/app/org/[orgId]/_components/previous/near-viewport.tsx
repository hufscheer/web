'use client';

import { type PropsWithChildren, type ReactNode, useEffect, useRef, useState } from 'react';

interface NearViewportProps extends PropsWithChildren {
  fallback: ReactNode;
}

/**
 * 화면에서 800px 안으로 들어올 때까지 fallback 을 보여 준다. 한 번 그린 children 은 계속 둔다.
 * 여유가 작으면 응답이 오기 전에 화면에 들어와 높이가 눈앞에서 바뀐다.
 */
export const NearViewport = ({ fallback, children }: NearViewportProps) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isNear, setIsNear] = useState(false);

  useEffect(() => {
    if (!ref.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setIsNear(true);
        observer.disconnect();
      },
      { rootMargin: '800px 0px' },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return isNear ? children : <div ref={ref}>{fallback}</div>;
};
