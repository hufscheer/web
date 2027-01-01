'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { timelineMutations } from '~/api';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from '../types';

import { CheckField } from '../fields';
import { ScoreForm } from './score-form';
import { useScorePlayers } from './useScorePlayers';

export const SoccerScoreForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createScore } = useMutation(timelineMutations.createScore());
  const [isOwnGoal, setIsOwnGoal] = useState(false);
  const players = useScorePlayers(context);

  // 자책골은 도움이 없다
  const withAssist = !isOwnGoal;
  const name = isOwnGoal ? '자책골' : '득점';

  const handleOwnGoalChange = (checked: boolean) => {
    setIsOwnGoal(checked);
    if (checked) players.assist.clear();
  };

  const handleSubmit = () => {
    const confirmed = players.confirm({ withAssist });
    if (!confirmed) return;

    const { scorer, assist } = confirmed;
    const { base, team, opponent, minute, save, addRecord } = context;
    const type = isOwnGoal ? 'OWN_GOAL' : 'SCORE';

    save(
      () =>
        createScore({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          scoreLineupPlayerId: scorer.lineupPlayerId,
          assistLineupPlayerId: assist?.lineupPlayerId ?? null,
          isOwnGoal,
        }),
      () =>
        addRecord({
          type,
          playerName: scorer.playerName,
          recordedAt: minute,
          // 서버는 자책골을 상대 팀 득점으로 내려 준다. 임시 기록도 같은 팀에 올린다
          gameTeamId: isOwnGoal ? opponent.gameTeamId : team.gameTeamId,
          ...recordCopy({
            type,
            sportType: base.sportType,
            player: scorer.playerName,
            assist: assist?.playerName,
          }),
          scoreValue: 1,
        }),
      `${name}을 기록했어요`,
    );
  };

  if (!active) return null;

  return (
    <ScoreForm
      context={context}
      players={players}
      scorerText={`${name} 선수`}
      submitText={`${name} 기록`}
      withAssist={withAssist}
      onSubmit={handleSubmit}
    >
      <CheckField text="자책골" checked={isOwnGoal} onChange={handleOwnGoalChange} />
    </ScoreForm>
  );
};
