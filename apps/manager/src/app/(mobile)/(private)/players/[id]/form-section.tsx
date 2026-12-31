'use client';

import { toast } from '@hcc/ui';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { type PlayerFormType, playerQueries, playerMutations } from '~/api';
import { parseHTTPError } from '~/utils/http-error';

import { PlayerForm } from '../_components/player-form';

type Props = {
  id: number;
};

export const FormSection = ({ id }: Props) => {
  const router = useRouter();

  const { mutateAsync } = useMutation(playerMutations.update());
  const handleSubmit = async (data: PlayerFormType) => {
    try {
      await mutateAsync({ id, ...data });
      toast.success('선수가 수정되었어요');
      router.back();
    } catch (error) {
      toast.error(await parseHTTPError(error, '선수 수정에 실패했어요'));
    }
  };

  const { data } = useSuspenseQuery(playerQueries.detail({ id }));

  return <PlayerForm className="p-5" onSubmit={handleSubmit} initialData={data} />;
};
