'use client';

import { useState } from 'react';

import type { RecordFormProps } from '../types';

import { CheckField } from '../fields';
import { SubstituteForm } from './substitute-form';

export const BasketballSubstituteForm = (props: RecordFormProps) => {
  const [isFoulOut, setIsFoulOut] = useState(false);

  return (
    <SubstituteForm {...props} type="BASKETBALL_REPLACEMENT" isFoulOut={isFoulOut}>
      <CheckField text="5반칙 퇴장으로 교체" checked={isFoulOut} onChange={setIsFoulOut} />
    </SubstituteForm>
  );
};
