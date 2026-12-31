'use client';

import { useQueryClient, useSuspenseQuery } from '@hcc/api-base';
import { HTTPError } from 'ky';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import type { PlayerListResponse } from '~/api';
import type { Player, SportType } from '~/app/(desktop)/_types';

import { patchPlayers, queryKeys } from '~/api';
import { fetcher } from '~/api/fetcher';
import { PageHeader } from '~/app/(desktop)/_components/layout/page-header';
import { SportIcon } from '~/app/(desktop)/_components/sport-tag';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { TextInput } from '~/app/(desktop)/_components/ui/field';
import { EmptyRow, SearchInput, tdClass, Th } from '~/app/(desktop)/_components/ui/table';
import { Toasts, useToasts } from '~/app/(desktop)/_components/ui/toast';
import { routes } from '~/app/(desktop)/_constants/routes';
import { toPlayer } from '~/app/(desktop)/_utils/convert';
import { cn } from '~/utils/cn';

const PAGE_SIZE = 200;
const MAX_PAGES = 50;
const SAVE_CONCURRENCY = 4;
const STUDENT_NUMBER_PATTERN = /^\d{9,10}$/;

const ALL_GROUP_KEY = 'ALL';
const UNASSIGNED_GROUP_KEY = 'UNASSIGNED';

interface TeamGroup {
  key: string;
  label: string;
  sportType: SportType | null;
  players: Player[];
}

interface ConflictBody {
  message?: string;
  existingPlayer?: {
    playerId?: number;
    name?: string;
    teams?: { name?: string }[];
  };
}

interface RowError {
  message: string;
  retryable: boolean;
  conflictPlayerId?: number;
  conflictLabel?: string;
}

const fetchAllPlayers = async (): Promise<{ players: Player[]; truncated: boolean }> => {
  const players: Player[] = [];
  let cursor: number | null = null;
  let truncated = false;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    const response: PlayerListResponse = await fetcher.get<PlayerListResponse>('players', {
      searchParams: cursor === null ? { size: PAGE_SIZE } : { size: PAGE_SIZE, cursor },
    });
    players.push(...response.content.map(toPlayer));
    if (!response.hasNext || response.nextCursor === null) {
      truncated = false;
      break;
    }
    cursor = response.nextCursor;
    truncated = true;
  }

  return { players, truncated };
};

const formatPlayerSummary = (name: string, teamNames: string[]) =>
  teamNames.length > 0 ? `${name}, ${teamNames.join(', ')}` : name;

const parsePatchError = async (error: unknown): Promise<RowError> => {
  if (!(error instanceof HTTPError)) return { message: '저장하지 못했어요.', retryable: true };
  const status = error.response.status;
  const body = await error.response.json<ConflictBody>().catch((): ConflictBody => ({}));
  if (status === 409) {
    const existing = body.existingPlayer;
    if (existing?.name) {
      const teamNames = (existing.teams ?? [])
        .map((team) => team.name)
        .filter((name): name is string => Boolean(name));
      return {
        message: '이미 등록된 학번이에요',
        retryable: false,
        conflictPlayerId: existing.playerId,
        conflictLabel: formatPlayerSummary(existing.name, teamNames),
      };
    }
    return { message: '이미 등록된 학번이에요.', retryable: false };
  }
  return {
    message: body.message || `저장하지 못했어요. (${status})`,
    retryable: status !== 400,
  };
};

// 다팀 소속 선수는 소속된 모든 팀 목록에 표시한다. 입력 상태는 playerId 기준이라 팀끼리 어긋나지 않는다
const groupByTeam = (players: Player[]): TeamGroup[] => {
  const teamMap = new Map<string, TeamGroup>();
  const unassigned: Player[] = [];

  for (const player of players) {
    if (player.teams.length === 0) {
      unassigned.push(player);
      continue;
    }
    for (const team of player.teams) {
      const key = `team:${team.teamId}`;
      const existing = teamMap.get(key);
      if (existing) {
        existing.players.push(player);
      } else {
        teamMap.set(key, {
          key,
          label: team.teamName,
          sportType: team.sportType,
          players: [player],
        });
      }
    }
  }

  // 저장할 때마다 사이드바 순서가 흔들리지 않도록 종목과 팀 이름으로 고정 정렬한다
  const groups = [...teamMap.values()].sort((a, b) => {
    const sportA = a.sportType ?? '';
    const sportB = b.sportType ?? '';
    if (sportA !== sportB) return sportA.localeCompare(sportB);
    return a.label.localeCompare(b.label, 'ko');
  });

  for (const group of groups) {
    group.players.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
  }

  if (unassigned.length > 0) {
    unassigned.sort((a, b) => a.name.localeCompare(b.name, 'ko'));
    groups.push({
      key: UNASSIGNED_GROUP_KEY,
      label: '소속 팀 없음',
      sportType: null,
      players: unassigned,
    });
  }

  return groups;
};

export default function MissingStudentNumberClient() {
  const qc = useQueryClient();
  const { toasts, push, pushError } = useToasts();
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  // 저장할 때마다 전체 페이지(최대 수천 명)를 매번 다시 받지 않도록 별도 키로 보관한다
  const { data } = useSuspenseQuery({
    queryKey: ['desktop-players-missing-sn'] as const,
    queryFn: fetchAllPlayers,
    staleTime: 60_000,
  });

  const [selectedGroup, setSelectedGroup] = useState<string>(ALL_GROUP_KEY);
  const [search, setSearch] = useState('');
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const [rowErrors, setRowErrors] = useState<Record<number, RowError>>({});
  const [savingIds, setSavingIds] = useState<Set<number>>(new Set());
  const [batchSaving, setBatchSaving] = useState(false);

  const existingByStudentNumber = useMemo(() => {
    const map = new Map<string, Player>();
    for (const player of data.players) {
      const sn = (player.studentNumber ?? '').trim();
      if (sn) map.set(sn, player);
    }
    return map;
  }, [data.players]);

  const missingPlayers = useMemo(
    () =>
      data.players
        .filter((player) => !(player.studentNumber ?? '').trim())
        .sort((a, b) => a.name.localeCompare(b.name, 'ko')),
    [data.players],
  );

  const groups = useMemo(() => groupByTeam(missingPlayers), [missingPlayers]);

  const activeGroup = groups.find((group) => group.key === selectedGroup) ?? null;
  const activeGroupKey =
    selectedGroup === ALL_GROUP_KEY || activeGroup !== null ? selectedGroup : ALL_GROUP_KEY;

  const visiblePlayers = useMemo(() => {
    const base = activeGroup ? activeGroup.players : missingPlayers;
    const keyword = search.trim().toLowerCase();
    if (!keyword) return base;
    return base.filter((player) => player.name.toLowerCase().includes(keyword));
  }, [activeGroup, missingPlayers, search]);

  // 초안끼리 학번이 겹치는 선수들을 미리 찾아 상대 이름을 알려 준다
  const draftOwnersByNumber = useMemo(() => {
    const map = new Map<string, Player[]>();
    for (const player of missingPlayers) {
      const value = (drafts[player.playerId] ?? '').trim();
      if (!value) continue;
      const owners = map.get(value);
      if (owners) owners.push(player);
      else map.set(value, [player]);
    }
    return map;
  }, [missingPlayers, drafts]);

  const getValidationProblem = useCallback(
    (
      player: Player,
      value: string,
    ): {
      kind: 'length' | 'draft-dup' | 'existing-dup';
      message: string;
      existing?: Player;
    } | null => {
      if (!value) return null;
      if (!STUDENT_NUMBER_PATTERN.test(value)) {
        return { kind: 'length', message: '학번은 9~10자리 숫자예요' };
      }
      const existing = existingByStudentNumber.get(value);
      if (existing && existing.playerId !== player.playerId) {
        return { kind: 'existing-dup', message: '이미 등록된 학번이에요', existing };
      }
      const owners = draftOwnersByNumber.get(value) ?? [];
      const peer = owners.find((owner) => owner.playerId !== player.playerId);
      if (peer) {
        return { kind: 'draft-dup', message: `입력 중인 ${peer.name} 선수와 학번이 같아요` };
      }
      return null;
    },
    [existingByStudentNumber, draftOwnersByNumber],
  );

  const readyInView = useMemo(
    () =>
      visiblePlayers.filter((player) => {
        const value = (drafts[player.playerId] ?? '').trim();
        if (!value) return false;
        const rowError = rowErrors[player.playerId];
        if (rowError && !rowError.retryable) return false;
        return getValidationProblem(player, value) === null;
      }),
    [visiblePlayers, drafts, rowErrors, getValidationProblem],
  );

  const totalDraftCount = useMemo(
    () => missingPlayers.filter((player) => (drafts[player.playerId] ?? '').trim() !== '').length,
    [missingPlayers, drafts],
  );

  const visibleDraftCount = useMemo(
    () => visiblePlayers.filter((player) => (drafts[player.playerId] ?? '').trim() !== '').length,
    [visiblePlayers, drafts],
  );

  const otherDraftCount = totalDraftCount - visibleDraftCount;

  // 입력 중인 초안이 있을 때 실수로 창을 닫거나 새로고침하면 브라우저 경고를 띄운다
  useEffect(() => {
    if (totalDraftCount === 0) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [totalDraftCount]);

  const selectGroup = (key: string) => {
    setSelectedGroup(key);
    setSearch('');
  };

  const updateDraft = (playerId: number, raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 12);
    setDrafts((prev) => {
      if (!digits) {
        const next = { ...prev };
        delete next[playerId];
        return next;
      }
      return { ...prev, [playerId]: digits };
    });
    setRowErrors((prev) => {
      if (!(playerId in prev)) return prev;
      const next = { ...prev };
      delete next[playerId];
      return next;
    });
  };

  const savePlayers = async (targets: Player[]) => {
    if (targets.length === 0 || batchSaving) return;

    const targetIds = new Set(targets.map((player) => player.playerId));
    setBatchSaving(true);
    setSavingIds(targetIds);

    const succeeded: { player: Player; studentNumber: string }[] = [];
    const failed: Record<number, RowError> = {};
    let cursor = 0;

    const worker = async () => {
      while (cursor < targets.length) {
        const player = targets[cursor];
        cursor += 1;
        const studentNumber = (drafts[player.playerId] ?? '').trim();
        if (!studentNumber) continue;

        try {
          await patchPlayers({
            id: player.playerId,
            name: player.name,
            studentNumber,
          });
          succeeded.push({ player, studentNumber });
        } catch (error) {
          failed[player.playerId] = await parsePatchError(error);
        }
      }
    };

    try {
      const workers = Array.from({ length: Math.min(SAVE_CONCURRENCY, targets.length) }, () =>
        worker(),
      );
      await Promise.all(workers);

      const succeededIds = succeeded.map((item) => item.player.playerId);
      let completedGroupLabel: string | null = null;

      if (succeeded.length > 0) {
        const prevGroupLabel = activeGroup?.label ?? null;
        const remainingInGroup = activeGroup
          ? activeGroup.players.filter((player) => !succeededIds.includes(player.playerId)).length
          : null;
        const savedNumberById = new Map(
          succeeded.map((item) => [item.player.playerId, item.studentNumber]),
        );

        // 캐시를 직접 갱신해 전체 재조회 없이도 화면 이동 후 돌아왔을 때 저장된 선수가 다시 뜨지 않게 한다
        qc.setQueryData<{ players: Player[]; truncated: boolean }>(
          ['desktop-players-missing-sn'],
          (prev) =>
            prev
              ? {
                  ...prev,
                  players: prev.players.map((player) => {
                    const savedNumber = savedNumberById.get(player.playerId);
                    return savedNumber ? { ...player, studentNumber: savedNumber } : player;
                  }),
                }
              : prev,
        );
        setDrafts((prev) => {
          const next = { ...prev };
          for (const id of succeededIds) delete next[id];
          return next;
        });
        setRowErrors((prev) => {
          const next = { ...prev };
          for (const id of succeededIds) delete next[id];
          return next;
        });
        void qc.invalidateQueries({ queryKey: queryKeys.players._def });

        if (prevGroupLabel && remainingInGroup === 0) {
          completedGroupLabel = prevGroupLabel;
          setSelectedGroup(ALL_GROUP_KEY);
          setSearch('');
        }
      }

      const failCount = Object.keys(failed).length;
      if (failCount > 0) {
        setRowErrors((prev) => ({ ...prev, ...failed }));
      }

      if (completedGroupLabel && failCount === 0) {
        push(`${completedGroupLabel} 팀 학번 입력을 모두 마쳤어요 (${succeeded.length}명 저장)`);
      } else if (succeeded.length > 0 && failCount === 0) {
        push(`${succeeded.length}명의 학번을 저장했어요`);
      } else if (succeeded.length > 0 && failCount > 0) {
        pushError(`${succeeded.length}명 저장, ${failCount}명은 확인이 필요해요`);
      } else if (failCount > 0) {
        pushError(`${failCount}명의 학번을 저장하지 못했어요`);
      }
    } finally {
      setSavingIds(new Set());
      setBatchSaving(false);
    }
  };

  const focusNextInput = (index: number) => {
    const next = visiblePlayers[index + 1];
    if (next) inputRefs.current[next.playerId]?.focus();
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <PageHeader
        title="학번 미입력 보완"
        breadcrumb={[{ label: '선수 관리', href: routes.players }]}
        description={`학번이 비어 있는 선수 ${missingPlayers.length}명을 팀별로 모아 입력할 수 있어요.`}
        actions={
          <div className="flex items-center gap-3">
            {otherDraftCount > 0 && (
              <span className="text-t7 text-[var(--color-neutral-400)]">
                화면 밖에 입력 중인 {otherDraftCount}명이 있어요
              </span>
            )}
            <Button
              size="md"
              disabled={batchSaving || readyInView.length === 0}
              onClick={() => void savePlayers(readyInView)}
            >
              {batchSaving ? '저장 중…' : `보이는 ${readyInView.length}명 저장`}
            </Button>
          </div>
        }
      />

      {data.truncated && (
        <div className="border-b border-[var(--color-primary-200)] bg-[var(--color-primary-50)] px-6 py-2">
          <p className="text-t7 text-[var(--color-primary-700)]">
            선수가 너무 많아 최근 {data.players.length.toLocaleString('ko-KR')}명까지만 불러왔어요.
            목록에 없는 선수는 선수 관리에서 이름으로 검색해 수정해 주세요.
          </p>
        </div>
      )}

      {missingPlayers.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 p-12 text-center">
          <p className="text-t5 font-semibold text-[var(--color-neutral-900)]">
            학번이 비어 있는 선수가 없어요.
          </p>
          <p className="text-t6 text-[var(--color-neutral-400)]">
            {data.truncated
              ? '불러온 최근 선수 중 학번이 비어 있는 선수가 없어요.'
              : '모든 선수에게 학번이 입력되어 있어요.'}
          </p>
          <Link href={routes.players} className="mt-1">
            <Button size="md" color="black" variant="outline">
              선수 목록으로 돌아가기
            </Button>
          </Link>
        </div>
      ) : (
        <div className="grid min-h-0 flex-1 grid-cols-[248px_minmax(0,1fr)]">
          <aside className="flex min-h-0 flex-col border-r border-[var(--color-greyscale-50)] bg-[var(--color-canvas)]">
            <div className="flex h-11 shrink-0 items-center justify-between border-b border-[var(--color-greyscale-50)] px-4">
              <span className="text-t7 font-semibold text-[var(--color-neutral-500)]">
                팀별 미입력
              </span>
              <span className="tnum text-t7 text-[var(--color-neutral-400)]">
                {missingPlayers.length}명
              </span>
            </div>

            <nav aria-label="팀별 학번 미입력 목록" className="flex-1 overflow-y-auto py-1.5">
              <button
                type="button"
                onClick={() => selectGroup(ALL_GROUP_KEY)}
                aria-current={activeGroupKey === ALL_GROUP_KEY ? 'true' : undefined}
                className={cn(
                  'text-t6 flex h-9 w-full items-center justify-between gap-2 px-4 text-left transition-colors',
                  activeGroupKey === ALL_GROUP_KEY
                    ? 'bg-[var(--color-neutral-100)] font-semibold text-[var(--color-neutral-900)]'
                    : 'text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                )}
              >
                <span className="truncate">전체</span>
                <span className="tnum text-t7 shrink-0 text-[var(--color-neutral-400)]">
                  {missingPlayers.length}
                </span>
              </button>

              {groups.map((group) => {
                const draftCount = group.players.filter(
                  (player) => (drafts[player.playerId] ?? '').trim() !== '',
                ).length;
                return (
                  <button
                    key={group.key}
                    type="button"
                    onClick={() => selectGroup(group.key)}
                    aria-current={activeGroupKey === group.key ? 'true' : undefined}
                    className={cn(
                      'text-t6 flex h-9 w-full items-center justify-between gap-2 px-4 text-left transition-colors',
                      activeGroupKey === group.key
                        ? 'bg-[var(--color-neutral-100)] font-semibold text-[var(--color-neutral-900)]'
                        : 'text-[var(--color-neutral-600)] hover:bg-[var(--color-greyscale-25)]',
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      {group.sportType && (
                        <SportIcon sportType={group.sportType} size={12} colored />
                      )}
                      <span className="truncate">{group.label}</span>
                    </span>
                    <span className="tnum text-t7 shrink-0 text-[var(--color-neutral-400)]">
                      {draftCount > 0
                        ? `${draftCount}/${group.players.length}`
                        : group.players.length}
                    </span>
                  </button>
                );
              })}
            </nav>
          </aside>

          <section className="flex min-h-0 flex-col">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-greyscale-50)] px-6 py-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-t5 font-semibold text-[var(--color-neutral-900)]">
                  {activeGroup ? activeGroup.label : '전체'}
                </h2>
                <span className="tnum text-t7 text-[var(--color-neutral-400)]">
                  {visiblePlayers.length}명
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-t7 text-[var(--color-neutral-400)]">
                  Enter 키로 다음 줄 이동
                </span>
                <SearchInput
                  value={search}
                  onValueChange={setSearch}
                  placeholder="선수 이름 검색"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto px-6">
              <table className="text-t6 w-full border-separate border-spacing-0">
                <thead className="sticky top-0 z-10 bg-[var(--color-canvas)]">
                  <tr>
                    <Th>이름</Th>
                    <Th>소속 팀</Th>
                    <Th>학번</Th>
                    <Th>상태</Th>
                  </tr>
                </thead>
                <tbody>
                  {visiblePlayers.length === 0 ? (
                    <EmptyRow colSpan={4}>검색 결과가 없어요.</EmptyRow>
                  ) : (
                    visiblePlayers.map((player, index) => {
                      const value = drafts[player.playerId] ?? '';
                      const problem = getValidationProblem(player, value);
                      const error = rowErrors[player.playerId];
                      const isSaving = savingIds.has(player.playerId);
                      const canSaveRow =
                        value !== '' && problem === null && (!error || error.retryable);

                      return (
                        <tr key={player.playerId} className="h-12">
                          <td
                            className={cn(
                              tdClass,
                              'w-36 border-b border-[var(--color-hairline)] font-medium text-[var(--color-neutral-900)]',
                            )}
                          >
                            <Link
                              href={routes.player(player.playerId)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hover:underline"
                            >
                              {player.name}
                            </Link>
                          </td>
                          <td
                            className={cn(
                              tdClass,
                              'w-56 border-b border-[var(--color-hairline)] text-[var(--color-neutral-600)]',
                            )}
                          >
                            {player.teams.length === 0 ? (
                              <span className="text-[var(--color-neutral-400)]">소속 팀 없음</span>
                            ) : (
                              <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                {player.teams.map((team) => (
                                  <span
                                    key={team.teamId}
                                    className="inline-flex items-center gap-1"
                                  >
                                    <SportIcon sportType={team.sportType} size={12} colored />
                                    {team.teamName}
                                  </span>
                                ))}
                              </span>
                            )}
                          </td>
                          <td
                            className={cn(tdClass, 'w-64 border-b border-[var(--color-hairline)]')}
                          >
                            <div className="flex items-center gap-2">
                              <TextInput
                                ref={(el) => {
                                  inputRefs.current[player.playerId] = el;
                                }}
                                value={value}
                                onChange={(e) => updateDraft(player.playerId, e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    focusNextInput(index);
                                  }
                                }}
                                placeholder="9~10자리 숫자"
                                inputMode="numeric"
                                aria-label={`${player.name} 학번`}
                                disabled={batchSaving || isSaving}
                                className={cn(
                                  'tnum w-44',
                                  (problem || error) &&
                                    'border-[var(--color-danger-500)] focus:border-[var(--color-danger-600)]',
                                )}
                              />
                              {canSaveRow && (
                                <Button
                                  size="xs"
                                  color="black"
                                  variant="outline"
                                  disabled={batchSaving || isSaving}
                                  onClick={() => void savePlayers([player])}
                                >
                                  저장
                                </Button>
                              )}
                            </div>
                          </td>
                          <td
                            className={cn(
                              tdClass,
                              'text-t7 border-b border-[var(--color-hairline)]',
                            )}
                          >
                            {isSaving ? (
                              <span className="text-[var(--color-neutral-400)]">저장 중…</span>
                            ) : problem ? (
                              <span className="text-[var(--color-danger-700)]">
                                {problem.message}
                                {problem.existing && (
                                  <>
                                    {' ('}
                                    <Link
                                      href={routes.player(problem.existing.playerId)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="underline"
                                    >
                                      {formatPlayerSummary(
                                        problem.existing.name,
                                        problem.existing.teams.map((t) => t.teamName),
                                      )}
                                    </Link>
                                    {')'}
                                  </>
                                )}
                              </span>
                            ) : error ? (
                              <span className="text-[var(--color-danger-700)]">
                                {error.message}
                                {error.conflictLabel && (
                                  <>
                                    {' ('}
                                    {error.conflictPlayerId ? (
                                      <Link
                                        href={routes.player(error.conflictPlayerId)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="underline"
                                      >
                                        {error.conflictLabel}
                                      </Link>
                                    ) : (
                                      error.conflictLabel
                                    )}
                                    {')'}
                                  </>
                                )}
                              </span>
                            ) : value ? (
                              <span className="text-[var(--color-neutral-500)]">저장 대기</span>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      <Toasts items={toasts} />
    </div>
  );
}
