'use client';

import { toast } from '@hcc/ui';
import { useMutation, useSuspenseQueries } from '@tanstack/react-query';
import { useState } from 'react';

import type { FoulType } from '~/api';

import { QUARTER_TYPE, gameQueries, leagueQueries, timelineMutations } from '~/api';
import {
  type SelectOption,
  usePlayerSelection,
} from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/use-player-selection';

const QUARTER_LABELS: Partial<Record<keyof typeof QUARTER_TYPE, string>> = {
  FIRST_QUARTER: '1쿼터',
  SECOND_QUARTER: '2쿼터',
  THIRD_QUARTER: '3쿼터',
  FOURTH_QUARTER: '4쿼터',
  OVERTIME: '연장전',
};

export const QUARTER_OPTIONS: SelectOption[] = (
  Object.keys(QUARTER_LABELS) as Array<keyof typeof QUARTER_LABELS>
).map((key) => ({ label: QUARTER_LABELS[key] ?? '', value: QUARTER_TYPE[key] }));

type Params = {
  leagueId: number;
  gameId: number;
  onSubmitted: () => void;
};

export function useBasketballFoulForm({ leagueId, gameId, onSubmitted }: Params) {
  const [{ data: league }, { data: lineup }] = useSuspenseQueries({
    queries: [leagueQueries.detail({ leagueId }), gameQueries.lineupPlaying({ gameId })],
  });
  const { mutate: createFoul, isPending } = useMutation(timelineMutations.createFoul());

  const { teamId, playerId, playerOptions, isDisabled, onChangeTeam, onChangePlayer } =
    usePlayerSelection(lineup);
  const [quarter, setQuarter] = useState<string | null>(null);

  const submit = () => {
    if (!quarter || teamId === null || !playerId) {
      toast('모든 항목을 입력해주세요');
      return;
    }

    const request: FoulType = {
      gameId,
      recordedQuarter: quarter,
      recordedAt: 0,
      gameTeamId: teamId,
      offenderLineupPlayerId: Number(playerId),
      sportType: league.sportType,
    };

    createFoul(request, {
      onSuccess: () => {
        toast.success('파울이 등록되었어요');
        onSubmitted();
      },
      onError: () => {
        toast.error('파울 등록에 실패했어요 다시 시도해주세요');
      },
    });
  };

  return {
    lineup,
    quarter,
    teamId,
    playerId,
    playerOptions,
    isPending,
    isPlayerFieldDisabled: isDisabled,
    onChangeQuarter: setQuarter,
    onChangeTeam,
    onChangePlayer,
    onSubmit: submit,
  };
}
