import { ApiKeyGate } from './components/ApiKeyGate';
import { MainDashboard } from './components/MainDashboard';

export default function App() {
  return (
    <ApiKeyGate>
      <MainDashboard />
    </ApiKeyGate>
  );
}

