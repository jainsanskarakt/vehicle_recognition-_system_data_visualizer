import { useCallback, useEffect, useState } from 'react';
import type { DeviceInfo, FilterOptions } from '@/types';
import { provider } from '@/services/provider';

interface UseDevicesResult {
  devices: DeviceInfo[];
  loading: boolean;
  error: string | null;
  refresh(): Promise<void>;
}

export function useDevices(): UseDevicesResult {
  const [devices, setDevices] = useState<DeviceInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await provider.getDevices();
      setDevices(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return { devices, loading, error, refresh: load };
}

interface UseFilterOptionsResult {
  options: FilterOptions;
  loading: boolean;
}

export function useFilterOptions(): UseFilterOptionsResult {
  const [options, setOptions] = useState<FilterOptions>({
    brands: [],
    colors: [],
    cities: [],
    devices: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await provider.getFilterOptions();
        if (mounted) setOptions(data);
      } catch (e) {
        console.warn('Failed to load filter options', e);
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  return { options, loading };
}