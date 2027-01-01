'use client';

import { Header } from '~/components/layout';
import { useSport } from '~/hooks/useSport';

import { FormSection } from './form-section';

const Page = () => {
  const sportType = useSport();

  return (
    <>
      <Header title="참가 팀 생성" arrow />

      <div className="column-between h-full overflow-hidden">
        <FormSection sportType={sportType} />
      </div>
    </>
  );
};

export default Page;
