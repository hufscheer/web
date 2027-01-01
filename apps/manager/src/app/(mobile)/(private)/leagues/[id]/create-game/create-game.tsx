'use client';

import { Spinner } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { FormProvider } from 'react-hook-form';

import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { SwitchCase } from '~/components/feature';

import { StepProgress } from '../_components/step-progress';
import { BasicInfoStep } from './_components/basic-infos';
import { LineupStep } from './_components/lineups';
import { VideoStep } from './_components/videos';
import { STEPS } from './constants';
import { useCreateGameForm } from './use-create-game-form';

type Props = {
  leagueId: number;
};

export const CreateGame = ({ leagueId }: Props) => {
  const { form, step, goNext, goPrev, submit } = useCreateGameForm({ leagueId });

  return (
    <FormProvider {...form}>
      <form className="flex h-full w-full flex-col bg-white p-5" onSubmit={submit}>
        <StepProgress currentStep={step} totalSteps={STEPS.length} steps={[...STEPS]} />

        <div className="mt-6 flex-1 overflow-hidden">
          <SwitchCase
            value={step}
            caseBy={{
              0: (
                <QueryErrorBoundary message="경기 정보를 불러오지 못했어요.">
                  <Suspense fallback={<Spinner className="self-center" />} clientOnly>
                    <BasicInfoStep leagueId={leagueId} onNext={goNext} onSubmit={submit} />
                  </Suspense>
                </QueryErrorBoundary>
              ),
              1: (
                <QueryErrorBoundary message="라인업 정보를 불러오지 못했어요.">
                  <Suspense fallback={<Spinner className="self-center" />} clientOnly>
                    <LineupStep
                      leagueId={leagueId}
                      onNext={goNext}
                      onPrevious={goPrev}
                      onSubmit={submit}
                    />
                  </Suspense>
                </QueryErrorBoundary>
              ),
              2: <VideoStep onPrevious={goPrev} />,
            }}
          />
        </div>
      </form>
    </FormProvider>
  );
};
