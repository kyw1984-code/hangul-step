import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Alert, Modal, Pressable, StyleSheet, Text } from 'react-native';

import { resetDb } from '@/services/db';
import { setPremiumUntil } from '@/services/profile';
import { seedIfEmpty } from '@/services/seed';
import { useSettingsStore } from '@/stores/settings-store';
import { useSubscriptionStore } from '@/stores/subscription-store';

/**
 * Dev-only floating debug panel. Hidden in production via `if (!__DEV__) return null`
 * at the call site in `app/_layout.tsx`.
 */
export function DebugPanel() {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const setPremium = useSubscriptionStore((s) => s.setPremium);
  const resetAll = useSettingsStore((s) => s.resetAll);

  if (!__DEV__) return null;

  const togglePremium = async () => {
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    await setPremiumUntil(expires.toISOString());
    setPremium(true, expires.toISOString());
    queryClient.invalidateQueries();
    Alert.alert('Premium granted', 'You are now premium for 1 year (dev).');
  };

  const clearPremium = async () => {
    await setPremiumUntil(null);
    setPremium(false, null);
    queryClient.invalidateQueries();
  };

  const resetEverything = async () => {
    await resetDb();
    await seedIfEmpty();
    resetAll();
    queryClient.clear();
    Alert.alert('Reset complete', 'DB wiped + settings reset. Restart the app.');
  };

  return (
    <>
      <Pressable
        style={styles.fab}
        onPress={() => setOpen(true)}
        accessibilityLabel="Open debug panel"
      >
        <Text style={styles.fabText}>🛠</Text>
      </Pressable>

      <Modal transparent visible={open} animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.panel} onPress={(e) => e.stopPropagation()}>
            <Text style={styles.title}>Debug · __DEV__</Text>

            <Row label="Grant premium (1 yr)" onPress={togglePremium} />
            <Row label="Clear premium" onPress={clearPremium} />
            <Row label="Wipe DB + reset settings" onPress={resetEverything} danger />
            <Row label="Invalidate queries" onPress={() => queryClient.invalidateQueries()} />

            <Pressable onPress={() => setOpen(false)} style={styles.close}>
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

function Row({
  label,
  onPress,
  danger,
}: {
  label: string;
  onPress: () => void | Promise<void>;
  danger?: boolean;
}) {
  return (
    <Pressable
      style={({ pressed }) => [styles.row, pressed && { opacity: 0.7 }]}
      onPress={onPress}
    >
      <Text style={[styles.rowText, danger && styles.rowDanger]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#121417',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 5,
  },
  fabText: { fontSize: 18 },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 20,
  },
  panel: {
    backgroundColor: '#ffffff',
    borderRadius: 14,
    padding: 16,
    gap: 6,
  },
  title: {
    fontSize: 14,
    fontWeight: '800',
    color: '#121417',
    marginBottom: 8,
  },
  row: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#e3e6ee',
  },
  rowText: { fontSize: 14, color: '#121417' },
  rowDanger: { color: '#e5554f', fontWeight: '600' },
  close: {
    marginTop: 8,
    padding: 12,
    alignItems: 'center',
  },
  closeText: { fontSize: 13, color: '#5b6170', fontWeight: '600' },
});
