import type { Options, ResponsePromise } from 'ky';

import ky, { HTTPError } from 'ky';

type KyHooks = NonNullable<Options['hooks']>;

const defaultOption: Options = {
  retry: 0,
  timeout: 30000,
  credentials: 'include',
  throwHttpErrors: true,
};

const defaultHeaders = new Headers({ 'Content-Type': 'application/json' });

// ky의 headers는 undefined 값을 허용하지만 new Headers()는 이를 문자열 'undefined'로 바꾼다
export interface FetcherConfig extends Omit<Options, 'headers'> {
  headers?: HeadersInit;
}

const mergeHeaders = (headers?: HeadersInit) => {
  const mergedHeaders = new Headers(defaultHeaders);

  if (headers) {
    new Headers(headers).forEach((value, key) => {
      mergedHeaders.set(key, value);
    });
  }

  return mergedHeaders;
};

const mergeHooks = (hooks: KyHooks = {}): KyHooks => ({
  beforeRequest: [...(hooks.beforeRequest ?? [])],
  beforeRetry: [...(hooks.beforeRetry ?? [])],
  beforeError: [...(hooks.beforeError ?? [])],
  afterResponse: [...(hooks.afterResponse ?? [])],
});

export const getInstance = (apiUrl?: string, config: FetcherConfig = {}) => {
  const { headers, hooks, ...options } = config;

  return ky.create({
    ...defaultOption,
    ...options,
    prefixUrl: apiUrl,
    headers: mergeHeaders(headers),
    hooks: mergeHooks(hooks),
  });
};

/**
 * 연결 끊김이나 시간 초과로 응답을 받지 못했다.
 * fetch 는 이때 TypeError 를 던져 코드 버그와 구분되지 않는다. 요청한 곳만 알 수 있어 여기서 바꾼다.
 */
export class NetworkError extends Error {
  override name = 'NetworkError';
}

const toNetworkError = (error: unknown) => {
  const hasResponse = error instanceof HTTPError;
  const isAborted = error instanceof DOMException && error.name === 'AbortError';

  return hasResponse || isAborted
    ? error
    : new NetworkError('응답을 받지 못했습니다.', { cause: error });
};

export async function resultify<T>(response: ResponsePromise) {
  const res = await response.catch((error: unknown) => {
    throw toNetworkError(error);
  });

  if (res.status === 204) {
    return undefined as unknown as T;
  }

  const ct = res.headers.get('content-type') ?? '';
  if (ct.includes('application/json') || ct.includes('+json')) {
    return res.json<T>();
  }
  return (await res.text()) as unknown as T;
}
export const getFetcher = (apiUrl: string, config?: FetcherConfig) => {
  const { get, post, put, patch, delete: del } = getInstance(apiUrl, config);

  return {
    get: <T>(pathname: string, options?: Options) => resultify<T>(get(pathname, options)),
    post: <T>(pathname: string, options?: Options) => resultify<T>(post(pathname, options)),
    put: <T>(pathname: string, options?: Options) => resultify<T>(put(pathname, options)),
    patch: <T>(pathname: string, options?: Options) => resultify<T>(patch(pathname, options)),
    delete: <T>(pathname: string, options?: Options) => resultify<T>(del(pathname, options)),
  };
};
