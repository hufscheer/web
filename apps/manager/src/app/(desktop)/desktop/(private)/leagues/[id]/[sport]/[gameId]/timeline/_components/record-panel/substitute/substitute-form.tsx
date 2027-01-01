'use client';

import type { ReactNode } from 'react';

import { useMutation } from '@tanstack/react-query';

import { timelineMutations } from '~/api';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from '../types';

import { PlayerField } from '../fields';
import { GONE_MESSAGE, usePlayerSelect } from '../usePlayerSelect';

interface Props extends RecordFormProps {
  type: 'SOCCER_REPLACEMENT' | 'BASKETBALL_REPLACEMENT';
  isFoulOut: boolean;
  /** 종목 전용 입력 */
  children?: ReactNode;
}

/** 두 종목이 함께 쓰는 교체 입력 */
export const SubstituteForm = ({ active, context, type, isFoulOut, children }: Props) => {
  const { playing, bench, teamKey } = context;
  const { mutateAsync: createReplacement } = useMutation(timelineMutations.createReplacement());
  const outgoing = usePlayerSelect(playing, teamKey);
  const incoming = usePlayerSelect(bench, teamKey);

  const clear = () => {
    outgoing.clear();
    incoming.clear();
  };

  const handleSubmit = () => {
    const { base, team, minute, save, addRecord, substitute, onError } = context;
    if (outgoing.isGone || incoming.isGone) {
      clear();
      return onError(GONE_MESSAGE);
    }
    const outPlayer = outgoing.player;
    const inPlayer = incoming.player;
    if (!outPlayer || !inPlayer) return onError('교체할 선수를 선택해 주세요');
    // 나간 선수와 들어간 선수는 목록이 서로 바뀐다. 다음 교체는 새로 고른다
    clear();

    save(
      () =>
        createReplacement({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          originLineupPlayerId: outPlayer.lineupPlayerId,
          replacementLineupPlayerId: inPlayer.lineupPlayerId,
          isFoulOut,
        }),
      () => {
        substitute(outPlayer.lineupPlayerId, inPlayer.lineupPlayerId);
        addRecord({
          type,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          ...recordCopy({
            type,
            sportType: base.sportType,
            player: outPlayer.playerName,
            incoming: inPlayer.playerName,
            foulOut: isFoulOut,
          }),
        });
      },
      '교체를 기록했어요',
    );
  };

  if (!active) return null;

  return (
    <>
      <PlayerField
        id="out"
        text="교체 아웃 선수"
        players={playing}
        value={outgoing.player}
        onChange={outgoing.select}
      />
      <PlayerField
        id="in"
        text="교체 투입 선수"
        players={bench}
        value={incoming.player}
        onChange={incoming.select}
      />

      {children}

      {bench.length === 0 && (
        <p className="text-t7 text-[var(--color-neutral-400)]">후보가 없어요.</p>
      )}

      {context.minuteField}

      <Button size="md" disabled={context.saving || bench.length === 0} onClick={handleSubmit}>
        교체 기록
      </Button>
    </>
  );
};
