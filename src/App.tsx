import { useState } from 'react';
import { Game } from './components/Game';
import { SetupScreen } from './components/SetupScreen';
import { ShareView } from './components/ShareView';
import { useSavedState } from './hooks/useSavedState';
import { readShareFromSearch } from './logic/share';
import { useAccount } from './sync/useAccount';
import { ThemeProvider } from './themes/ThemeProvider';
import type { SavedData } from './logic/storage';

export function App() {
  const [data, setData] = useSavedState();
  return (
    <ThemeProvider id={data.theme}>
      <Screens data={data} setData={setData} />
    </ThemeProvider>
  );
}

interface ScreensProps {
  data: SavedData;
  setData: (fn: (d: SavedData) => SavedData) => void;
}

function Screens({ data, setData }: ScreensProps) {
  // Optional account sync; does nothing (and loads nothing) for players who never sign in.
  const account = useAccount(data, setData);
  const [shared, setShared] = useState(() => readShareFromSearch(window.location.search));
  const [editingSetup, setEditingSetup] = useState(false);

  if (shared) {
    return (
      <ShareView
        split={shared}
        onPlay={() => {
          window.history.replaceState(null, '', import.meta.env.BASE_URL);
          setShared(null);
        }}
      />
    );
  }

  if (!data.setupDone || editingSetup) {
    const hasChips = Object.values(data.game.pools).some((l) => l.length > 0);
    return (
      <SetupScreen
        initial={data.setup}
        hasChips={hasChips}
        onCancel={data.setupDone ? () => setEditingSetup(false) : undefined}
        onSave={(setup) => {
          setData((d) => ({ ...d, setup, setupDone: true }));
          setEditingSetup(false);
        }}
      />
    );
  }

  return (
    <Game
      data={data}
      update={setData}
      account={account}
      onEditSetup={() => setEditingSetup(true)}
    />
  );
}
