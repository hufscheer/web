'use client';

import { useMemo, useState, useTransition } from 'react';

import type { ProgressAvailableAction } from '~/api';
import type { Game, Lineup } from '~/app/(desktop)/_types';

import { parseHTTPError } from '~/utils/http-error';

import type { NewRecord, RecordContext } from './types';

import { ChoiceField, controlClass, Field } from './fields';
import { RECORD_TABS_BY_SPORT, type RecordTabKey } from './record-tabs';
import { TabRow } from './tab-row';

type TeamIndex = 0 | 1;

type Props = {
  game: Game;
  lineups: [Lineup, Lineup];
  quarterLabel: string;
  onAddRecord: (record: NewRecord) => void;
  onSubstitute: (teamIndex: TeamIndex, outId: number, inId: number) => void;
  /** 지금 기록할 수 있는 진행 동작. 쿼터 목록을 화면에 박아 두면 상태 머신을 건너뛴 전환이 눌려 400 이 난다 */
  progressActions: ProgressAvailableAction[] | undefined;
  hasProgressError: boolean;
  onToast: (message: string) => void;
  onError: (message: string) => void;
  onSaved: (saved: boolean) => void;
};

export const RecordPanel = ({
  game,
  lineups,
  quarterLabel,
  onAddRecord,
  onSubstitute,
  progressActions,
  hasProgressError,
  onToast,
  onError,
  onSaved,
}: Props) => {
  // 서버가 막지 않는다. 시작 전에 득점이 들어가면 관객 화면은 "예정"인 채로 점수만 붙는다
  const notStarted = game.gameQuarter.key === 'PRE_GAME';
  const [activeKey, setActiveKey] = useState<RecordTabKey>(notStarted ? 'progress' : 'score');
  const [teamIndex, setTeamIndex] = useState<TeamIndex>(0);
  const [teamKey, setTeamKey] = useState(0);
  const [minuteInput, setMinuteInput] = useState('0');
  const [saving, startSaving] = useTransition();

  const { primary, secondary } = RECORD_TABS_BY_SPORT[game.sportType];
  const isLocked = (key: RecordTabKey) => notStarted && key !== 'progress';

  const team = lineups[teamIndex];
  const [playing, bench] = useMemo(() => {
    const players = [...team.starterPlayers, ...team.candidatePlayers];
    return [players.filter((p) => p.isPlaying), players.filter((p) => !p.isPlaying)];
  }, [team]);

  /**
   * 누르자마자 화면에 먼저 반영한다. 점수판이 그대로면 매니저가 다시 눌러 기록이 겹친다.
   * 저장이 끝나면 성공이든 실패든 onSaved 로 덧씌운 값을 걷고 서버 값을 그린다.
   */
  const save: RecordContext['save'] = (run, optimistic, done) => {
    optimistic();
    startSaving(async () => {
      try {
        await run();
        onToast(done);
        onSaved(true);
      } catch (error) {
        onError(parseHTTPError(error, '기록을 저장하지 못했어요.'));
        onSaved(false);
      }
    });
  };

  const handleTeamChange = (gameTeamId: number) => {
    const nextIndex = lineups[0].gameTeamId === gameTeamId ? 0 : 1;
    if (nextIndex === teamIndex) return;
    setTeamIndex(nextIndex);
    setTeamKey((key) => key + 1);
  };

  const context: RecordContext = {
    game,
    team,
    opponent: lineups[teamIndex === 0 ? 1 : 0],
    teamKey,
    playing,
    bench,
    base: {
      gameId: game.gameId,
      sportType: game.sportType,
      recordedQuarter: quarterLabel,
      recordedAt: 0,
    },
    minute: Number(minuteInput) || 0,
    minuteField: (
      <Field htmlFor="min" text="기록 시간(분)">
        <input
          id="min"
          type="number"
          min={0}
          className={controlClass}
          value={minuteInput}
          onChange={(e) => setMinuteInput(e.target.value)}
        />
      </Field>
    ),
    progressActions,
    hasProgressError,
    saving,
    save,
    addRecord: (record) =>
      onAddRecord({
        ...record,
        deletable: true,
        undeletableReason: null,
        undeletableReasonCode: null,
      }),
    substitute: (outId, inId) => onSubstitute(teamIndex, outId, inId),
    onError,
  };

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-greyscale-50)] bg-[var(--color-canvas)]">
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--color-greyscale-50)] px-4">
        <h2 className="text-t6 font-semibold text-[var(--color-neutral-900)]">기록 입력</h2>
        <span className="text-t7 text-[var(--color-neutral-400)]">{quarterLabel}</span>
      </header>

      <div className="flex flex-col gap-4 overflow-y-auto p-5">
        {/* 창이 낮으면 스크롤 영역이 overflow-hidden 탭 줄의 높이부터 줄여 탭이 사라진다 */}
        <div className="flex shrink-0 flex-col gap-1.5">
          <TabRow
            tabs={primary}
            size="lg"
            activeKey={activeKey}
            isLocked={isLocked}
            onSelect={setActiveKey}
          />
          <TabRow
            tabs={secondary}
            size="sm"
            activeKey={activeKey}
            isLocked={isLocked}
            onSelect={setActiveKey}
          />
        </div>

        {notStarted && (
          <p className="text-t7 leading-snug text-[var(--color-neutral-400)]">
            경기를 시작해야 기록할 수 있어요.
          </p>
        )}

        {activeKey !== 'progress' && (
          <ChoiceField
            id="team"
            text="팀"
            choices={lineups.map(({ gameTeamId, teamName }) => ({
              value: gameTeamId,
              text: teamName,
            }))}
            value={team.gameTeamId}
            onChange={handleTeamChange}
          />
        )}

        {[...primary, ...secondary].map(({ key, Form }) => (
          <Form key={key} active={key === activeKey} context={context} />
        ))}
      </div>
    </section>
  );
};
