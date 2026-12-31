import { useMutation } from '@tanstack/react-query';

import { fetcher } from '../fetcher';

type LoginPayload = {
  email: string;
  password: string;
};

const postLogin = (request: LoginPayload) => {
  return fetcher.post<void>('manager/login', { json: request });
};

export const useLogin = () => useMutation({ mutationFn: postLogin });
