import type { PropsWithChildren } from 'react';

export const Layout = ({ children }: PropsWithChildren) => {
  return (
    <div className="column-center-x mx-auto min-h-full w-full max-w-[var(--app-max-width)] bg-white">
      <main className="flex w-full flex-1 shrink-0 flex-col bg-white">{children}</main>
    </div>
  );
};
