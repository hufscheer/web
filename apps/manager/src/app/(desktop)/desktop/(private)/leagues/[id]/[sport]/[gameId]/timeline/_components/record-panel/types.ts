import type { ReactNode } from 'react';

import type { ProgressAvailableAction } from '~/api';
import type { Game, Lineup, LineupPlayer, TimelineRecord } from '~/app/(desktop)/_types';

export type NewRecord = Omit<TimelineRecord, 'recordId' | 'recordedQuarter'>;

/** 탭마다 있는 입력 폼이 함께 쓰는 값과 동작 */
export type RecordContext = {
  game: Game;
  team: Lineup;
  opponent: Lineup;
  /** 팀을 바꿀 때마다 달라진다. 팀마다 선수가 달라 고른 선수를 비우는 기준으로 쓴다 */
  teamKey: number;
  playing: LineupPlayer[];
  bench: LineupPlayer[];
  /** 저장 요청에 공통으로 넣는 값 */
  base: {
    gameId: number;
    sportType: Game['sportType'];
    recordedQuarter: string;
    recordedAt: number;
  };
  minute: number;
  /** 득점·교체·경고가 같은 시각 값을 쓴다. 입력칸이 득점 탭에만 있으면 다른 기록은 그 값을 말없이 가져간다 */
  minuteField: ReactNode;
  /** 아직 받지 못했으면 undefined 다. 빈 배열은 기록할 진행이 없다는 뜻이다 */
  progressActions: ProgressAvailableAction[] | undefined;
  hasProgressError: boolean;
  saving: boolean;
  save: (run: () => Promise<unknown>, optimistic: () => void, done: string) => void;
  addRecord: (
    record: Omit<NewRecord, 'deletable' | 'undeletableReason' | 'undeletableReasonCode'>,
  ) => void;
  substitute: (outId: number, inId: number) => void;
  onError: (message: string) => void;
};

/** 탭을 바꿔도 입력이 남도록 폼은 모두 마운트해 두고, `active`가 아니면 아무것도 그리지 않는다 */
export type RecordFormProps = {
  active: boolean;
  context: RecordContext;
};
