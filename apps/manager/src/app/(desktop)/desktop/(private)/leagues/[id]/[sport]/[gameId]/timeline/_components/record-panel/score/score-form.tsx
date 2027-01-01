import type { ReactNode } from 'react';

import { Button } from '~/app/(desktop)/_components/ui/button';

import type { RecordContext } from '../types';
import type { useScorePlayers } from './useScorePlayers';

import { PlayerField } from '../fields';

interface Props {
  context: RecordContext;
  players: ReturnType<typeof useScorePlayers>;
  /** 종목 전용 입력 */
  children: ReactNode;
  scorerText: string;
  submitText: string;
  withAssist: boolean;
  onSubmit: () => void;
}

/** 두 종목이 함께 쓰는 득점 입력의 틀 */
export const ScoreForm = ({
  context,
  players,
  children,
  scorerText,
  submitText,
  withAssist,
  onSubmit,
}: Props) => (
  <>
    {children}

    <PlayerField
      id="scorer"
      text={scorerText}
      players={players.playing}
      value={players.scorer.player}
      onChange={players.selectScorer}
    />

    {withAssist && (
      <PlayerField
        id="assist"
        text="어시스트"
        players={players.assistCandidates}
        value={players.assist.player}
        onChange={players.assist.select}
        emptyText="없음"
      />
    )}

    {context.minuteField}

    <Button size="md" disabled={context.saving} onClick={onSubmit}>
      {submitText}
    </Button>
  </>
);
