'use client';

import { useMutation } from '@tanstack/react-query';

import type { LineupPlayer } from '~/app/(desktop)/_types';

import { timelineMutations } from '~/api';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from './types';

import { PlayerField } from './fields';
import { GONE_MESSAGE, usePlayerSelect } from './usePlayerSelect';

const foulCountText = ({ foulCount = 0 }: LineupPlayer) => ` · ${foulCount}반칙`;

export const FoulForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createFoul } = useMutation(timelineMutations.createFoul());
  const target = usePlayerSelect(context.playing, context.teamKey);

  const handleSubmit = () => {
    const { base, team, minute, save, addRecord, onError } = context;
    if (target.isGone) {
      target.clear();
      return onError(GONE_MESSAGE);
    }
    const { player } = target;
    if (!player) return onError('선수를 선택해 주세요');

    save(
      () =>
        createFoul({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          offenderLineupPlayerId: player.lineupPlayerId,
        }),
      () =>
        addRecord({
          type: 'FOUL',
          playerName: player.playerName,
          lineupPlayerId: player.lineupPlayerId,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          ...recordCopy({ type: 'FOUL', sportType: base.sportType, player: player.playerName }),
        }),
      '파울을 기록했어요',
    );
  };

  if (!active) return null;

  return (
    <>
      <PlayerField
        id="target"
        text="선수"
        players={context.playing}
        value={target.player}
        onChange={target.select}
        suffixOf={foulCountText}
      />

      {context.minuteField}

      <Button size="md" color="danger" disabled={context.saving} onClick={handleSubmit}>
        파울 기록
      </Button>
    </>
  );
};
