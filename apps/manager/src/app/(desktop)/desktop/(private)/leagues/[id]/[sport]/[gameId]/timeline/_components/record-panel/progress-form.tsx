'use client';

import { useMutation } from '@tanstack/react-query';

import type { ProgressAvailableAction } from '~/api';

import { timelineMutations } from '~/api';
import { Button } from '~/app/(desktop)/_components/ui/button';
import { recordCopy } from '~/app/(desktop)/_utils/convert';

import type { RecordContext, RecordFormProps } from './types';

const getEmptyText = ({ progressActions, hasProgressError }: RecordContext) => {
  if (progressActions) return '지금 기록할 수 있는 진행이 없어요.';
  if (hasProgressError) return '진행 목록을 불러오지 못했어요. 잠시 후 다시 불러올게요.';
  return '진행 목록을 불러오는 중…';
};

export const ProgressForm = ({ active, context }: RecordFormProps) => {
  const { mutateAsync: createProgress } = useMutation(timelineMutations.createProgress());
  const { base, progressActions = [], saving, save, addRecord } = context;

  const handleClick = ({ quarter, gameProgressType, displayName }: ProgressAvailableAction) =>
    save(
      () => createProgress({ ...base, recordedQuarter: quarter, gameProgressType }),
      () =>
        addRecord({
          type: 'GAME_PROGRESS',
          recordedAt: 0,
          gameTeamId: 0,
          ...recordCopy({
            type: 'GAME_PROGRESS',
            sportType: base.sportType,
            progressTitle: displayName,
          }),
        }),
      `${displayName} 기록했어요`,
    );

  if (!active) return null;

  return (
    <div className="flex flex-col gap-1.5">
      {progressActions.length === 0 && (
        <p className="text-t7 rounded-[var(--radius-control)] border border-[var(--color-greyscale-50)] px-3 py-4 text-center text-[var(--color-neutral-400)]">
          {getEmptyText(context)}
        </p>
      )}

      {progressActions.map((action) => (
        <Button
          key={`${action.quarter}-${action.gameProgressType}`}
          size="md"
          color={action.gameProgressType === 'GAME_END' ? 'danger' : 'black'}
          variant="outline"
          disabled={saving}
          onClick={() => handleClick(action)}
        >
          {action.displayName}
        </Button>
      ))}
    </div>
  );
};
