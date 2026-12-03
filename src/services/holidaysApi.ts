/**
 * ADAMGEREK - Nager.Date API v4 Türkiye Resmi Tatil Servisi
 * Endpoint: https://nagerholidays.com/api/v4/Holidays/TR/{year}
 *
 * Özellikler:
 * - fetch API kullanımı (önbelleksiz taze istek desteği ve zaman aşımı)
 * - Gerçek veri tipleri (Holiday[])
 * - API tatil adlarının Türkçe karşılıklarıyla gösterimi
 * - AsyncStorage ve hafıza önbelleği
 * - Yükleniyor, hata ve yeniden deneme desteği
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Holiday } from '../types';

const API_BASE_URL = 'https://nagerholidays.com/api/v4/Holidays/TR';
const CACHE_PREFIX = '@adamgerek_holidays_';

// Çalışma zamanı bellek içi önbellek (aynı yıl için tekrarlı istekleri önler)
const memoryCache: Record<number, Holiday[]> = {};

// API'den dönen ham JSON öğesi için güvenli tip tanımı (any kullanılmaz)
interface RawHolidayItem {
  date?: unknown;
  name?: unknown;
  countryCode?: unknown;
  nationalHoliday?: unknown;
  subdivisionCodes?: unknown;
  holidayTypes?: unknown;
}

// Nager.Date v4 API'sinin Türkiye için döndürdüğü resmi tatil adlarının Türkçe karşılıkları
const TURKISH_HOLIDAY_NAMES: Record<string, string> = {
  "New Year's Day": 'Yılbaşı',
  'Eid al-Fitr First Day': 'Ramazan Bayramı 1. Gün',
  'Eid al-Fitr Second Day': 'Ramazan Bayramı 2. Gün',
  'Eid al-Fitr Third Day': 'Ramazan Bayramı 3. Gün',
  "National Independence & Children's Day": 'Ulusal Egemenlik ve Çocuk Bayramı',
  "National Sovereignty and Children's Day": 'Ulusal Egemenlik ve Çocuk Bayramı',
  'Labour Day': 'Emek ve Dayanışma Günü',
  'Atatürk Commemoration & Youth Day': "Atatürk'ü Anma, Gençlik ve Spor Bayramı",
  'Eid al-Adha First Day': 'Kurban Bayramı 1. Gün',
  'Eid al-Adha Second Day': 'Kurban Bayramı 2. Gün',
  'Eid al-Adha Third Day': 'Kurban Bayramı 3. Gün',
  'Eid al-Adha Fourth Day': 'Kurban Bayramı 4. Gün',
  'Democracy and National Unity Day': 'Demokrasi ve Millî Birlik Günü',
  'Victory Day': 'Zafer Bayramı',
  'Republic Day': 'Cumhuriyet Bayramı',
};

/**
 * API'den gelen İngilizce tatil adını Türkçeye çevirir.
 * Eşleşme bulunamazsa orijinal API adını korur.
 */
export const translateHolidayNameTR = (apiName: string): string => {
  const isTentative = apiName.includes('(Tentative Date)');
  const cleanName = apiName.replace(/\s*\(Tentative Date\)\s*/gi, '').trim();
  const translated = TURKISH_HOLIDAY_NAMES[cleanName];

  if (!translated) {
    return apiName;
  }

  return isTentative ? `${translated} (Tahmini)` : translated;
};

/**
 * Tatil türünü Türkçe etikete çevirir
 */
export const translateHolidayTypeTR = (nationalHoliday: boolean, types: string[]): string => {
  if (nationalHoliday) return 'Ulusal Tatil';
  const firstType = types[0] || 'Public';
  if (firstType === 'Public') return 'Resmi Tatil';
  if (firstType === 'Bank') return 'Banka Tatili';
  return firstType;
};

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
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000); // 5 sn zaman aşımı

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      cache: 'no-store',
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-cache',
      },
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(
        `Nager.Date API yanıt vermedi (Durum Kodu: ${response.status})`
      );
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
      throw new Error('API beklenmeyen bir veri formatı döndürdü.');
    }

    // Gerçek veri yapısına uygun nesneleri TypeScript tip güvenliğiyle dönüştür
    const holidays: Holiday[] = (data as RawHolidayItem[]).map((item) => ({
      date: typeof item.date === 'string' ? item.date : '',
      name: typeof item.name === 'string' ? item.name : '',
      countryCode: typeof item.countryCode === 'string' ? item.countryCode : 'TR',
      nationalHoliday: Boolean(item.nationalHoliday),
      subdivisionCodes: Array.isArray(item.subdivisionCodes)
        ? item.subdivisionCodes.map(String)
        : null,
      holidayTypes: Array.isArray(item.holidayTypes)
        ? item.holidayTypes.map(String)
        : ['Public'],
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
      throw new Error('İstek zaman aşımına uğradı (5 sn). İnternet bağlantınızı kontrol edin.');
    }
    throw new Error(
      `Türkiye resmi tatil bilgileri alınamadı: ${err.message || 'Ağ bağlantı hatası.'}`
    );
  } finally {
    clearTimeout(timeoutId);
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

/**
 * "2027-01-01" biçimindeki API tarihini "01.01.2027" Türkçe tarih biçimine çevirir
 */
export const formatHolidayDateTR = (dateString: string): string => {
  const parts = dateString.slice(0, 10).split('-');
  if (parts.length !== 3) return dateString;
  const [year, month, day] = parts;
  return `${day}.${month}.${year}`;
};
