import { HTTPError } from '@hcc/api-base';

const SERVER_ERROR_MESSAGE = '서버에 문제가 있어요. 잠시 후 다시 시도해 주세요.';

/** 화면에 그대로 보여도 되는 문구를 담은 에러. 그 밖의 에러는 대체 문구로 바꾼다 */
export class UserFacingError extends Error {}

export const parseHTTPError = async (error: unknown, fallback: string): Promise<string> => {
  if (error instanceof HTTPError) {
    // 5xx 응답의 message 는 사용자에게 보여 주려고 쓴 문구가 아니다
    if (error.response.status >= 500) return SERVER_ERROR_MESSAGE;

    const body = await error.response
      .json<{ message?: string }>()
      .catch((): { message?: string } => ({}));
    return body.message || fallback;
  }
  if (error instanceof UserFacingError) return error.message;
  return fallback;
};
