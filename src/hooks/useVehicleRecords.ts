import { useCallback, useEffect, useRef, useState } from 'react';
import NetInfo, { NetInfoState } from '@react-native-community/netinfo';
import type { RealtimeEvent, VehicleRecord, VehicleQuery } from '@/types';
import { getOfflineSnapshot, provider } from '@/services/provider';

interface UseVehicleRecordsResult {
  records: VehicleRecord[];
  total: number;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  online: boolean;
  offline: boolean;
  isRealtime: boolean;
  refresh(): Promise<void>;
}

export function useVehicleRecords(query: VehicleQuery): UseVehicleRecordsResult {
  const [records, setRecords] = useState<VehicleRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [online, setOnline] = useState(true);
  const queryRef = useRef(query);
  queryRef.current = query;

  const loadFromServer = useCallback(async (mode: 'initial' | 'refresh') => {
    if (mode === 'initial') setLoading(true);
    else setRefreshing(true);
    setError(null);
    try {
      const result = await provider.getRecords(queryRef.current);
      setRecords(result.data);
      setTotal(result.total);
      setOnline(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load records');
      setOnline(false);
      const snapshot = await getOfflineSnapshot();
      if (snapshot.length > 0) {
        setRecords(snapshot);
        setTotal(snapshot.length);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadFromServer('initial');
  }, [loadFromServer, query]);

  useEffect(() => {
    const unsubscribe = provider.subscribeRealtime((event: RealtimeEvent) => {
      setRecords((prev) => {
        switch (event.type) {
          case 'INSERT':
            return [event.record, ...prev.filter((r) => r.id !== event.record.id)];
          case 'UPDATE':
            return prev.map((r) => (r.id === event.record.id ? event.record : r));
          case 'DELETE':
            return prev.filter((r) => r.id !== event.record.id);
          default:
            return prev;
        }
      });
      setTotal((prev) => {
        if (event.type === 'INSERT') return prev + 1;
        if (event.type === 'DELETE') return Math.max(0, prev - 1);
        return prev;
      });
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const handler = (state: NetInfoState) => {
      const isConnected = state.isConnected ?? state.isInternetReachable ?? true;
      setOnline(isConnected);
      if (isConnected) void loadFromServer('refresh');
    };
    const unsubscribe = NetInfo.addEventListener(handler);
    return () => unsubscribe();
  }, [loadFromServer]);

  const refresh = useCallback(async () => {
    await loadFromServer('refresh');
  }, [loadFromServer]);

  return {
    records,
    total,
    loading,
    refreshing,
    error,
    online,
    offline: !online,
    isRealtime: true,
    refresh,
  };
}