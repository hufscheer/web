'use client';

import type { RecordContext } from '../types';

import { GONE_MESSAGE, usePlayerSelect } from '../usePlayerSelect';

/** 득점 선수와 어시스트. 어시스트는 득점 선수와 다른 사람이어야 한다 */
export const useScorePlayers = ({ playing, teamKey, onError }: RecordContext) => {
  const scorer = usePlayerSelect(playing, teamKey);
  const assistCandidates = playing.filter((player) => player !== scorer.player);
  const assist = usePlayerSelect(assistCandidates, teamKey, { optional: true });

  const selectScorer = (id: string) => {
    scorer.select(id);
    if (String(assist.player?.lineupPlayerId) === id) assist.clear();
  };

  /** 저장할 선수를 돌려준다. 저장할 수 없으면 이유를 알리고 null 을 돌려준다 */
  const confirm = ({ withAssist }: { withAssist: boolean }) => {
    if (scorer.isGone || (withAssist && assist.isGone)) {
      scorer.clear();
      assist.clear();
      onError(GONE_MESSAGE);
      return null;
    }
    if (!scorer.player) {
      onError('출전 중인 선수가 없어요');
      return null;
    }
    return { scorer: scorer.player, assist: withAssist ? assist.player : undefined };
  };

  return { playing, scorer, assist, assistCandidates, selectScorer, confirm };
};
