/**
 * ADAMGEREK - Türkiye Resmi Tatil Hook'u (useHolidays)
 * Nager.Date API v4 asenkron veri yönetimi:
 * - İçinde bulunulan yıl ve sonraki yıl (yıl sonu geçişi için) verilerini paralel çeker
 * - Loading (yükleniyor), Success (başarı) ve Error (hata) durumlarını yönetir
 * - Yeniden deneme (refresh) ve hata testi (testApiError) fonksiyonları sunar
 */

import { useState, useEffect, useCallback, useMemo } from 'react';
import { Holiday } from '../types';
import { getTurkishHolidays } from '../services/holidaysApi';

interface UseHolidaysReturn {
  holidays: Holiday[];
  upcomingHolidays: Holiday[];
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  testApiError: () => Promise<void>;
}

// Yerel saat dilimine göre bugünün tarihini YYYY-MM-DD biçiminde üretir
const getTodayLocalDateString = (): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const useHolidays = (year?: number): UseHolidaysReturn => {
  const baseYear = year || new Date().getFullYear();
  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchHolidays = useCallback(
    async (forceRefresh = false) => {
      setIsLoading(true);
      setError(null);
      try {
        // Yıl belirtilmemişse içinde bulunulan yıl + gelecek yıl verilerini birlikte al
        // (Örn. Aralık ayında gelecek Ocak tatillerinin de görünmesi için)
        const targetYears = year ? [baseYear] : [baseYear, baseYear + 1];
        const results = await Promise.all(
          targetYears.map((targetYear) => getTurkishHolidays(targetYear, forceRefresh))
        );

        const merged = results.flat().sort((a, b) => a.date.localeCompare(b.date));
        setHolidays(merged);
      } catch (err: unknown) {
        const errorObj = err as Error;
        setError(errorObj.message || 'Resmi tatil bilgileri yüklenemedi.');
      } finally {
        setIsLoading(false);
      }
    },
    [baseYear, year]
  );

  // Expo Go bağlantısını kesmeden Error + Yeniden Dene akışını doğrulamak için gerçek hatalı API isteği
  const testApiError = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      await getTurkishHolidays(9999, true);
    } catch (err: unknown) {
      const errorObj = err as Error;
      setError(errorObj.message || 'API bağlantı hatası test edildi.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHolidays(false);
  }, [fetchHolidays]);

  // Bugünden sonraki yaklaşan resmi tatilleri filtrele
  const upcomingHolidays = useMemo(() => {
    const todayStr = getTodayLocalDateString();
    return holidays
      .filter((h) => h.date >= todayStr)
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [holidays]);

  return {
    holidays,
    upcomingHolidays,
    isLoading,
    error,
    refresh: () => fetchHolidays(true),
    testApiError,
  };
};
