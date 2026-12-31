import type { IconProps } from '~/types';

import Icon from '~/icon';

const OUTLINE_PATH =
  'M1.326 15L15.674 15C16.266 15 16.638 14.361 16.346 13.846L9.172 1.187C8.876 0.664 8.124 0.664 7.828 1.187L0.654 13.846C0.362 14.361 0.734 15 1.326 15Z';
const SIGN_PATH =
  'M1.326 15L15.674 15C16.266 15 16.638 14.361 16.346 13.846L9.172 1.187C8.876 0.664 8.124 0.664 7.828 1.187L0.654 13.846C0.362 14.361 0.734 15 1.326 15ZM8.502 12.632L8.498 12.632C8.073 12.632 7.727 12.286 7.727 11.86L7.727 11.824C7.727 11.398 8.073 11.053 8.498 11.053L8.502 11.053C8.927 11.053 9.273 11.398 9.273 11.824L9.273 11.86C9.273 12.286 8.927 12.632 8.502 12.632ZM8.502 9.474L8.498 9.474C8.073 9.474 7.727 9.128 7.727 8.702L7.727 7.087C7.727 6.661 8.073 6.316 8.498 6.316L8.502 6.316C8.927 6.316 9.273 6.661 9.273 7.087L9.273 8.702C9.273 9.128 8.927 9.474 8.502 9.474Z';

/** 노랑은 어둡게 하면 갈색으로 보이므로, 흰 배경과의 대비는 뒤에 깐 짙은 테두리와 느낌표가 맡는다 */
export const FoulIcon = (props: IconProps) => {
  return (
    <Icon color="#FFDF2A" {...props}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
        <g transform="translate(2.2 3.3) scale(1.1529)">
          <path
            d={OUTLINE_PATH}
            color="#3D2E00"
            fill="currentColor"
            stroke="currentColor"
            strokeWidth="2.082"
            strokeLinejoin="round"
          />
          <path d={SIGN_PATH} fill="currentColor" />
        </g>
      </svg>
    </Icon>
  );
};

FoulIcon.displayName = 'FoulIcon';

/** 테두리와 느낌표 표지가 모두 글자 색을 따른다 */
export const FoulMonoIcon = (props: IconProps) => {
  return (
    <Icon {...props}>
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none">
        <g transform="translate(2.2 3.3) scale(1.1529)">
          <path d={OUTLINE_PATH} stroke="currentColor" strokeWidth="2.082" strokeLinejoin="round" />
          <path d={SIGN_PATH} fill="currentColor" />
        </g>
      </svg>
    </Icon>
  );
};

FoulMonoIcon.displayName = 'FoulMonoIcon';
