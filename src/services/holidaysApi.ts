/**
 * ADAMGEREK - Nager.Date API v4 Türkiye Resmi Tatil Servisi
 * Endpoint: https://nagerholidays.com/api/v4/Holidays/TR/{year}
 *
 * Özellikler:
 * - fetch API kullanımı
 * - Gerçek veri tipleri (Holiday[])
 * - Basit önbellekleme (AsyncStorage ve hafıza önbelleği)
 * - Yükleniyor, hata ve yeniden deneme desteği
 * - Seçilen tarihin resmi tatile denk gelip gelmediğini kontrol etme
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Holiday } from '../types';

const API_BASE_URL = 'https://nagerholidays.com/api/v4/Holidays/TR';
const CACHE_PREFIX = '@adamgerek_holidays_';

// Çalışma zamanı bellek içi önbellek (aynı yıl için tekrarlı istekleri önler)
const memoryCache: Record<number, Holiday[]> = {};

/**
 * Belirtilen yıl için Türkiye resmi tatillerini REST API üzerinden getirir
 * @param year Yıl (örneğin: 2026)
 * @param forceRefresh Önbelleği atlayıp doğrudan API'den taze veri çekmek için true
 */
export const getTurkishHolidays = async (
  year: number = new Date().getFullYear(),
  forceRefresh: boolean = false
): Promise<Holiday[]> => {
  // 1. Bellek içi önbellek kontrolü
  if (!forceRefresh && memoryCache[year] && memoryCache[year].length > 0) {
    return memoryCache[year];
  }

  // 2. AsyncStorage önbellek kontrolü
  const cacheKey = `${CACHE_PREFIX}${year}`;
  if (!forceRefresh) {
    try {
      const cachedData = await AsyncStorage.getItem(cacheKey);
      if (cachedData) {
        const parsed: Holiday[] = JSON.parse(cachedData);
        if (Array.isArray(parsed) && parsed.length > 0) {
          memoryCache[year] = parsed;
          return parsed;
        }
      }
    } catch (cacheErr) {
      console.warn('AsyncStorage tatil önbelleği okunamadı:', cacheErr);
    }
  }

  // 3. Gerçek REST API çağrısı
  const endpoint = `${API_BASE_URL}/${year}`;
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 sn zaman aşımı

    const response = await fetch(endpoint, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
      },
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      throw new Error(
        `Nager.Date API yanıt vermedi (Durum Kodu: ${response.status} ${response.statusText})`
      );
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('API beklenmeyen bir veri formatı döndürdü.');
    }

    // Gerçek veri yapısına uygun nesneleri dönüştür ve doğrula
    const holidays: Holiday[] = data.map((item: any) => ({
      date: String(item.date || ''),
      name: String(item.name || ''),
      countryCode: String(item.countryCode || 'TR'),
      nationalHoliday: Boolean(item.nationalHoliday),
      subdivisionCodes: item.subdivisionCodes || null,
      holidayTypes: Array.isArray(item.holidayTypes) ? item.holidayTypes : ['Public'],
    }));

    // Önbelleğe kaydet
    memoryCache[year] = holidays;
    try {
      await AsyncStorage.setItem(cacheKey, JSON.stringify(holidays));
    } catch (saveErr) {
      console.warn('AsyncStorage tatil önbelleğe yazılamadı:', saveErr);
    }

    return holidays;
  } catch (error: unknown) {
    const err = error as Error;
    if (err.name === 'AbortError') {
      throw new Error('Resmi tatil API isteği zaman aşımına uğradı (10 sn).');
    }
    throw new Error(
      `Türkiye resmi tatil bilgileri alınamadı: ${err.message || 'Ağ bağlantı hatası.'}`
    );
  }
};

/**
 * Belirtilen tarihin (Date veya YYYY-MM-DD string) resmi tatile denk gelip gelmediğini kontrol eder
 * @param targetDate Kontrol edilecek tarih
 * @param holidays Mevcut tatil listesi
 * @returns Eşleşen Holiday nesnesi veya null
 */
export const checkDateIsHoliday = (
  targetDate: Date | string,
  holidays: Holiday[]
): Holiday | null => {
  if (!holidays || holidays.length === 0) return null;

  let targetDateString = '';
  if (targetDate instanceof Date) {
    const y = targetDate.getFullYear();
    const m = String(targetDate.getMonth() + 1).padStart(2, '0');
    const d = String(targetDate.getDate()).padStart(2, '0');
    targetDateString = `${y}-${m}-${d}`;
  } else {
    targetDateString = targetDate.slice(0, 10);
  }

  const match = holidays.find((h) => h.date === targetDateString);
  return match || null;
};
