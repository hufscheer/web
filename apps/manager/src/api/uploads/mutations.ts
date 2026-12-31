import { mutationOptions } from '@tanstack/react-query';
// eslint-disable-next-line no-restricted-imports -- S3 presigned URL로 직접 올린다. fetcher의 기본 URL, 쿠키, JSON 헤더가 붙으면 안 된다
import ky from 'ky';

import { fetcher } from '../fetcher';

type GeneratePresignedUrlPayload = {
  extension: string;
};

const getGeneratePresignedUrl = ({ extension }: GeneratePresignedUrlPayload) => {
  return fetcher.get<string>('manager/aws/generate-presigned-url', { searchParams: { extension } });
};

type UploadImagePayload = {
  url: string;
  file: File;
};

const postUploadImage = async ({ url, file }: UploadImagePayload) => {
  const arrayBuffer = await file.arrayBuffer();

  return ky.put(url, {
    body: arrayBuffer,
    headers: { 'Content-Type': file.type },
  });
};

export const uploadMutations = {
  generatePresignedUrl: () => mutationOptions({ mutationFn: getGeneratePresignedUrl }),
  uploadImage: () => mutationOptions({ mutationFn: postUploadImage }),
};
