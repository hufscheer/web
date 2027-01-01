import { LoadingRegion, Spinner } from '@hcc/ui';

export const TabSpinner = () => (
  <LoadingRegion className="center flex-1 p-5">
    <Spinner aria-hidden size="lg" color="neutral" />
  </LoadingRegion>
);
