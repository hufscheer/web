'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';

import type { ProgressAvailableAction } from '~/api';
import type { Game, Lineup, LineupPlayer, TimelineRecord } from '~/app/(desktop)/_types';

import {
  useCreateTimelineFoul,
  useCreateTimelinePK,
  useCreateTimelineScore,
  useCreateTimelinesProgress,
  useCreateTimelinesReplace,
  useCreateTimelinesWarning,
} from '~/api';
import {
  AddCircleIcon,
  ErrorIcon,
  FoulIcon,
  SettingsIcon,
  SportsAndOutdoorsIcon,
  TradeIcon,
} from '~/app/(desktop)/_components/icons';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { ConfirmDialog } from '~/app/(desktop)/_components/ui/confirm-dialog';
import { recordCopy } from '~/app/(desktop)/_utils/convert';
import { cn } from '~/utils/cn';
import { parseHTTPError } from '~/utils/http-error';

type NewRecord = Omit<TimelineRecord, 'recordId' | 'recordedQuarter'>;

type Props = {
  game: Game;
  lineups: [Lineup, Lineup];
  quarterLabel: string;
  onAddRecord: (record: NewRecord) => void;
  onSubstitute: (teamIndex: 0 | 1, outId: number, inId: number) => void;
  /** 지금 기록할 수 있는 진행 동작. 쿼터 목록을 화면에 박아 두면 상태 머신을 건너뛴 전환이 눌려 400 이 난다 */
  progressActions: ProgressAvailableAction[];
  onToast: (message: string) => void;
  onError: (message: string) => void;
  onSaved: (saved: boolean) => void;
};

type Tab = 'score' | 'sub' | 'sanction' | 'pk' | 'progress';

const label = (player: LineupPlayer) => `${player.jerseyNumber} ${player.playerName}`;

/** "경고를" / "퇴장을" — 받침 유무로 목적격 조사를 고른다 */
const withObjectParticle = (word: string) => {
  const code = word.charCodeAt(word.length - 1);
  const hasFinalConsonant = code >= 0xac00 && code <= 0xd7a3 && (code - 0xac00) % 28 !== 0;
  return `${word}${hasFinalConsonant ? '을' : '를'}`;
};

const Field = ({
  children,
  htmlFor,
  text,
}: {
  children: React.ReactNode;
  htmlFor: string;
  text: string;
}) => (
  <div className="flex flex-col gap-2">
    <label htmlFor={htmlFor} className="text-t7 font-semibold text-[var(--color-neutral-600)]">
      {text}
    </label>
    {children}
  </div>
);

const selectClass =
  'h-9 w-full rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] px-2 text-t6 shadow-[0_1px_1px_rgba(23,24,28,0.03)] transition-colors hover:border-[var(--color-neutral-300)]';

export const RecordPanel = ({
  game,
  lineups,
  quarterLabel,
  onAddRecord,
  onSubstitute,
  progressActions,
  onToast,
  onError,
  onSaved,
}: Props) => {
  const [saving, startSaving] = useTransition();
  const byGame = { gameId: game.gameId };
  const { mutateAsync: createScore } = useCreateTimelineScore(byGame);
  const { mutateAsync: createReplacement } = useCreateTimelinesReplace(byGame);
  const { mutateAsync: createFoul } = useCreateTimelineFoul(byGame);
  const { mutateAsync: createWarning } = useCreateTimelinesWarning(byGame);
  const { mutateAsync: createPk } = useCreateTimelinePK(byGame);
  const { mutateAsync: createProgress } = useCreateTimelinesProgress(byGame);

  const base = {
    gameId: game.gameId,
    sportType: game.sportType,
    recordedQuarter: quarterLabel,
    recordedAt: 0,
  };

  /**
   * 누르자마자 화면에 먼저 반영한다. 점수판이 그대로면 매니저가 다시 눌러 기록이 겹친다.
   * 저장이 끝나면 성공이든 실패든 onSaved 로 덧씌운 값을 걷고 서버 값을 그린다.
   */
  const save = (run: () => Promise<unknown>, optimistic: () => void, done: string) => {
    optimistic();
    startSaving(async () => {
      try {
        await run();
        onToast(done);
        onSaved(true);
      } catch (error) {
        onError(await parseHTTPError(error, '기록을 저장하지 못했어요.'));
        onSaved(false);
      }
    });
  };
  const isBasketball = game.sportType === 'BASKETBALL';
  // 서버가 막지 않는다. 시작 전에 득점이 들어가면 관객 화면은 "예정"인 채로 점수만 붙는다
  const notStarted = game.gameQuarter.key === 'PRE_GAME';
  const [tab, setTab] = useState<Tab>(notStarted ? 'progress' : 'score');
  const [teamIndex, setTeamIndex] = useState<0 | 1>(0);
  const [minuteInput, setMinuteInput] = useState('0');
  const [scoreValue, setScoreValue] = useState(isBasketball ? 2 : 1);
  const [scorerId, setScorerId] = useState('');
  const [assistId, setAssistId] = useState('');
  const [isOwnGoal, setIsOwnGoal] = useState(false);
  const [outId, setOutId] = useState('');
  const [inId, setInId] = useState('');
  const [isFoulOut, setIsFoulOut] = useState(false);
  const [sanctionId, setSanctionId] = useState('');
  const [cardType, setCardType] = useState<'경고' | '퇴장'>('경고');
  const [kickerId, setKickerId] = useState('');
  const [pkSuccess, setPkSuccess] = useState(true);
  const [pendingEndAction, setPendingEndAction] = useState<ProgressAvailableAction | null>(null);
  const [ending, setEnding] = useState(false);

  const team = lineups[teamIndex];
  const playing = useMemo(
    () => [...team.starterPlayers, ...team.candidatePlayers].filter((p) => p.isPlaying),
    [team],
  );
  const bench = useMemo(
    () => [...team.starterPlayers, ...team.candidatePlayers].filter((p) => !p.isPlaying),
    [team],
  );

  /** 아직 고르지 않았으면 select 가 보여 주는 첫 선수로 본다 */
  const pick = (list: LineupPlayer[], id: string) =>
    list.find((p) => String(p.lineupPlayerId) === id) ?? list[0];

  /**
   * 고른 선수가 목록에서 사라졌는지 본다. 화면이 5초마다 서버 값을 다시 받아서, 다른 기기가 그 선수를
   * 교체하면 select 가 말없이 첫 선수로 바뀐다. 그대로 저장하면 다른 선수에게 기록이 들어가므로 막는다
   */
  const isGone = (list: LineupPlayer[], id: string) =>
    id !== '' && !list.some((p) => String(p.lineupPlayerId) === id);

  // 고르지 않고 둔 기본값(첫 선수)도 고른 것으로 고정한다. 그래야 다른 기기의 교체로 첫 선수가 바뀌었을 때
  // isGone 이 잡는다. 고정하지 않으면 다음 첫 선수에게 말없이 기록이 들어간다
  useEffect(() => {
    const first = (list: LineupPlayer[]) => String(list[0].lineupPlayerId);
    if (playing.length > 0) {
      if (scorerId === '') setScorerId(first(playing));
      if (outId === '') setOutId(first(playing));
      if (sanctionId === '') setSanctionId(first(playing));
      if (kickerId === '') setKickerId(first(playing));
    }
    if (bench.length > 0 && inId === '') setInId(first(bench));
  }, [playing, bench, scorerId, outId, sanctionId, kickerId, inId]);
  const GONE_MESSAGE =
    '고른 선수가 지금 출전 명단에 없어요. 다른 기기에서 교체됐을 수 있어요. 다시 골라 주세요';

  // 탭 색은 기록 목록이 쓰는 --color-rec-* 변수와 따로 둔다.
  // 득점·상태 변경은 파랑, 교체·승부차기는 회색, 경고·파울은 빨강.
  // 모바일처럼 가장 자주 쓰는 득점과 상태 변경을 첫 줄에 크게 둔다
  const primaryTabs: { key: Tab; label: string; accent: string; Icon: typeof AddCircleIcon }[] = [
    { key: 'score', label: '득점', accent: 'var(--color-primary-600)', Icon: AddCircleIcon },
    { key: 'progress', label: '상태 변경', accent: 'var(--color-primary-600)', Icon: SettingsIcon },
  ];
  const secondaryTabs: typeof primaryTabs = [
    { key: 'sub', label: '교체', accent: 'var(--color-neutral-600)', Icon: TradeIcon },
    {
      key: 'sanction',
      label: isBasketball ? '파울' : '경고',
      accent: 'var(--color-danger-600)',
      Icon: isBasketball ? FoulIcon : ErrorIcon,
    },
    ...(isBasketball
      ? []
      : [
          {
            key: 'pk' as Tab,
            label: '승부차기',
            accent: 'var(--color-neutral-600)',
            // 전용 아이콘이 없어 가장 가까운 스포츠 아이콘을 쓴다
            Icon: SportsAndOutdoorsIcon,
          },
        ]),
  ];

  // 어시스트는 득점 선수와 다른 사람이어야 한다. 농구는 1점(자유투)에는 어시스트가 없다
  const assistAllowed = !isBasketball || scoreValue >= 2;
  const ownGoal = !isBasketball && isOwnGoal;
  const effectiveScorerId = String(pick(playing, scorerId)?.lineupPlayerId ?? '');
  const assistCandidates = playing.filter((p) => String(p.lineupPlayerId) !== effectiveScorerId);

  const submitScore = () => {
    const goneAssist = assistAllowed && !ownGoal && isGone(assistCandidates, assistId);
    if (isGone(playing, scorerId) || goneAssist) {
      setScorerId('');
      setAssistId('');
      return onError(GONE_MESSAGE);
    }
    const scorer = pick(playing, scorerId);
    if (!scorer) return onError('출전 중인 선수가 없어요');
    // 자책골은 도움이 없다
    const assist =
      assistAllowed && !ownGoal
        ? assistCandidates.find((p) => String(p.lineupPlayerId) === assistId)
        : undefined;
    const minute = Number(minuteInput) || 0;
    // 서버는 자책골을 상대 팀 득점으로 내려 준다. 임시 기록도 같은 팀에 올린다
    const creditedTeamId = ownGoal ? lineups[teamIndex === 0 ? 1 : 0].gameTeamId : team.gameTeamId;

    save(
      () =>
        createScore({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          scoreLineupPlayerId: scorer.lineupPlayerId,
          assistLineupPlayerId: assist?.lineupPlayerId ?? null,
          ...(isBasketball ? { score: scoreValue } : { isOwnGoal: ownGoal }),
        }),
      () =>
        onAddRecord({
          type: ownGoal ? 'OWN_GOAL' : 'SCORE',
          playerName: scorer.playerName,
          recordedAt: minute,
          gameTeamId: creditedTeamId,
          ...recordCopy({
            type: ownGoal ? 'OWN_GOAL' : 'SCORE',
            sportType: game.sportType,
            player: scorer.playerName,
            assist: assist?.playerName,
            score: scoreValue,
          }),
          scoreValue: ownGoal ? 1 : scoreValue,
          deletable: true,
          undeletableReason: null,
          undeletableReasonCode: null,
        }),
      ownGoal ? '자책골을 기록했어요' : '득점을 기록했어요',
    );
  };

  const submitSub = () => {
    if (isGone(playing, outId) || isGone(bench, inId)) {
      setOutId('');
      setInId('');
      return onError(GONE_MESSAGE);
    }
    const out = pick(playing, outId);
    const incoming = pick(bench, inId);
    if (!out || !incoming) return onError('교체할 선수를 선택해 주세요');
    // 나간 선수와 들어간 선수는 목록이 서로 바뀐다. 다음 교체는 새로 고른다
    setOutId('');
    setInId('');
    const minute = Number(minuteInput) || 0;

    save(
      () =>
        createReplacement({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          originLineupPlayerId: out.lineupPlayerId,
          replacementLineupPlayerId: incoming.lineupPlayerId,
          isFoulOut,
        }),
      () => {
        onSubstitute(teamIndex, out.lineupPlayerId, incoming.lineupPlayerId);
        onAddRecord({
          type: isBasketball ? 'BASKETBALL_REPLACEMENT' : 'SOCCER_REPLACEMENT',
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          ...recordCopy({
            type: isBasketball ? 'BASKETBALL_REPLACEMENT' : 'SOCCER_REPLACEMENT',
            player: out.playerName,
            incoming: incoming.playerName,
            foulOut: isBasketball && isFoulOut,
          }),
          deletable: true,
          undeletableReason: null,
          undeletableReasonCode: null,
        });
      },
      '교체를 기록했어요',
    );
  };

  /** 실패한 시도도 남겨야 몇 번째 키커까지 찼는지 알 수 있다. 서버는 성공만 pkScore 에 더한다 */
  const submitPk = () => {
    if (isGone(playing, kickerId)) {
      setKickerId('');
      return onError(GONE_MESSAGE);
    }
    const kicker = pick(playing, kickerId);
    if (!kicker) return onError('출전 중인 선수가 없어요');

    save(
      () =>
        createPk({
          ...base,
          recordedAt: 0,
          gameTeamId: team.gameTeamId,
          scorerId: kicker.lineupPlayerId,
          isSuccess: pkSuccess,
        }),
      () =>
        onAddRecord({
          type: 'PK',
          recordedAt: 0,
          gameTeamId: team.gameTeamId,
          pkSuccess,
          ...recordCopy({ type: 'PK', player: kicker.playerName, pkSuccess }),
          deletable: true,
          undeletableReason: null,
          undeletableReasonCode: null,
        }),
      `승부차기 ${withObjectParticle(pkSuccess ? '성공' : '실패')} 기록했어요`,
    );
  };

  const submitSanction = () => {
    if (isGone(playing, sanctionId)) {
      setSanctionId('');
      return onError(GONE_MESSAGE);
    }
    const target = pick(playing, sanctionId);
    if (!target) return onError('선수를 선택해 주세요');
    const minute = Number(minuteInput) || 0;

    if (isBasketball) {
      save(
        () =>
          createFoul({
            ...base,
            recordedAt: minute,
            gameTeamId: team.gameTeamId,
            offenderLineupPlayerId: target.lineupPlayerId,
          }),
        () => {
          onAddRecord({
            type: 'FOUL',
            playerName: target.playerName,
            lineupPlayerId: target.lineupPlayerId,
            recordedAt: minute,
            gameTeamId: team.gameTeamId,
            ...recordCopy({ type: 'FOUL', player: target.playerName }),
            deletable: true,
            undeletableReason: null,
            undeletableReasonCode: null,
          });
        },
        '파울을 기록했어요',
      );
      return;
    }

    save(
      () =>
        createWarning({
          ...base,
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          warnedLineupPlayerId: target.lineupPlayerId,
          cardType: cardType === '경고' ? 'YELLOW' : 'RED',
        }),
      () =>
        onAddRecord({
          type: 'WARNING_CARD',
          recordedAt: minute,
          gameTeamId: team.gameTeamId,
          cardType: cardType === '경고' ? 'YELLOW' : 'RED',
          ...recordCopy({
            type: 'WARNING_CARD',
            player: target.playerName,
            cardType: cardType === '경고' ? 'YELLOW' : 'RED',
          }),
          deletable: true,
          undeletableReason: null,
          undeletableReasonCode: null,
        }),
      `${withObjectParticle(cardType)} 기록했어요`,
    );
  };

  const currentEndAction = progressActions.find((action) => action.gameProgressType === 'GAME_END');
  const endActionAvailable = currentEndAction !== undefined;
  const busy = saving || ending;

  // 다른 기기에서 먼저 종료하는 등으로 GAME_END 가 사라지면 모달 상태를 비워 나중에 저절로 다시 뜨지 않게 한다
  useEffect(() => {
    if (pendingEndAction && !ending && !endActionAvailable) {
      setPendingEndAction(null);
      onToast('진행 상태가 바뀌어 종료 확인을 닫았어요');
    }
  }, [pendingEndAction, ending, endActionAvailable, onToast]);

  const submitProgress = (action: ProgressAvailableAction) => {
    save(
      () =>
        createProgress({
          ...base,
          recordedQuarter: action.quarter,
          gameProgressType: action.gameProgressType,
        }),
      () =>
        onAddRecord({
          type: 'GAME_PROGRESS',
          recordedAt: 0,
          gameTeamId: 0,
          ...recordCopy({
            type: 'GAME_PROGRESS',
            progressTitle: action.displayName,
          }),
          deletable: true,
          undeletableReason: null,
          undeletableReasonCode: null,
        }),
      `${action.displayName} 기록했어요`,
    );
  };

  const confirmEndGame = async () => {
    if (!pendingEndAction || ending) return;
    // 모달을 연 사이 쿼터가 바뀌었을 수 있어 확인 시점의 최신 GAME_END 동작을 사용한다
    const action = currentEndAction;
    if (!action) {
      setPendingEndAction(null);
      onToast('진행 상태가 바뀌어 종료 확인을 닫았어요');
      return;
    }
    setEnding(true);
    try {
      await createProgress({
        ...base,
        recordedQuarter: action.quarter,
        gameProgressType: action.gameProgressType,
      });
      onToast(`${action.displayName} 기록했어요`);
      onSaved(true);
    } catch (error) {
      onError(await parseHTTPError(error, '기록을 저장하지 못했어요.'));
      onSaved(false);
    } finally {
      setEnding(false);
      setPendingEndAction(null);
    }
  };

  // 득점·교체·경고가 같은 시각 값을 쓴다. 입력칸이 득점 탭에만 있으면 다른 기록은 그 값을 말없이 가져간다
  const minuteField = (
    <Field htmlFor="min" text="기록 시간(분)">
      <input
        id="min"
        type="number"
        min={0}
        className={selectClass}
        value={minuteInput}
        onChange={(e) => setMinuteInput(e.target.value)}
      />
    </Field>
  );

  return (
    <section className="flex min-h-0 flex-col overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-greyscale-50)] bg-[var(--color-canvas)]">
      <header className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--color-greyscale-50)] px-4">
        <h2 className="text-t6 font-semibold text-[var(--color-neutral-900)]">기록 입력</h2>
        <span className="text-t7 text-[var(--color-neutral-400)]">{quarterLabel}</span>
      </header>

      <div className="flex flex-col gap-4 overflow-y-auto p-5">
        {/* 창이 낮으면 스크롤 영역이 overflow-hidden 탭 줄의 높이부터 줄여 탭이 사라진다 */}
        <div className="flex shrink-0 flex-col gap-1.5">
          {(
            [
              { name: 'primary', row: primaryTabs },
              { name: 'secondary', row: secondaryTabs },
            ] as const
          ).map(({ name, row }) => (
            <div
              key={name}
              className={cn(
                'grid divide-x divide-[var(--color-greyscale-50)] overflow-hidden rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)]',
                row.length === 3 ? 'grid-cols-3' : 'grid-cols-2',
              )}
            >
              {row.map(({ key, label: text, accent, Icon }) => {
                const locked = notStarted && key !== 'progress';
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTab(key)}
                    disabled={locked}
                    title={locked ? '경기를 시작한 뒤에 기록할 수 있어요' : undefined}
                    aria-pressed={tab === key}
                    style={tab === key ? { backgroundColor: accent } : undefined}
                    className={cn(
                      'flex items-center justify-center gap-1.5 px-2 font-semibold whitespace-nowrap transition-colors',
                      name === 'primary' ? 'text-t7 h-11' : 'text-t8 h-9',
                      tab === key && 'text-white',
                      tab !== key &&
                        !locked &&
                        'text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)] hover:text-[var(--color-neutral-900)]',
                      locked && 'cursor-not-allowed text-[var(--color-neutral-300)]',
                    )}
                  >
                    {/* 칸이 좁으면 flex 가 svg 폭부터 줄여 아이콘이 점처럼 찌그러진다 */}
                    <Icon size={16} className="shrink-0" />
                    {text}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {notStarted && (
          <p className="text-t7 leading-snug text-[var(--color-neutral-400)]">
            경기를 시작해야 기록할 수 있어요.
          </p>
        )}

        {tab !== 'progress' && (
          <Field htmlFor="team" text="팀">
            <div id="team" className="flex gap-1.5">
              {lineups.map((l, i) => (
                <button
                  key={l.gameTeamId}
                  type="button"
                  onClick={() => {
                    // 고른 선수는 팀마다 다르다. 팀을 바꾸면 새로 고른다
                    if (i !== teamIndex) {
                      setScorerId('');
                      setAssistId('');
                      setOutId('');
                      setInId('');
                      setSanctionId('');
                      setKickerId('');
                    }
                    setTeamIndex(i as 0 | 1);
                  }}
                  aria-pressed={teamIndex === i}
                  className={cn(
                    'text-t7 h-9 flex-1 rounded-[var(--radius-control)] border font-medium transition-colors',
                    teamIndex === i
                      ? 'border-[var(--color-neutral-900)] bg-[var(--color-neutral-900)] text-white'
                      : 'border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                  )}
                >
                  {l.teamName}
                </button>
              ))}
            </div>
          </Field>
        )}

        {tab === 'score' && (
          <>
            {isBasketball && (
              <Field htmlFor="pts" text="득점">
                <div id="pts" className="flex gap-1.5">
                  {[1, 2, 3].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => {
                        setScoreValue(v);
                        if (isBasketball && v < 2) setAssistId('');
                      }}
                      aria-pressed={scoreValue === v}
                      className={cn(
                        'text-t7 h-9 flex-1 rounded-[var(--radius-control)] border font-medium transition-colors',
                        scoreValue === v
                          ? 'border-[var(--color-neutral-900)] bg-[var(--color-neutral-900)] text-white'
                          : 'border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                      )}
                    >
                      {v}점
                    </button>
                  ))}
                </div>
              </Field>
            )}

            {!isBasketball && (
              <div className="flex flex-col gap-1.5">
                <label className="text-t7 flex items-center gap-2 text-[var(--color-neutral-600)]">
                  <input
                    type="checkbox"
                    checked={isOwnGoal}
                    onChange={(e) => {
                      setIsOwnGoal(e.target.checked);
                      if (e.target.checked) setAssistId('');
                    }}
                  />
                  자책골
                </label>
              </div>
            )}

            <Field htmlFor="scorer" text={ownGoal ? '자책골 선수' : '득점 선수'}>
              <select
                id="scorer"
                className={selectClass}
                value={effectiveScorerId}
                onChange={(e) => {
                  setScorerId(e.target.value);
                  if (assistId === e.target.value) setAssistId('');
                }}
              >
                {playing.map((p) => (
                  <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </Field>

            {assistAllowed && !ownGoal && (
              <Field htmlFor="assist" text="어시스트">
                <select
                  id="assist"
                  className={selectClass}
                  value={
                    assistCandidates.some((p) => String(p.lineupPlayerId) === assistId)
                      ? assistId
                      : ''
                  }
                  onChange={(e) => setAssistId(e.target.value)}
                >
                  <option value="">없음</option>
                  {assistCandidates.map((p) => (
                    <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                      {label(p)}
                    </option>
                  ))}
                </select>
              </Field>
            )}

            {minuteField}

            <Button size="md" disabled={saving} onClick={submitScore}>
              {ownGoal ? '자책골 기록' : '득점 기록'}
            </Button>
          </>
        )}

        {tab === 'sub' && (
          <>
            <Field htmlFor="out" text="교체 아웃 선수">
              <select
                id="out"
                className={selectClass}
                value={String(pick(playing, outId)?.lineupPlayerId ?? '')}
                onChange={(e) => setOutId(e.target.value)}
              >
                {playing.map((p) => (
                  <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </Field>

            <Field htmlFor="in" text="교체 투입 선수">
              <select
                id="in"
                className={selectClass}
                value={String(pick(bench, inId)?.lineupPlayerId ?? '')}
                onChange={(e) => setInId(e.target.value)}
              >
                {bench.map((p) => (
                  <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </Field>

            {isBasketball && (
              <label className="text-t7 flex items-center gap-2 text-[var(--color-neutral-600)]">
                <input
                  type="checkbox"
                  checked={isFoulOut}
                  onChange={(e) => setIsFoulOut(e.target.checked)}
                />
                5반칙 퇴장으로 교체
              </label>
            )}

            {bench.length === 0 && (
              <p className="text-t7 text-[var(--color-neutral-400)]">후보가 없어요.</p>
            )}

            {minuteField}

            <Button size="md" disabled={saving || bench.length === 0} onClick={submitSub}>
              교체 기록
            </Button>
          </>
        )}

        {tab === 'sanction' && (
          <>
            {!isBasketball && (
              <Field htmlFor="card" text="카드">
                <div id="card" className="flex gap-1.5">
                  {(['경고', '퇴장'] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCardType(c)}
                      aria-pressed={cardType === c}
                      className={cn(
                        'text-t7 h-9 flex-1 rounded-[var(--radius-control)] border font-medium transition-colors',
                        cardType === c
                          ? 'border-[var(--color-danger-600)] bg-[var(--color-danger-600)] text-white'
                          : 'border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                      )}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </Field>
            )}

            <Field htmlFor="target" text="선수">
              <select
                id="target"
                className={selectClass}
                value={String(pick(playing, sanctionId)?.lineupPlayerId ?? '')}
                onChange={(e) => setSanctionId(e.target.value)}
              >
                {playing.map((p) => (
                  <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                    {label(p)}
                    {isBasketball ? ` · ${p.foulCount ?? 0}반칙` : ''}
                  </option>
                ))}
              </select>
            </Field>

            {minuteField}

            <Button size="md" color="danger" disabled={saving} onClick={submitSanction}>
              {isBasketball ? '파울 기록' : `${cardType} 기록`}
            </Button>
          </>
        )}

        {tab === 'pk' && (
          <>
            <Field htmlFor="kicker" text="키커">
              <select
                id="kicker"
                className={selectClass}
                value={String(pick(playing, kickerId)?.lineupPlayerId ?? '')}
                onChange={(e) => setKickerId(e.target.value)}
              >
                {playing.map((p) => (
                  <option key={p.lineupPlayerId} value={p.lineupPlayerId}>
                    {label(p)}
                  </option>
                ))}
              </select>
            </Field>

            <Field htmlFor="pk-result" text="결과">
              <div id="pk-result" className="flex gap-1.5">
                {[
                  { ok: true, text: '성공' },
                  { ok: false, text: '실패' },
                ].map(({ ok, text }) => (
                  <button
                    key={text}
                    type="button"
                    onClick={() => setPkSuccess(ok)}
                    aria-pressed={pkSuccess === ok}
                    className={cn(
                      'text-t7 h-9 flex-1 rounded-[var(--radius-control)] border font-medium transition-colors',
                      pkSuccess === ok
                        ? ok
                          ? 'border-[var(--color-rec-score)] bg-[var(--color-rec-score)] text-white'
                          : 'border-[var(--color-neutral-500)] bg-[var(--color-neutral-500)] text-white'
                        : 'border-[var(--color-greyscale-50)] bg-[var(--color-canvas)] text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                    )}
                  >
                    {text}
                  </button>
                ))}
              </div>
            </Field>

            <Button size="md" disabled={saving} onClick={submitPk}>
              승부차기 기록
            </Button>
          </>
        )}

        {tab === 'progress' && (
          <div className="flex flex-col gap-1.5">
            {progressActions.length === 0 ? (
              <p className="text-t7 rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)] px-3 py-4 text-center text-[var(--color-neutral-400)]">
                지금 기록할 수 있는 진행이 없어요.
              </p>
            ) : (
              progressActions.map((action) => {
                const isEnd = action.gameProgressType === 'GAME_END';
                return (
                  <Button
                    key={`${action.quarter}-${action.gameProgressType}`}
                    size="md"
                    color={isEnd ? 'danger' : 'black'}
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      if (isEnd) {
                        setPendingEndAction(action);
                        return;
                      }
                      submitProgress(action);
                    }}
                  >
                    {action.displayName}
                  </Button>
                );
              })
            )}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={pendingEndAction !== null}
        title="경기를 종료할까요?"
        description={
          "종료하면 기록을 추가할 수 없어요.\n잘못 눌렀다면 경기 기록에서 '경기 종료'를 지워 되돌릴 수 있어요."
        }
        confirmLabel={currentEndAction?.displayName ?? pendingEndAction?.displayName ?? '경기 종료'}
        confirmColor="danger"
        pending={ending}
        onConfirm={() => void confirmEndGame()}
        onClose={() => !ending && setPendingEndAction(null)}
      />
    </section>
  );
};
