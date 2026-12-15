import { VOTING_OPEN } from './time';
import { Voting } from './Voting';
import { WaitingRoom } from './waiting/WaitingRoom';

export function App() {
  return VOTING_OPEN ? <Voting /> : <WaitingRoom />;
}
