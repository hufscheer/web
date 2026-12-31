import { HTTPError as KyHTTPError } from 'ky';

/**
 * 연결 끊김이나 시간 초과로 응답을 받지 못했다.
 * fetch 는 이때 TypeError 를 던져 코드 버그와 구분되지 않는다. 요청한 곳만 알 수 있어 fetcher 가 바꾼다.
 */
export class NetworkError extends Error {
  override name = 'NetworkError';
}

/** 서버가 실패로 응답했다. 상태 코드는 `response.status`에 있다. */
export class HTTPError extends KyHTTPError {
  /** 화면에 그대로 보여 줘도 되는 서버 문구 */
  readonly userMessage?: string;

  constructor({ response, request, options }: KyHTTPError, userMessage?: string) {
    super(response, request, options);
    this.userMessage = userMessage;
  }
}

const readUserMessage = async (response: Response) => {
  const body: unknown = await response.json().catch(() => null);
  if (typeof body !== 'object' || body === null) return undefined;

  const { displayMessage, message } = body as Record<string, unknown>;
  if (typeof displayMessage === 'string' && displayMessage) return displayMessage;

  // 5xx 의 message 는 내부 오류 문구일 수 있다
  const isSafe = response.status < 500 && typeof message === 'string' && message;
  return isSafe ? message : undefined;
};

/** fetcher 가 던지는 오류를 NetworkError 와 HTTPError 로 맞춘다. 취소한 요청은 그대로 둔다. */
export const toRequestError = async (error: unknown) => {
  if (error instanceof KyHTTPError) {
    return new HTTPError(error, await readUserMessage(error.response));
  }
  if (error instanceof DOMException && error.name === 'AbortError') return error;

  return new NetworkError('응답을 받지 못했습니다.', { cause: error });
};
