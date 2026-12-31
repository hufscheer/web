import type { Options, ResponsePromise } from 'ky';

import ky from 'ky';

import { toRequestError } from './errors';

const defaultOptions: Options = {
  retry: 0,
  timeout: 30000,
  credentials: 'include',
  headers: { 'Content-Type': 'application/json' },
};

const readBody = async <T>(response: ResponsePromise) => {
  const res = await response.catch(async (error: unknown) => {
    throw await toRequestError(error);
  });

  if (res.status === 204) {
    return undefined as unknown as T;
  }

  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('application/json') || ct.includes('+json')) {
    return res.json<T>();
  }
  return (await res.text()) as unknown as T;
};

export const getFetcher = (apiUrl: string, config?: Pick<Options, 'hooks'>) => {
  const {
    get,
    post,
    put,
    patch,
    delete: del,
  } = ky.create({ ...defaultOptions, ...config, prefixUrl: apiUrl });

  return {
    get: <T>(pathname: string, options?: Options) => readBody<T>(get(pathname, options)),
    post: <T>(pathname: string, options?: Options) => readBody<T>(post(pathname, options)),
    put: <T>(pathname: string, options?: Options) => readBody<T>(put(pathname, options)),
    patch: <T>(pathname: string, options?: Options) => readBody<T>(patch(pathname, options)),
    delete: <T>(pathname: string, options?: Options) => readBody<T>(del(pathname, options)),
  };
};
