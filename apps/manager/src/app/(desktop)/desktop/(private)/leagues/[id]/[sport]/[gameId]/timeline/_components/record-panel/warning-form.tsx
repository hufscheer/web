'use client';

import { useMutation } from '@tanstack/react-query';
import { useState } from 'react';

import { timelineMutations } from '~/api';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordFormProps } from './types';

import { ChoiceField, PlayerField } from './fields';
import { GONE_MESSAGE, usePlayerSelect } from './usePlayerSelect';

const CARDS = {
  YELLOW: { text: '경고', done: '경고를 기록했어요' },
  RED: { text: '퇴장', done: '퇴장을 기록했어요' },
} as const;

type Card = keyof typeof CARDS;

const ACTIVE_CLASS = 'border-[var(--color-danger-600)] bg-[var(--color-danger-600)] text-white';

const CARD_CHOICES: { value: Card; text: string; activeClassName: string }[] = [
  { value: 'YELLOW', text: CARDS.YELLOW.text, activeClassName: ACTIVE_CLASS },
  { value: 'RED', text: CARDS.RED.text, activeClassName: ACTIVE_CLASS },
];

export const WarningForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createWarning } = useMutation(timelineMutations.createWarning());
  const [cardType, setCardType] = useState<Card>('YELLOW');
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
        createWarning({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          warnedLineupPlayerId: player.lineupPlayerId,
          cardType,
        }),
      () =>
        addRecord({
          type: 'WARNING_CARD',
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          cardType,
          ...recordCopy({
            type: 'WARNING_CARD',
            sportType: base.sportType,
            player: player.playerName,
            cardType,
          }),
        }),
      CARDS[cardType].done,
    );
  };

  if (!active) return null;

  return (
    <>
      <ChoiceField
        id="card"
        text="카드"
        choices={CARD_CHOICES}
        value={cardType}
        onChange={setCardType}
      />
      <PlayerField
        id="target"
        text="선수"
        players={context.playing}
        value={target.player}
        onChange={target.select}
      />

      {context.minuteField}

      <Button size="md" color="danger" disabled={context.saving} onClick={handleSubmit}>
        {CARDS[cardType].text} 기록
      </Button>
    </>
  );
};
