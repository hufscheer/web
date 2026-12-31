import type { CSSProperties } from 'react';

import { CheckCircleFillIcon, ErrorFillIcon } from '@hcc/icons';
import { Toaster as BaseToaster, toast } from 'sonner';

import { tokens } from '../_styles/globals.css';
import styles from './Toast.module.css';

export const Toaster = () => {
  return (
    <BaseToaster
      position="bottom-center"
      toastOptions={{
        className: styles.toast,
        style: {
          '--normal-text': tokens.color.white,
          '--normal-bg': tokens.color.toast,
        } as CSSProperties,
      }}
      icons={{
        success: <CheckCircleFillIcon size={26} style={{ color: tokens.color.green[600] }} />,
        error: <ErrorFillIcon size={26} style={{ color: tokens.color.danger[600] }} />,
      }}
    />
  );
};

export { toast };
