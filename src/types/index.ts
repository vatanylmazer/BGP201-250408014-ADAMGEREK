/**
 * ADAMGEREK - Tip Tanımlamaları
 */

// Futbol Saha Mevkileri
export type PositionType = 'Kaleci' | 'Defans' | 'Orta Saha' | 'Forvet' | 'Fark Etmez';

// Maç İlanı Durumları
export type MatchStatus = 'active' | 'cancelled' | 'completed';

// Kullanıcı Profil Modeli (Firestore users koleksiyonu)
export interface UserProfile {
  uid: string;
  displayName: string;
  username: string;
  email: string;
  teamName?: string;
  profilePhotoUri?: string;
  teamPhotoUri?: string;
  createdAt: string;
}

// Maç İlanı Modeli (Firestore matches koleksiyonu)
export interface MatchListing {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerUsername?: string;
  pitchName: string;
  city: string;
  district: string;
  address?: string;
  matchDateTime: string; // ISO 8601 String (ör. 2026-11-28T21:00:00.000Z)
  position: PositionType;
  neededPlayers: number;
  pricePerPerson: number;
  description?: string;
  status: MatchStatus;
  createdAt: string;
  updatedAt: string;
}

// Yeni İlan Oluşturma / Güncelleme Parametreleri
export interface MatchFormData {
  pitchName: string;
  city: string;
  district: string;
  address?: string;
  matchDateTime: Date;
  position: PositionType;
  neededPlayers: string; // Formda string olarak tutulup sayıya dönüştürülür
  pricePerPerson: string; // Formda string olarak tutulup sayıya dönüştürülür
  description?: string;
}

// Nager.Date API v4 Türkiye Resmi Tatil Modeli (API yanıtına birebir uygun)
export interface Holiday {
  date: string;                       // "2026-01-01"
  name: string;                       // "New Year's Day" vb. (API'nin döndürdüğü ad)
  countryCode: string;                // "TR"
  nationalHoliday: boolean;           // true
  subdivisionCodes: string[] | null;  // null
  holidayTypes: string[];             // ["Public"]
}

// Popüler Türkiye İlçeleri (Halı Saha Organizasyonu İçin Kolay Filtreleme)
export const TURKISH_DISTRICTS_POPULAR = [
  'Tümü',
  'Kadıköy',
  'Beşiktaş',
  'Ümraniye',
  'Şişli',
  'Üsküdar',
  'Maltepe',
  'Bakırköy',
  'Pendik',
  'Ataşehir',
  'Beylikdüzü',
  'Çankaya',
  'Keçiören',
  'Yenimahalle',
  'Bornova',
  'Karşıyaka',
  'Konak',
  'Nilüfer',
  'Osmangazi',
  'Muratpaşa',
  'Seyhan',
] as const;

export const POSITIONS_LIST: PositionType[] = [
  'Kaleci',
  'Defans',
  'Orta Saha',
  'Forvet',
  'Fark Etmez',
];
