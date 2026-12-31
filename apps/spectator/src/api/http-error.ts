import { HTTPError } from '@hcc/api-base';
import { toast } from '@hcc/ui';

const DEFAULT_MESSAGE = '요청에 실패했어요. 다시 시도해 주세요';
const SERVER_ERROR_MESSAGE = '서버에 문제가 있어요. 잠시 후 다시 시도해 주세요';

type ErrorMessageFn = (status: number) => string | undefined;
type FallbackMessage = string | ErrorMessageFn;

const resolveMessage = (fallback: FallbackMessage, status: number) => {
  if (typeof fallback === 'function') return fallback(status);

  return fallback;
};

export const handleHTTPError = (error: Error, message: FallbackMessage) => {
  if (error instanceof HTTPError) {
    const status = error.response.status;
    const msg = resolveMessage(message, status);

    // 5xx 응답의 message 는 사용자에게 보여 주려고 쓴 문구가 아니다
    if (status >= 500) {
      toast.error(msg ?? SERVER_ERROR_MESSAGE);
      return;
    }

    error.response
      .json<{ message?: string }>()
      .then((body) => toast.error(msg ?? body.message ?? DEFAULT_MESSAGE))
      .catch(() => toast.error(msg ?? DEFAULT_MESSAGE));
    return;
  }

  // 응답을 받지 못한 경우(네트워크 끊김·시간 초과)는 상태 코드가 없다
  toast.error(typeof message === 'string' ? message : DEFAULT_MESSAGE);
};
