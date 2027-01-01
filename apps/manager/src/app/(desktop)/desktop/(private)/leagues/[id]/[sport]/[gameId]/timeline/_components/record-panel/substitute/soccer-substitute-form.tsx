import type { RecordFormProps } from '../types';

import { SubstituteForm } from './substitute-form';

export const SoccerSubstituteForm = (props: RecordFormProps) => (
  <SubstituteForm {...props} type="SOCCER_REPLACEMENT" isFoulOut={false} />
);
