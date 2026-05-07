import React, { useCallback, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { COLORS } from '../lib/theme';
import { useAuth } from '../lib/auth';
import { useBoard } from '../hooks/useBoard';
import { Landing } from '../components/Landing';
import { GameHeader } from '../components/GameHeader';
import { PriceRibbon } from '../components/PriceRibbon';
import { GameBoard } from '../components/GameBoard';
import { PortfolioPanel } from '../components/PortfolioPanel';
import { LeaderboardPanel } from '../components/LeaderboardPanel';
import { WalletPanel } from '../components/WalletPanel';
import { BottomTabs, type TabKey } from '../components/BottomTabs';

export default function Index() {
  const { player, loading, privyEnabled, logout, refresh } = useAuth();

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={COLORS.accentFounder} />
      </View>
    );
  }

  if (!player) return <Landing />;

  return <GameShell onLogout={logout} privyEnabled={privyEnabled} refreshPlayer={refresh} />;
}

function GameShell({
  onLogout, privyEnabled, refreshPlayer,
}: {
  onLogout: () => void;
  privyEnabled: boolean;
  refreshPlayer: () => Promise<void>;
}) {
  const { player } = useAuth();
  const [tab, setTab] = useState<TabKey>('board');
  const { board, refresh: refreshBoard } = useBoard();
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refreshBoard();
    await refreshPlayer();
    setRefreshing(false);
  }, [refreshBoard, refreshPlayer]);

  const onAfter = useCallback(async () => {
    await refreshBoard();
    await refreshPlayer();
  }, [refreshBoard, refreshPlayer]);

  // Use the most up-to-date player view: board.me reflects backend after roll/buy.
  const viewPlayer = board?.me ?? player;

  return (
    <View style={styles.root}>
      <GameHeader player={viewPlayer} />
      <PriceRibbon />
      <View style={{ flex: 1 }}>
        {tab === 'board' && (
          <GameBoard
            board={board}
            refreshing={refreshing}
            onRefresh={onRefresh}
            onAfterRoll={onAfter}
            onAfterBuy={onAfter}
          />
        )}
        {tab === 'portfolio' && <PortfolioPanel />}
        {tab === 'leaderboard' && <LeaderboardPanel />}
        {tab === 'wallet' && (
          <WalletPanel player={viewPlayer ?? null} privyEnabled={privyEnabled} onLogout={onLogout} />
        )}
      </View>
      <BottomTabs active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: COLORS.bgApp },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: COLORS.bgApp },
});
