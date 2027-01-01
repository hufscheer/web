import { redirect } from 'next/navigation';

import { routes } from '~/constants/routes';
import { DEFAULT_SPORT } from '~/constants/sports';

const Page = () => {
  redirect(`/${routes.teams_sport(DEFAULT_SPORT)}`);
};

export default Page;
