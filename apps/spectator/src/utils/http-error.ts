import { HTTPError } from '@hcc/api-base';
import { toast } from '@hcc/ui';

const DEFAULT_MESSAGE = '요청에 실패했어요. 다시 시도해 주세요';
const SERVER_ERROR_MESSAGE = '서버에 문제가 있어요. 잠시 후 다시 시도해 주세요';

type ErrorMessageFn = (status: number) => string | undefined;

export const handleHTTPError = (error: Error, message: string | ErrorMessageFn) => {
  if (error instanceof HTTPError) {
    const { status } = error.response;
    const screenMessage = typeof message === 'function' ? message(status) : message;
    const defaultMessage = status >= 500 ? SERVER_ERROR_MESSAGE : DEFAULT_MESSAGE;

    toast.error(screenMessage ?? error.userMessage ?? defaultMessage);
    return;
  }

  // 응답을 받지 못한 경우(네트워크 끊김·시간 초과)는 상태 코드가 없다
  toast.error(typeof message === 'string' ? message : DEFAULT_MESSAGE);
};
