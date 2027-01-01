'use client';

import { toast } from '@hcc/ui';
import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import type { TeamFormType } from '~/api';

import { teamMutations } from '~/api';
import { TeamForm } from '~/app/(mobile)/(private)/teams/_components/team-form';
import { useImageUpload } from '~/hooks';
import { useSport } from '~/hooks/useSport';
import { parseHTTPError } from '~/utils/http-error';

export function FormSection() {
  const sport = useSport();
  const router = useRouter();
  const { mutateAsync: createTeam } = useMutation(teamMutations.create());
  const { uploadImage } = useImageUpload();

  const handleSubmit = async (data: TeamFormType) => {
    try {
      let imageUrl: string;
      if (data.logoImageUrl instanceof File) {
        imageUrl = await uploadImage(data.logoImageUrl);
      } else {
        imageUrl = data.logoImageUrl;
      }

      await createTeam({ ...data, logoImageUrl: imageUrl });
      toast.success('팀이 생성되었어요');
      router.back();
    } catch (error) {
      toast.error(parseHTTPError(error, '팀 생성에 실패했어요'));
    }
  };

  return <TeamForm onSubmit={handleSubmit} initialData={{ sportType: sport }} />;
}
