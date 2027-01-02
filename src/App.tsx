import { useState } from 'react';
import { Couples } from './components/Couples';
import { Game } from './components/Game';
import { SetupScreen } from './components/SetupScreen';
import { ShareView } from './components/ShareView';
import { WildWeeks } from './components/WildWeeks';
import type { Update } from './hooks/useSavedState';
import { useSavedState } from './hooks/useSavedState';
import { logPay, stamp } from './logic/activity';
import { readShareFromSearch } from './logic/share';
import { useAccount } from './sync/useAccount';
import { ThemeProvider } from './themes/ThemeProvider';
import type { SavedData } from './logic/storage';

export function App() {
  const [data, setData, latest] = useSavedState();
  return (
    <ThemeProvider id={data.theme}>
      <Screens data={data} setData={setData} latest={latest} />
    </ThemeProvider>
  );
}

interface ScreensProps {
  data: SavedData;
  setData: Update;
  latest: () => SavedData;
}

function Screens({ data, setData, latest }: ScreensProps) {
  // Optional account sync; does nothing (and loads nothing) for players who never sign in.
  const account = useAccount(data, setData, latest);
  const [shared, setShared] = useState(() => readShareFromSearch(window.location.search));
  const [editingSetup, setEditingSetup] = useState(false);
  const [couples, setCouples] = useState(false);
  const [wild, setWild] = useState(false);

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
          setData((d) => ({
            ...d,
            setup,
            setupDone: true,
            // The first setup isn't a change to anything.
            activity: d.setupDone
              ? logPay(d.activity, d.setup, setup, stamp(d.sync?.userId ?? null))
              : d.activity,
          }));
          setEditingSetup(false);
        }}
      />
    );
  }

  if (couples) {
    return <Couples data={data} update={setData} onExit={() => setCouples(false)} />;
  }

  if (wild) {
    return <WildWeeks data={data} update={setData} onExit={() => setWild(false)} />;
  }

  return (
    <Game
      data={data}
      update={setData}
      account={account}
      onEditSetup={() => setEditingSetup(true)}
      onCouples={() => setCouples(true)}
      onWild={() => setWild(true)}
    />
  );
}
