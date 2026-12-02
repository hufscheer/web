/** 기록이 정상적으로 비어 있을 때 (서버가 빈 배열을 준 경우) */
export const EMPTY_RECORD_MESSAGE = '아직 기록이 없어요';

/** 기록 조회 요청이 실패했을 때 */
export const LOAD_ERROR_MESSAGE = '기록을 불러오지 못했어요';

interface Ranker {
  playerName: string;
  ranking: number;
}

export const getTopRankerLabel = (first: Ranker, rankers: Ranker[]) => {
  const tiedCount = rankers.filter(({ ranking }) => ranking === first.ranking).length - 1;
  return tiedCount > 0 ? `${first.playerName} 외 ${tiedCount}명` : first.playerName;
};

export const formatAdmissionYear = (admissionYear: number | string | null | undefined) => {
  if (admissionYear === null || admissionYear === undefined) return '-';
  const value = String(admissionYear).trim();
  if (value === '') return '-';
  return value.length > 2 ? value.slice(-2) : value;
};

export const FALLBACK_LOGO = '/images/fallback-image.webp';

export const getLogoSrc = (logoImageUrl: string | null | undefined) =>
  logoImageUrl ? logoImageUrl : FALLBACK_LOGO;
