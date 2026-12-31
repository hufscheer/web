'use client';

import { toast } from '@hcc/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { type PlayerFormType, playerMutations } from '~/api';
import { parseHTTPError } from '~/utils/http-error';

import { PlayerForm } from '../_components/player-form';

export const FormSection = () => {
  const router = useRouter();

  const { mutateAsync } = useMutation(playerMutations.create());
  const handleSubmit = async (data: PlayerFormType) => {
    try {
      await mutateAsync(data);
      toast.success('선수가 생성되었어요');
      router.back();
    } catch (error) {
      toast.error(await parseHTTPError(error, '선수 생성에 실패했어요'));
    }
  };

  return <PlayerForm className="p-5" onSubmit={handleSubmit} />;
};
