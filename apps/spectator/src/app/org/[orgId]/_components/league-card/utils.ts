interface Ranker {
  playerName: string;
  ranking: number;
}

/** 공동 1위가 있으면 "한민서 외 1명" 처럼 첫 번째 선수 + 나머지 인원 수로 묶는다. */
export const getTopRankerLabel = (rankers: Ranker[]) => {
  const [first] = rankers;
  if (!first) return null;

  const tiedCount = rankers.filter(({ ranking }) => ranking === first.ranking).length - 1;
  return tiedCount > 0 ? `${first.playerName} 외 ${tiedCount}명` : first.playerName;
};

/** 서버가 "23" 같은 두 자리 문자열 또는 2023 같은 숫자로 내려줄 수 있어 끝 두 자리만 쓴다. */
export const formatAdmissionYear = (admissionYear: number | string | null | undefined) => {
  if (admissionYear === null || admissionYear === undefined) return '-';
  const value = String(admissionYear).trim();
  if (value === '') return '-';
  return value.length > 2 ? value.slice(-2) : value;
};

export const FALLBACK_LOGO = '/images/fallback-image.webp';

/** 로고가 없는 팀은 null 또는 빈 문자열이 올 수 있다. */
export const getLogoSrc = (logoImageUrl: string | null | undefined) =>
  logoImageUrl ? logoImageUrl : FALLBACK_LOGO;
