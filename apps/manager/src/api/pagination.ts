/** 서버는 첫 페이지를 빈 커서로 받는다 */
export const toCursor = (pageParam: number) => (pageParam > 0 ? pageParam : '');

export const nextCursorOf = (lastPage: { hasNext: boolean; nextCursor: number | null }) =>
  lastPage.hasNext ? lastPage.nextCursor : null;
