'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { timelineMutations } from '~/api';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from '../types';

import { ChoiceField } from '../fields';
import { ScoreForm } from './score-form';
import { useScorePlayers } from './useScorePlayers';

const FREE_THROW = 1;

const POINT_CHOICES = [
  { value: FREE_THROW, text: '1점' },
  { value: 2, text: '2점' },
  { value: 3, text: '3점' },
];

export const BasketballScoreForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createScore } = useMutation(timelineMutations.createScore());
  const [score, setScore] = useState(2);
  const players = useScorePlayers(context);

  // 자유투에는 어시스트가 없다
  const withAssist = score !== FREE_THROW;

  const handleScoreChange = (nextScore: number) => {
    setScore(nextScore);
    if (nextScore === FREE_THROW) players.assist.clear();
  };

  const handleSubmit = () => {
    const confirmed = players.confirm({ withAssist });
    if (!confirmed) return;

    const { scorer, assist } = confirmed;
    const { base, team, minute, save, addRecord } = context;

    save(
      () =>
        createScore({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          scoreLineupPlayerId: scorer.lineupPlayerId,
          assistLineupPlayerId: assist?.lineupPlayerId ?? null,
          score,
        }),
      () =>
        addRecord({
          type: 'SCORE',
          playerName: scorer.playerName,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          ...recordCopy({
            type: 'SCORE',
            sportType: base.sportType,
            player: scorer.playerName,
            assist: assist?.playerName,
            score,
          }),
          scoreValue: score,
        }),
      '득점을 기록했어요',
    );
  };

  if (!active) return null;

  return (
    <ScoreForm
      context={context}
      players={players}
      scorerText="득점 선수"
      submitText="득점 기록"
      withAssist={withAssist}
      onSubmit={handleSubmit}
    >
      <ChoiceField
        id="pts"
        text="득점"
        choices={POINT_CHOICES}
        value={score}
        onChange={handleScoreChange}
      />
    </ScoreForm>
  );
};
