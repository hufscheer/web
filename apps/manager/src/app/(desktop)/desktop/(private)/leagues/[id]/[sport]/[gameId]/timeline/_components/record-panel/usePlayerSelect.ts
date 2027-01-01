'use client';

import { useEffect, useState } from 'react';

import type { LineupPlayer } from '~/app/(desktop)/_types';

export const GONE_MESSAGE =
  '고른 선수가 지금 출전 명단에 없어요. 다른 기기에서 교체됐을 수 있어요. 다시 골라 주세요';

const idOf = (player: LineupPlayer) => String(player.lineupPlayerId);

type Options = {
  /** 고르지 않아도 되는 선수(어시스트)면 첫 선수를 기본값으로 쓰지 않는다 */
  optional?: boolean;
};

/** 선수 하나를 고르는 select 의 상태. `teamKey`가 바뀌면 고른 선수를 비운다 */
export const usePlayerSelect = (
  players: LineupPlayer[],
  teamKey: number,
  { optional = false }: Options = {},
) => {
  const [selected, setSelected] = useState({ teamKey, id: '' });
  const id = selected.teamKey === teamKey ? selected.id : '';
  const select = (nextId: string) => setSelected({ teamKey, id: nextId });

  // 고르지 않고 둔 기본값(첫 선수)도 고른 것으로 고정한다. 그래야 다른 기기의 교체로 첫 선수가 바뀌었을 때
  // isGone 이 잡는다. 고정하지 않으면 다음 첫 선수에게 말없이 기록이 들어간다
  useEffect(() => {
    if (optional || id !== '' || players.length === 0) return;
    setSelected({ teamKey, id: idOf(players[0]) });
  }, [optional, id, players, teamKey]);

  const found = players.find((player) => idOf(player) === id);

  return {
    /** 아직 고르지 않았으면 select 가 보여 주는 첫 선수로 본다 */
    player: optional ? found : (found ?? players.at(0)),
    /**
     * 고른 선수가 목록에서 사라졌는지 본다. 화면이 5초마다 서버 값을 다시 받아서, 다른 기기가 그 선수를
     * 교체하면 select 가 말없이 첫 선수로 바뀐다. 그대로 저장하면 다른 선수에게 기록이 들어가므로 막는다
     */
    isGone: id !== '' && !found,
    select,
    clear: () => select(''),
  };
};
