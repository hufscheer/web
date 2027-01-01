import { CheckCircleIcon, DeleteForeverIcon, FilterHdrIcon, AddIcon } from '@hcc/icons';
import { Button, Input, LEGACY_Select, LoadingRegion, Skeleton, Typography } from '@hcc/ui';
import { Suspense } from '@suspensive/react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { useRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { twMerge } from 'tailwind-merge';

import type { TeamFormType } from '~/api';

import { teamQueries } from '~/api';
import { QueryErrorBoundary } from '~/app/(mobile)/(private)/_components/query-error-boundary';
import { ImageUploader } from '~/components/ui';
import { colorPalette } from '~/constants/teams';

type Props = {
  onNext: () => void;
};

export const TeamBasicInfoStep = ({ onNext }: Props) => {
  const { register, control, watch } = useFormContext<TeamFormType>();
  const colorInputRef = useRef<HTMLInputElement>(null);

  const isValid = Boolean(watch('name').trim() && watch('unit').trim() && watch('teamColor'));
  const defaultPalette = [...colorPalette];
  return (
    <div className="column h-full min-h-0">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <Typography weight="semibold">팀 정보</Typography>

        <div className="mt-4 column gap-3">
          <Controller
            name="logoImageUrl"
            control={control}
            render={({ field }) => {
              return (
                <div className="flex w-full justify-between rounded-lg border border-neutral-100 p-4">
                  <ImageUploader onChange={(file) => field.onChange(file)}>
                    {(src) => (
                      <span className="relative center h-20 w-20 cursor-pointer overflow-hidden rounded-lg bg-neutral-50">
                        <FilterHdrIcon size={40} />

                        <span
                          className="absolute inset-0 h-20 w-20 bg-cover bg-center"
                          style={{
                            backgroundImage: `url(${
                              typeof field.value === 'string' ? `"${field.value}"` : src
                            })`,
                          }}
                        />
                      </span>
                    )}
                  </ImageUploader>
                  <button
                    className="center-y h-fit cursor-pointer gap-1 rounded-sm bg-[var(--color-danger-600)] p-1 text-white"
                    type="button"
                    onClick={() => field.onChange('')}
                  >
                    <DeleteForeverIcon size={16} />
                    <Typography fontSize={12} weight="medium" asChild>
                      <span>이미지 삭제</span>
                    </Typography>
                  </button>
                </div>
              );
            }}
          />

          <Input
            {...register('name', { required: '이름은 필수 입력값이에요.' })}
            size="lg"
            type="text"
            placeholder="팀 이름"
          />

          <QueryErrorBoundary message="소속 목록을 불러오지 못했어요.">
            <Suspense
              clientOnly
              fallback={
                <LoadingRegion>
                  <Skeleton className="h-[52px] w-full p-0" />
                </LoadingRegion>
              }
            >
              <UnitSelect />
            </Suspense>
          </QueryErrorBoundary>
        </div>

        <Typography className="mt-4 mb-2" weight="semibold">
          팀 색상
        </Typography>

        <Controller
          name="teamColor"
          control={control}
          rules={{ required: '팀 색상을 선택해주세요' }}
          render={({ field: { value, onChange } }) => (
            <div className="grid grid-cols-4 gap-3">
              {colorPalette.map((c) => {
                const selected = value === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChange(c)}
                    aria-pressed={selected}
                    aria-label={`색상 ${c}`}
                    className={twMerge(
                      'relative flex aspect-square w-full cursor-pointer items-center justify-center rounded-lg transition-all duration-150',
                      selected ? 'ring-2 ring-black/60 ring-offset-0' : 'ring-0',
                    )}
                    style={{ backgroundColor: c }}
                  >
                    {selected && <CheckCircleIcon size={32} className="text-black/60" />}
                  </button>
                );
              })}
              {(() => {
                const isCustomColor =
                  Boolean(value) && !(defaultPalette as string[]).includes(value as string);
                return (
                  <div className="relative aspect-square w-full">
                    <button
                      type="button"
                      onClick={() => colorInputRef.current?.click()}
                      className={twMerge(
                        'flex h-full w-full cursor-pointer items-center justify-center rounded-lg border-2 transition-all',
                        isCustomColor
                          ? 'border-none ring-2 ring-black/60'
                          : 'border-neutral-200 bg-white',
                      )}
                      style={{
                        backgroundColor: isCustomColor ? value : undefined,
                      }}
                    >
                      {isCustomColor ? (
                        <CheckCircleIcon size={32} className="text-black/60" />
                      ) : (
                        <AddIcon size={24} className="text-neutral-400" />
                      )}
                    </button>
                    <input
                      ref={colorInputRef}
                      type="color"
                      className="invisible absolute inset-0"
                      onChange={(e) => onChange(e.target.value)}
                    />
                  </div>
                );
              })()}
            </div>
          )}
        />
      </div>

      <div className="shrink-0 bg-white py-5">
        <Button
          type="button"
          className="w-full"
          size="lg"
          variant="subtle"
          onClick={onNext}
          disabled={!isValid}
        >
          다음 단계
        </Button>
      </div>
    </div>
  );
};

const UnitSelect = () => {
  const { register, watch } = useFormContext<TeamFormType>();
  const { data: units } = useSuspenseQuery(teamQueries.units({ sportType: watch('sportType') }));

  return (
    <LEGACY_Select
      {...register('unit', { required: '소속은 필수 입력값이에요.' })}
      size="lg"
      placeholder="소속"
      required
    >
      {units.map((unit) => (
        <option key={unit.id} value={unit.unitName}>
          {unit.unitName}
        </option>
      ))}
    </LEGACY_Select>
  );
};
