'use client';

import Link from 'next/link';
import { twMerge } from 'tailwind-merge';

import { SportIcon } from '~/components/ui/sport-icon';
import { routes } from '~/constants/routes';
import { SPORT_TYPES, SPORTS } from '~/constants/sports';
import { useSport } from '~/hooks/useSport';

export const SportTabs = () => {
  const activeSport = useSport();

  return (
    <div className="flex justify-center px-5 pt-3">
      <div className="relative flex w-full rounded-lg bg-gray-200 p-1">
        {SPORT_TYPES.map((sport) => (
          <Link
            key={sport}
            href={`/${routes.teams_sport(sport)}`}
            replace
            className={twMerge(
              'flex-1 center-y justify-center gap-1.5 rounded-md py-1 text-center font-medium text-sm transition-colors duration-150 ease-in-out',
              activeSport === sport
                ? 'bg-white text-black shadow-md'
                : 'bg-transparent text-gray-500',
            )}
          >
            <SportIcon sport={sport} />
            {SPORTS[sport].label}
          </Link>
        ))}
      </div>
    </div>
  );
};
