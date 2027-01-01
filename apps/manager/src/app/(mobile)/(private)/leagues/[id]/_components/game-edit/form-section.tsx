'use client';

import { Button, Input, Spinner, Typography, toast } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import {
  useMutation,
  usePrefetchQuery,
  useSuspenseQueries,
  useSuspenseQuery,
} from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Controller, FormProvider, useForm, useFormContext } from 'react-hook-form';
import { twMerge } from 'tailwind-merge';

import { type GameUpdateFormType, gameQueries, leagueQueries, gameMutations } from '~/api';
import { PageSpinner } from '~/app/(mobile)/(private)/_components/page-spinner';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { InputSelect } from '~/components/ui/input-select';
import { getRoundOptions } from '~/constants/leagues';
import { handleFormError } from '~/utils/form-util';

import { StepProgress } from '../step-progress';
import { GameLineupEditSection } from './game-lineup-edit-section';

type Props = {
  leagueId: number;
  gameId: number;
};

const STEPS = [
  { id: 'basic', title: '경기 정보' },
  { id: 'lineup', title: '라인업' },
  { id: 'video', title: '경기 영상' },
] as const;

type BasicStepProps = {
  leagueId: number;
  gameId: number;
  onNext: () => void;
};

const GameEditBasicStep = ({ leagueId, gameId, onNext }: BasicStepProps) => {
  const { register, watch, setValue, control } = useFormContext<GameUpdateFormType>();
  const [{ data: league }, { data: game }] = useSuspenseQueries({
    queries: [leagueQueries.detail({ leagueId }), gameQueries.detail({ gameId })],
  });
  const isThirdPlaceMatchEnabled = league.thirdPlaceMatchEnabled === true;

  const [name, round, startTime] = watch(['name', 'round', 'startTime']);
  const thirdPlaceMatch = watch('thirdPlaceMatch');

  const isValid = Boolean(name?.trim() && round && startTime);

  const roundOptions_ = getRoundOptions(league.sportType, isThirdPlaceMatchEnabled)
    .filter((item) => league.maxRound >= item.round)
    .map((item) => ({ value: item.value.toString(), label: item.label }));

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <Typography weight="semibold">경기 정보</Typography>

        <div className="mt-4 column gap-3">
          <Input
            {...register('name', { required: '명칭은 필수 입력값이에요.' })}
            size="lg"
            type="text"
            placeholder="명칭"
          />

          <Controller
            name="round"
            control={control}
            render={({ field }) => (
              <InputSelect
                label="라운드"
                options={roundOptions_}
                value={thirdPlaceMatch ? 'thirdPlaceMatch' : field.value?.toString()}
                onValueChange={(value) => {
                  const isThirdPlaceMatch = value === 'thirdPlaceMatch';
                  field.onChange(isThirdPlaceMatch ? 2 : Number(value));
                  setValue('thirdPlaceMatch', isThirdPlaceMatch);
                }}
              />
            )}
          />

          <Input
            {...register('startTime', { required: '시작 일시는 필수 입력값이에요.' })}
            size="lg"
            type="datetime-local"
            placeholder="시작 일시"
            required
          />

          {/*
            참가 팀은 읽기 전용이다. 경기 수정 API 는 name·round·startTime·videoId·
            thirdPlaceMatch 만 받고 팀은 안 받는다. 고를 수 있게 두면 저장이 안 되는 값을
            고르게 하는 셈이라, 생성 화면과 자리는 맞추되 못 바꾸는 걸 드러낸다.
            팀을 바꿔야 하면 경기를 지우고 다시 만들어야 한다.
          */}
          <div className="flex gap-3">
            <Input
              className="flex-1"
              size="lg"
              type="text"
              placeholder="참가 팀 1"
              value={game.gameTeams?.[0]?.gameTeamName ?? '-'}
              readOnly
              disabled
            />
            <Input
              className="flex-1"
              size="lg"
              type="text"
              placeholder="참가 팀 2"
              value={game.gameTeams?.[1]?.gameTeamName ?? '-'}
              readOnly
              disabled
            />
          </div>
        </div>
      </div>

      <div className="flex-shrink-0 border-t border-gray-200 bg-white pt-4">
        <Button
          type="button"
          className="w-full"
          size="lg"
          color="black"
          onClick={onNext}
          disabled={!isValid}
        >
          다음 단계
        </Button>
      </div>
    </div>
  );
};

type VideoStepProps = {
  onPrevious: () => void;
  onSubmit: () => void;
};

const GameEditVideoStep = ({ onPrevious, onSubmit }: VideoStepProps) => {
  const { register } = useFormContext<GameUpdateFormType>();

  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto">
        <Typography weight="semibold">영상</Typography>

        <div className="mt-4 column gap-3">
          <Input size="lg" type="text" placeholder="영상 URL" {...register('videoId')} />
        </div>
      </div>

      <div className={twMerge('flex-shrink-0 border-t border-gray-200 bg-white pt-4')}>
        <div className="flex gap-3">
          <Button
            type="button"
            className="flex-1"
            size="lg"
            color="primary"
            variant="ghost"
            onClick={onPrevious}
          >
            이전 단계
          </Button>
          <Button type="button" className="flex-1" size="lg" color="black" onClick={onSubmit}>
            경기 수정
          </Button>
        </div>
      </div>
    </div>
  );
};

const FormSectionInner = ({ leagueId, gameId }: Props) => {
  const router = useRouter();
  // 첫 단계(GameEditBasicStep)가 쓸 대회를 경기와 함께 받는다
  usePrefetchQuery(leagueQueries.detail({ leagueId }));
  const { data } = useSuspenseQuery(gameQueries.detail({ gameId }));

  const [step, setStep] = useState<0 | 1 | 2>(0);

  const form = useForm<GameUpdateFormType>({
    defaultValues: {
      name: data.gameName,
      round: data.round,
      thirdPlaceMatch: data.thirdPlaceMatch === true,
      quarter: data.gameQuarter.key,
      state: data.state,
      startTime: data.startTime,
      //videoId: data.videoId,
    },
  });

  const { mutate } = useMutation(gameMutations.update());

  const handleFormSubmit = (formData: GameUpdateFormType) => {
    if (step !== 2) {
      toast.warning('모든 단계를 완료해야 경기 수정이 가능해요');
      return;
    }

    mutate(
      { ...formData, leagueId, gameId },
      {
        onSuccess: () => {
          toast.success('경기가 수정되었어요');
          router.back();
        },
        onError: (error) => {
          console.error(`[manager/leagues/${leagueId}]`, error);
          toast.error('경기 수정에 실패했어요. 잠시 후 다시 시도해주세요.');
        },
      },
    );
  };

  return (
    <FormProvider {...form}>
      <form
        className="flex h-full w-full flex-col bg-white p-4"
        onSubmit={form.handleSubmit(handleFormSubmit, handleFormError)}
      >
        <StepProgress
          currentStep={step}
          totalSteps={STEPS.length}
          steps={STEPS.map((s) => s.title)}
        />

        <div className="mt-6 flex-1 overflow-hidden">
          {step === 0 && (
            <QueryErrorBoundary message="경기 정보를 불러오지 못했어요.">
              <Suspense fallback={<Spinner className="self-center" />} clientOnly>
                <GameEditBasicStep leagueId={leagueId} gameId={gameId} onNext={() => setStep(1)} />
              </Suspense>
            </QueryErrorBoundary>
          )}

          {step === 1 && (
            <GameLineupEditSection
              gameId={gameId}
              leagueId={leagueId}
              onNext={() => setStep(2)}
              onPrevious={() => setStep(0)}
            />
          )}

          {step === 2 && (
            <GameEditVideoStep
              onPrevious={() => setStep(1)}
              onSubmit={form.handleSubmit(handleFormSubmit, handleFormError)}
            />
          )}
        </div>
      </form>
    </FormProvider>
  );
};

export const FormSection = ({ leagueId, gameId }: Props) => {
  return (
    <QueryErrorBoundary message="경기 정보를 불러오지 못했어요.">
      <Suspense clientOnly fallback={<PageSpinner />}>
        <FormSectionInner leagueId={leagueId} gameId={gameId} />
      </Suspense>
    </QueryErrorBoundary>
  );
};
