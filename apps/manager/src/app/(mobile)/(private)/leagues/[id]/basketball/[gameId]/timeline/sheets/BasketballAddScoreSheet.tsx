'use client';

import { AddCircleIcon, CancelIcon } from '@hcc/icons';
import { Button, toast } from '@hcc/ui';
import { useState } from 'react';

import type { ScoreType } from '~/api/types';

import { useCreateTimelineScore } from '~/api/mutations/useCreateTimelineScore';
import { useSuspenseGameLineupPlaying } from '~/api/queries/useGameLineupPlaying';
import { useSuspenseLeague } from '~/api/queries/useLeague';
import { QUARTER_TYPE } from '~/api/types';
import { usePlayerSelection } from '~/app/(mobile)/(private)/leagues/[id]/_components/timeline/use-player-selection';
import { ScoreSelector, TeamSegmentedControl } from '~/components/ui';
import { InputSelect } from '~/components/ui/input-select';

type SelectOption = {
  label: string;
  value: string;
};

const FREE_THROW = 1;
const TWO_POINT_SHOT = 2;
const THREE_POINT_SHOT = 3;

const QUARTER_LABELS: Partial<Record<keyof typeof QUARTER_TYPE, string>> = {
  FIRST_QUARTER: '1쿼터',
  SECOND_QUARTER: '2쿼터',
  THIRD_QUARTER: '3쿼터',
  FOURTH_QUARTER: '4쿼터',
  OVERTIME: '연장전',
};

const quarterOptions: SelectOption[] = (
  Object.keys(QUARTER_LABELS) as Array<keyof typeof QUARTER_LABELS>
).map((key) => ({
  label: QUARTER_LABELS[key] ?? '',
  value: QUARTER_TYPE[key],
}));

const SCORE_OPTIONS = [
  { label: '1점', value: FREE_THROW },
  { label: '2점', value: TWO_POINT_SHOT },
  { label: '3점', value: THREE_POINT_SHOT },
];

type Props = {
  leagueId: number;
  gameId: number;
  onClose: () => void;
};

export default function BasketballAddScoreSheet({ leagueId, gameId, onClose }: Props) {
  const { data: league } = useSuspenseLeague({ leagueId });
  const { data: lineup } = useSuspenseGameLineupPlaying({ gameId });
  const { mutate: createScore, isPending } = useCreateTimelineScore({
    gameId,
  });

  const { teamId, playerId, playerOptions, isDisabled, onChangeTeam, onChangePlayer } =
    usePlayerSelection(lineup);

  const [quarter, setQuarter] = useState<SelectOption | null>(null);
  const [score, setScore] = useState(FREE_THROW);
  const [showAssist, setShowAssist] = useState(false);
  const [assistPlayer, setAssistPlayer] = useState<SelectOption | null>(null);

  const canAddAssist = score === TWO_POINT_SHOT || score === THREE_POINT_SHOT;

  const isFormValid = quarter !== null && teamId !== null && playerId !== null;

  const handleTeamChange = (nextTeamId: number) => {
    onChangeTeam(nextTeamId);
    setAssistPlayer(null);
  };

  const handlePlayerChange = (value: string | null) => {
    onChangePlayer(value);

    if (value === assistPlayer?.value) {
      setAssistPlayer(null);
    }
  };

  const handleAssistPlayerChange = (value: string | null) => {
    if (value === null) {
      setAssistPlayer(null);
      return;
    }

    setAssistPlayer(playerOptions.find((option) => option.value === value) ?? null);
  };

  const handleScoreChange = (value: number) => {
    setScore(value);

    if (value === FREE_THROW) {
      setShowAssist(false);
      setAssistPlayer(null);
    }
  };

  const handleRemoveAssist = () => {
    setShowAssist(false);
    setAssistPlayer(null);
  };

  const submit = () => {
    if (!quarter || teamId === null || playerId === null) {
      toast('모든 항목을 입력해주세요');
      return;
    }

    const request: ScoreType = {
      gameId,
      recordedQuarter: quarter.value,
      recordedAt: 0,
      gameTeamId: teamId,
      scoreLineupPlayerId: Number(playerId),
      assistLineupPlayerId: assistPlayer ? Number(assistPlayer.value) : null,
      sportType: league.sportType,
      score,
    };

    createScore(request, {
      onSuccess: () => {
        toast.success('득점이 등록되었어요');
        onClose();
      },
      onError: () => {
        toast.error('득점 등록에 실패했어요 다시 시도해주세요');
      },
    });
  };

  return (
    <div className="flex h-full flex-col gap-4 bg-white p-5">
      <div className="text-base font-medium text-black">상황</div>

      <InputSelect
        label="쿼터"
        options={quarterOptions}
        value={quarter?.value}
        onValueChange={(value) => {
          setQuarter(quarterOptions.find((option) => option.value === value) ?? null);
        }}
      />

      <div className="text-base font-medium text-black">득점 상세 정보</div>

      <TeamSegmentedControl teams={lineup} value={teamId} onChange={handleTeamChange} />

      <InputSelect
        label="선수"
        options={playerOptions}
        value={playerId ?? undefined}
        onValueChange={handlePlayerChange}
        disabled={isDisabled}
      />

      <ScoreSelector
        options={SCORE_OPTIONS}
        rows={[
          {
            id: 'score',
            value: score,
            onChange: handleScoreChange,
          },
        ]}
      />

      {canAddAssist && (
        <>
          {showAssist ? (
            <>
              <InputSelect
                label="어시스트 선수"
                options={playerOptions.filter((option) => option.value !== playerId)}
                value={assistPlayer?.value}
                onValueChange={handleAssistPlayerChange}
                disabled={isDisabled}
              />

              <Button
                color="black"
                variant="subtle"
                size="lg"
                className="w-full gap-2 border border-neutral-200 text-neutral-400"
                onClick={handleRemoveAssist}
              >
                <CancelIcon />
                어시스트 선수 삭제
              </Button>
            </>
          ) : (
            <Button
              color="black"
              variant="subtle"
              size="lg"
              className="w-full gap-2 border border-neutral-200 text-neutral-400"
              onClick={() => setShowAssist(true)}
            >
              <AddCircleIcon />
              어시스트 선수 추가
            </Button>
          )}
        </>
      )}

      <Button
        color="black"
        size="lg"
        onClick={submit}
        loading={isPending}
        disabled={!isFormValid || isPending}
      >
        타임라인 등록
      </Button>
    </div>
  );
}
