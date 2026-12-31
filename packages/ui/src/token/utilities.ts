// Tailwind 전용 클래스. 빌드가 tailwind.css의 @utility로 바꾼다.
export const utilities = {
  center: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  'center-y': { display: 'flex', alignItems: 'center' },
  'row-between': { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  column: { display: 'flex', flexDirection: 'column' },
  'column-center-x': { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  'column-between': {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
} as const;
