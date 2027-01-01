'use client';

import { SmsIcon } from '@hcc/icons';
import { Button } from '@hcc/ui';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { EmptyState } from '~/components/ui';
import { SPORTS } from '~/constants/sports';
import { useSport } from '~/hooks/useSport';
import { getNextSport, replaceSportInPathname } from '~/utils/sport';

export const EmptyLeague = () => {
  const sport = useSport();
  const nextSport = getNextSport(sport);
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleClick = () => {
    const nextPath = replaceSportInPathname(pathname, nextSport);
    const qs = searchParams.toString();
    router.replace(qs ? `${nextPath}?${qs}` : nextPath, { scroll: false });
  };

  return (
    <EmptyState
      icon={<SmsIcon color="var(--color-greyscale-300)" size={30} />}
      title="아직 등록된 리그가 없어요"
      description="곧 재밌는 리그 중계로 찾아올게요!"
      action={
        <Button color="primary" size="md" onClick={handleClick} className="gap-1">
          <span>{SPORTS[nextSport].emoji}</span>
          다른 경기 보러 가기
        </Button>
      }
    />
  );
};
