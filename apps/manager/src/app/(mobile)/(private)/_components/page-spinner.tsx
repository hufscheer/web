import { LoadingRegion, Spinner } from '@hcc/ui';

export const PageSpinner = () => (
  <LoadingRegion className="center p-5">
    <Spinner aria-hidden size="lg" color="neutral" />
  </LoadingRegion>
);
