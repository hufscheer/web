'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { timelineMutations } from '~/api';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from './types';

import { ChoiceField, PlayerField } from './fields';
import { GONE_MESSAGE, usePlayerSelect } from './usePlayerSelect';

const RESULT_CHOICES = [
  {
    value: true,
    text: '성공',
    activeClassName: 'border-[var(--color-rec-score)] bg-[var(--color-rec-score)] text-white',
  },
  {
    value: false,
    text: '실패',
    activeClassName: 'border-[var(--color-neutral-500)] bg-[var(--color-neutral-500)] text-white',
  },
];

/** 실패한 시도도 남겨야 몇 번째 키커까지 찼는지 알 수 있다. 서버는 성공만 pkScore 에 더한다 */
export const PkForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createPk } = useMutation(timelineMutations.createPK());
  const [isSuccess, setIsSuccess] = useState(true);
  const kicker = usePlayerSelect(context.playing, context.teamKey);

  const handleSubmit = () => {
    const { base, team, save, addRecord, onError } = context;
    if (kicker.isGone) {
      kicker.clear();
      return onError(GONE_MESSAGE);
    }
    const { player } = kicker;
    if (!player) return onError('출전 중인 선수가 없어요');

    save(
      () =>
        createPk({
          ...base,
          gameTeamId: team.gameTeamId,
          scorerId: player.lineupPlayerId,
          isSuccess,
        }),
      () =>
        addRecord({
          type: 'PK',
          recordedAt: 0,
          gameTeamId: team.gameTeamId,
          pkSuccess: isSuccess,
          ...recordCopy({
            type: 'PK',
            sportType: base.sportType,
            player: player.playerName,
            pkSuccess: isSuccess,
          }),
        }),
      isSuccess ? '승부차기 성공을 기록했어요' : '승부차기 실패를 기록했어요',
    );
  };

  if (!active) return null;

  return (
    <>
      <PlayerField
        id="kicker"
        text="키커"
        players={context.playing}
        value={kicker.player}
        onChange={kicker.select}
      />
      <ChoiceField
        id="pk-result"
        text="결과"
        choices={RESULT_CHOICES}
        value={isSuccess}
        onChange={setIsSuccess}
      />

      <Button size="md" disabled={context.saving} onClick={handleSubmit}>
        승부차기 기록
      </Button>
    </>
  );
};
