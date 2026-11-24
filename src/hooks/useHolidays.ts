/**
 * ADAMGEREK - Türkiye Resmi Tatil Hook'u (useHolidays)
 * Nager.Date API v4 entegrasyonu, önbellekleme, yükleniyor ve hata yönetimi
 */

import { useState, useEffect, useCallback } from 'react';
import { Holiday } from '../types';
import { getTurkishHolidays } from '../services/holidaysApi';

interface UseHolidaysReturn {
  holidays: Holiday[];
  upcomingHolidays: Holiday[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export const useHolidays = (year?: number): UseHolidaysReturn => {
  const currentYear = year || new Date().getFullYear();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHolidays = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await getTurkishHolidays(currentYear, forceRefresh);
        setHolidays(data);
      } catch (err: unknown) {
        const errorObj = err as Error;
        setError(errorObj.message || 'Resmi tatil bilgileri yüklenemedi.');
      } finally {
        setIsLoading(false);
      }
    },
    [currentYear]
  );

  useEffect(() => {
    fetchHolidays(false);
  }, [fetchHolidays]);

  // Bugünden sonraki yaklaşan resmi tatilleri filtrele
  const todayStr = new Date().toISOString().slice(0, 10);
  const upcomingHolidays = holidays
    .filter((h) => h.date >= todayStr)
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    holidays,
    upcomingHolidays,
    isLoading,
    error,
    refresh: () => fetchHolidays(true),
  };
};
