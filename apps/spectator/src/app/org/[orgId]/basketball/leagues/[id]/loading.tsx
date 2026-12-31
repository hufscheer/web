import { LeagueLoading } from '~/app/org/[orgId]/_components/leagues/league-loading';
import { SPORT_TYPE } from '~/app/org/[orgId]/basketball/_constants';

const Loading = () => <LeagueLoading sport={SPORT_TYPE} />;

export default Loading;
