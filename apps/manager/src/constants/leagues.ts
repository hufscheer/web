export const roundOptions = [
  { value: '100', label: '예선', round: 100 },
  { value: '16', label: '16강', round: 16 },
  { value: '8', label: '8강', round: 8 },
  { value: '4', label: '준결승', round: 4 },
  { value: '2', label: '결승', round: 2 },
] as const;

export const getRoundOptions = (includeThirdPlaceMatch = false) => {
  const options = roundOptions.map(({ value, label, round }) => ({ value, label, round }));

  if (!includeThirdPlaceMatch) return options;

  const finalIndex = options.findIndex((item) => item.round === 2);
  const thirdPlaceMatchOption = { value: 'thirdPlaceMatch', label: '3,4위전', round: 2 };

  return finalIndex === -1
    ? [...options, thirdPlaceMatchOption]
    : [...options.slice(0, finalIndex), thirdPlaceMatchOption, ...options.slice(finalIndex)];
};

export const getRoundLabel = (round: number) =>
  roundOptions.find((option) => option.round === round)?.label ?? `${round}강`;

export const stateOptions = {
  PLAYING: '진행 중',
  SCHEDULED: '시작 전',
  FINISHED: '종료',
} as const;
