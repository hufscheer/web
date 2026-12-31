import { useMutation } from '@hcc/api-base';
// eslint-disable-next-line no-restricted-imports -- S3 presigned URL로 직접 올린다. fetcher의 기본 URL, 쿠키, JSON 헤더가 붙으면 안 된다
import ky from 'ky';

type Request = {
  url: string;
  file: File;
};

const postUploadImage = async ({ url, file }: Request) => {
  const arrayBuffer = await file.arrayBuffer();

  return ky.put(url, {
    body: arrayBuffer,
    headers: { 'Content-Type': file.type },
  });
};

export const useUploadImage = () => useMutation({ mutationFn: postUploadImage });
