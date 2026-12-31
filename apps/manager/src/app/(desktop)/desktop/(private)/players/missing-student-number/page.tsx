import { QueryBoundary } from '~/app/(desktop)/_components/query-boundary';

import MissingStudentNumberClient from './_components/missing-student-number-client';

const MissingStudentNumberPage = () => (
  <QueryBoundary>
    <MissingStudentNumberClient />
  </QueryBoundary>
);

export default MissingStudentNumberPage;
