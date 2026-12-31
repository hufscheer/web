'use client';

import { toast } from '@hcc/ui';
import { useMutation, useSuspenseQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import type { TeamFormType } from '~/api';

import { teamQueries, teamMutations } from '~/api';
import { TeamForm } from '~/app/(mobile)/(private)/teams/_components/team-form';
import { useImageUpload } from '~/hooks';
import { parseHTTPError } from '~/utils/http-error';

type Props = {
  id: number;
};

export const FormSection = ({ id }: Props) => {
  const router = useRouter();
  const { uploadImage } = useImageUpload();

  const { mutateAsync } = useMutation(teamMutations.update());
  const handleSubmit = async (data: TeamFormType) => {
    let imageUrl: string;
    if (data.logoImageUrl instanceof File) {
      imageUrl = await uploadImage(data.logoImageUrl);
    } else {
      imageUrl = data.logoImageUrl;
    }

    const teamPlayers = data.teamPlayers?.map(({ playerId, jerseyNumber }) => ({
      playerId,
      jerseyNumber,
    }));

    try {
      await mutateAsync({ id, ...data, logoImageUrl: imageUrl, teamPlayers });
      toast.success('팀이 수정되었어요');
      router.back();
    } catch (error) {
      toast.error(await parseHTTPError(error, '팀 수정에 실패했어요'));
    }
  };

  const { data } = useSuspenseQuery(teamQueries.detail({ id }));

  return <TeamForm onSubmit={handleSubmit} initialData={data} isEditMode />;
};
