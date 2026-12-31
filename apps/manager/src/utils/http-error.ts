import { HTTPError } from '@hcc/api-base';

const SERVER_ERROR_MESSAGE = '서버에 문제가 있어요. 잠시 후 다시 시도해 주세요.';

/** 화면에 그대로 보여도 되는 문구를 담은 에러. 그 밖의 에러는 대체 문구로 바꾼다 */
export class UserFacingError extends Error {}

export const parseHTTPError = (error: unknown, fallback: string) => {
  if (error instanceof HTTPError) {
    if (error.userMessage) return error.userMessage;
    return error.response.status >= 500 ? SERVER_ERROR_MESSAGE : fallback;
  }
  if (error instanceof UserFacingError) return error.message;
  return fallback;
};
