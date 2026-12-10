/**
 * ADAMGEREK - Form Doğrulama ve Yardımcı Fonksiyonlar
 */

export interface ValidationResult {
  isValid: boolean;
  message?: string;
}

// E-posta Doğrulama
export const validateEmail = (email: string): ValidationResult => {
  if (!email || email.trim() === '') {
    return { isValid: false, message: 'Lütfen e-posta adresinizi girin.' };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return { isValid: false, message: 'Geçerli bir e-posta adresi giriniz (örnek: ahmet@mail.com).' };
  }
  return { isValid: true };
};

// Şifre Doğrulama
export const validatePassword = (password: string): ValidationResult => {
  if (!password) {
    return { isValid: false, message: 'Lütfen şifrenizi girin.' };
  }
  if (password.length < 6) {
    return { isValid: false, message: 'Şifreniz en az 6 karakterden oluşmalıdır.' };
  }
  return { isValid: true };
};

// Kayıt Formu Doğrulama
export const validateRegisterForm = (
  displayName: string,
  username: string,
  email: string,
  password: string,
  confirmPassword: string
): ValidationResult => {
  if (!displayName || displayName.trim().length < 3) {
    return { isValid: false, message: 'Ad ve soyad en az 3 karakter olmalıdır.' };
  }
  if (!username || username.trim().length < 3) {
    return { isValid: false, message: 'Kullanıcı adı en az 3 karakter olmalıdır.' };
  }
  const emailVal = validateEmail(email);
  if (!emailVal.isValid) return emailVal;

  const passwordVal = validatePassword(password);
  if (!passwordVal.isValid) return passwordVal;

  if (password !== confirmPassword) {
    return { isValid: false, message: 'Girilen şifreler birbiriyle eşleşmiyor.' };
  }

  return { isValid: true };
};

export interface MatchFieldErrors {
  pitchName?: string;
  city?: string;
  district?: string;
  matchDateTime?: string;
  neededPlayers?: string;
  pricePerPerson?: string;
}

// Alan bazlı maç ilanı doğrulama (satır içi hata gösterimi için)
export const validateMatchFields = (params: {
  pitchName: string;
  city: string;
  district: string;
  matchDateTime: Date;
  neededPlayers: string;
  pricePerPerson: string;
}): { isValid: boolean; errors: MatchFieldErrors; firstMessage?: string } => {
  const errors: MatchFieldErrors = {};

  if (!params.pitchName || params.pitchName.trim().length < 2) {
    errors.pitchName = 'Lütfen geçerli bir halı saha adı girin (en az 2 karakter).';
  }
  if (!params.city || params.city.trim() === '') {
    errors.city = 'Lütfen il bilgisini girin.';
  }
  if (!params.district || params.district.trim() === '') {
    errors.district = 'Lütfen ilçe bilgisini girin.';
  }

  const now = new Date();
  if (params.matchDateTime.getTime() < now.getTime() - 10 * 60 * 1000) {
    errors.matchDateTime = 'Maç tarihi geçmiş bir tarih veya saat olamaz.';
  }

  const playersCount = parseInt(params.neededPlayers, 10);
  if (isNaN(playersCount) || playersCount <= 0 || playersCount > 22) {
    errors.neededPlayers = 'Eksik oyuncu sayısı 1 ile 22 arasında olmalıdır.';
  }

  const price = parseFloat(params.pricePerPerson);
  if (isNaN(price) || price < 0) {
    errors.pricePerPerson = 'Ücret negatif olamaz (ücretsiz için 0 yazın).';
  }

  const firstMessage = Object.values(errors).find((msg) => Boolean(msg));
  return {
    isValid: Object.keys(errors).length === 0,
    errors,
    firstMessage,
  };
};

// Maç İlanı Form Doğrulama
export const validateMatchForm = (params: {
  pitchName: string;
  city: string;
  district: string;
  matchDateTime: Date;
  neededPlayers: string;
  pricePerPerson: string;
}): ValidationResult => {
  if (!params.pitchName || params.pitchName.trim().length < 2) {
    return { isValid: false, message: 'Lütfen geçerli bir halı saha adı girin.' };
  }
  if (!params.city || params.city.trim() === '') {
    return { isValid: false, message: 'Lütfen il seçin veya girin.' };
  }
  if (!params.district || params.district.trim() === '') {
    return { isValid: false, message: 'Lütfen ilçe belirtin.' };
  }

  // Tarih kontrolü (geçmiş tarih olamaz)
  const now = new Date();
  if (params.matchDateTime.getTime() < now.getTime() - 10 * 60 * 1000) { // 10 dk tolerans
    return { isValid: false, message: 'Maç tarihi geçmiş bir tarih veya saat olamaz.' };
  }

  // Oyuncu sayısı kontrolü
  const playersCount = parseInt(params.neededPlayers, 10);
  if (isNaN(playersCount) || playersCount <= 0 || playersCount > 22) {
    return { isValid: false, message: 'Eksik oyuncu sayısı 1 ile 22 arasında pozitif bir tam sayı olmalıdır.' };
  }

  // Ücret kontrolü
  const price = parseFloat(params.pricePerPerson);
  if (isNaN(price) || price < 0) {
    return { isValid: false, message: 'Kişi başı ücret negatif olamaz. (Ücretsiz için 0 yazabilirsiniz).' };
  }

  return { isValid: true };
};

// Tarih ve Saat Biçimlendirme Yardımcısı
export const formatTurkishDateTime = (dateString: string): { date: string; time: string; full: string } => {
  try {
    const d = new Date(dateString);
    if (isNaN(d.getTime())) {
      return { date: 'Belirtilmedi', time: '', full: 'Tarih Belirtilmedi' };
    }

    const optionsDate: Intl.DateTimeFormatOptions = {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      weekday: 'long',
    };

    const optionsTime: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    };

    const dateFormatted = d.toLocaleDateString('tr-TR', optionsDate);
    const timeFormatted = d.toLocaleTimeString('tr-TR', optionsTime);

    return {
      date: dateFormatted,
      time: timeFormatted,
      full: `${dateFormatted} - ${timeFormatted}`,
    };
  } catch {
    return { date: 'Geçersiz Tarih', time: '', full: 'Geçersiz Tarih' };
  }
};
