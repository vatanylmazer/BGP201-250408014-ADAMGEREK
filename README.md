# ADAMGEREK – Halı Saha Organizasyon ve Oyuncu Bulma Mobil Uygulaması

> **"Eksik oyuncu mu var? ADAMGEREK!"**

---

## 👨‍🎓 ÖĞRENCİ VE PROJE BİLGİLERİ

| Alan | Bilgi |
| :--- | :--- |
| **Öğrenci Adı Soyadı** | Vatan Yılmazer |
| **Öğrenci Numarası** | 250408014 |
| **Üniversite** | Ostim Teknik Üniversitesi |
| **Bölüm / Program** | Bilgisayar Programcılığı |
| **Dersin Adı** | Mobil Programlama (BGP201) |
| **Dönem** | 2026-2027 Güz Dönemi |
| **GitHub Depo Adı** | `BGP201-250408014-ADAMGEREK` |

---

## ⚽ 1. PROJENİN AMACI

**ADAMGEREK**, halı saha maçlarında son dakika oyuncu eksikliği yaşayan futbolseverlerin ve takım kaptanlarının hızlıca eksik mevkilerine oyuncu bulmasını sağlayan, modern ve gerçek zamanlı bir mobil organizasyon uygulamasıdır.

Halı saha kültüründe sıkça karşılaşılan *"Kalecimiz gelmedi, acil kaleci lazım"*, *"Bu akşam 21:00 maçına 2 forvet eksik"* gibi krizleri çözmek amacıyla geliştirilmiştir. Kullanıcılar kolayca maç ilanı oluşturabilir, mevkilerine (Kaleci, Defans, Orta Saha, Forvet) göre oyuncu arayabilir, il ve ilçe bazında filtreleme yapabilir ve maç kadrolarını eksiksiz tamamlayabilirler.

---

## 🚀 2. UYGULAMANIN ÖZELLİKLERİ

- **Kullanıcı Kimlik Doğrulama (Firebase Authentication):**
  - E-posta ve şifre ile gerçek hesap açma.
  - Güvenli giriş yapma ve oturum takibi.
  - Şifre sıfırlama e-postası gönderme.
  - Tek dokunuşla güvenli çıkış yapma.
- **Gerçek Zamanlı Halı Saha İlanları (Cloud Firestore):**
  - `addDoc` ile yeni maç ilanı oluşturma.
  - `onSnapshot` ile ilanları anlık canlı dinleme.
  - `updateDoc` ile ilan detaylarını güncelleme.
  - İlanı "İptal Edildi" durumuna getirme.
  - `deleteDoc` ile ilanı kalıcı olarak silme.
- **İlan Detay ve Yetki Kontrolü:**
  - İlanı oluşturan kullanıcı kendi ilanını düzenleyebilir, iptal edebilir veya silebilir.
  - İlan sahibi olmayan kullanıcılar yalnızca ilanı görüntüleyip maça katılma talebinde bulunabilir.
  - İptal ve silme işlemleri onay pencereleri (Alert dialogs) ile korunmaktadır.
- **Gelişmiş Arama ve Çift Filtreleme Sistemi:**
  - Halı saha adına, ilçeye ve ile göre dinamik arama çubuğu.
  - Popüler ilçelere (Kadıköy, Beşiktaş, Ümraniye, Bakırköy vb.) göre filtreleme.
  - Futbol mevkilerine (Kaleci, Defans, Orta Saha, Forvet, Fark Etmez) göre rozet filtreleri.
  - İlçe ve mevki filtrelerini aynı anda uygulayabilme ve tek tıkla filtreleri temizleme.
- **Harici REST API Entegrasyonu (Nager.Date v4):**
  - Türkiye resmi tatil bilgilerini canlı olarak API üzerinden çekme.
  - Ana sayfada yaklaşan resmi tatilleri şık kartlarda listeleme.
  - İlan oluşturma ekranında maç tarihi resmi tatil gününe denk geliyorsa kullanıcıyı otomatik bilgilendirme banner'ı gösterme (maç açmaya engel olmaz).
  - API önbellekleme (AsyncStorage ve bellek önbelleği), yükleniyor durumu ve yeniden deneme desteği.
- **Futbolcu ve Takım Profili (Expo Image Picker):**
  - Cihaz galerisinden profil fotoğrafı seçme ve önizleme.
  - Takım fotoğrafı seçme ve takım adı belirleme.
  - Medya galerisi erişim izinlerinin yönetimi.
  - Fotoğrafların yerel URI formatında saklandığına dair şeffaf kullanıcı bilgilendirmesi.
- **Modern Spor Tasarımı & UX:**
  - Koyu lacivert, antrasit ve canlı futbol sahası yeşili (`#00E676`) renk paleti.
  - `src/constants/theme.ts` dosyasında merkezi olarak yönetilen tasarım sistemi.
  - Responsive, yuvarlatılmış kart tasarımları ve futbol temalı Ionicons ikonları.

---

## 🛠️ 3. KULLANILAN TEKNOLOJİLER

- **Mobil Çatı:** React Native & Expo (SDK 58)
- **Programlama Dili:** TypeScript (Strict Type Checking, sıfır `any`)
- **Navigasyon:** React Navigation v7
  - `@react-navigation/native-stack` (Stack Navigation)
  - `@react-navigation/bottom-tabs` (Bottom Tab Navigation)
- **Veritabanı ve Kimlik Doğrulama:**
  - Firebase Authentication
  - Google Cloud Firestore (Modular SDK v13)
- **State Yönetimi:** React Context API (`AuthContext`) + Hooks (`useState`, `useEffect`, `useMemo`, `useCallback`)
- **Liste ve Performans:** React Native `FlatList` + `RefreshControl`
- **Medya ve Galeri:** `expo-image-picker`
- **Kalıcı Yerel Depolama:** `@react-native-async-storage/async-storage`
- **İkon Seti:** `@expo/vector-icons` (Ionicons)
- **Tarih & Saat:** `@react-native-community/datetimepicker`
- **Harici API:** Fetch API (Nager.Date v4)

---

## 🌐 4. KULLANILAN HARİCİ REST API (Nager.Date API v4)

Dersin harici REST API entegrasyonu gereksinimini karşılamak üzere **Nager.Date API v4** Türkiye resmi tatil servisi entegre edilmiştir.

- **Kullanılan Endpoint:**  
  `https://nagerholidays.com/api/v4/Holidays/TR/{year}`  
  *(Örnek istek: `https://nagerholidays.com/api/v4/Holidays/TR/2026`)*
- **API Yanıt Modeli (TypeScript):**
  ```typescript
  export interface Holiday {
    date: string;              // "2026-04-23"
    name: string;              // "National Sovereignty and Children's Day"
    countryCode: string;       // "TR"
    nationalHoliday: boolean;  // true
    subdivisionCodes: string[] | null;
    holidayTypes: string[];    // ["Public"]
  }
  ```
- **Uygulamadaki Kullanım Şekli:**
  1. **Ana Ekranda (HomeScreen):** Türkiye'deki yaklaşan resmi tatiller yatay kaydırılabilir kartlar halinde listelenir. Halı saha maç organizasyonunu tatil günlerine planlamak isteyen oyunculara rehberlik eder.
  2. **İlan Oluşturma Ekranında (CreateMatchScreen):** Seçilen maç tarihi resmi tatile denk geldiğinde turkuaz bilgilendirme kutusu açılır: *"Seçtiğiniz maç tarihi Türkiye'de '{Tatil Adı}' resmi tatil gününe denk gelmektedir. Halı sahaların yoğun olabileceğini unutmayın."*
  3. **Hata ve Önbellek Yönetimi:** `src/services/holidaysApi.ts` ve `src/hooks/useHolidays.ts` dosyalarında AsyncStorage önbelleği, 10 saniye zaman aşımı kontrolü, hata ekranı ve "Yeniden Dene" butonu bulunur.

---

## 🔥 5. FIREBASE KURULUM ADIMLARI

Uygulamanın gerçek veritabanı ve kimlik doğrulama özelliklerini çalıştırmak için aşağıdaki adımları uygulayın:

### 1. Firebase Projesi Oluşturma
1. [Firebase Console](https://console.firebase.google.com/) adresine gidin ve **"Proje Ekle"** diyerek yeni bir proje açın (ör. `adamgerek-proje`).
2. Proje genel bakışında **Web simgesine (`</>`)** tıklayarak bir Web Uygulaması kaydedin.
3. Ekrandaki yapılandırma nesnesini (`firebaseConfig`) not alın.

### 2. Authentication (Kimlik Doğrulama) Aktifleştirme
1. Firebase konsolunda sol menüden **Build > Authentication** sekmesine gidin.
2. **"Sign-in method"** sekmesinden **"E-posta/Şifre" (Email/Password)** seçeneğini etkinleştirin ve kaydedin.

### 3. Cloud Firestore Veritabanı Oluşturma
1. Sol menüden **Build > Firestore Database** seçeneğine tıklayın.
2. **"Veritabanı oluştur"** butonuna basın. Konum olarak `eur3 (europe-west)` veya size yakın bir bölge seçin.
3. **Güvenlik Kuralları:** Firestore menüsünden **Rules (Kurallar)** sekmesini açın ve projedeki `firestore.rules` dosyasının içeriğini yapıştırıp yayınlayın:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create, update: if request.auth != null && request.auth.uid == userId;
      allow delete: if false;
    }
    match /matches/{matchId} {
      allow read: if true;
      allow create: if request.auth != null && request.resource.data.ownerId == request.auth.uid;
      allow update, delete: if request.auth != null && resource.data.ownerId == request.auth.uid;
    }
  }
}
```

### 4. .env Dosyasını Yapılandırma
Proje ana dizinindeki `.env` dosyasını açın ve Firebase konsolundan aldığınız anahtarları yapıştırın:

```env
EXPO_PUBLIC_FIREBASE_API_KEY=AIzaSyBxxxxxx...
EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN=adamgerek-proje.firebaseapp.com
EXPO_PUBLIC_FIREBASE_PROJECT_ID=adamgerek-proje
EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET=adamgerek-proje.appspot.com
EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=123456789012
EXPO_PUBLIC_FIREBASE_APP_ID=1:123456789012:web:abcdef123456
```

> **Not:** Firebase anahtarları girilmemiş olsa dahi, jürinin ve öğretmenin arayüzü, navigasyonu ve filtreleme mekanizmalarını inceleyebilmesi için uygulama giriş ekranında **"Hızlı Demo Girişi ile İncele"** modu bulunmaktadır.

---

## 📱 6. UYGULAMANIN ÇALIŞTIRILMASI

Projeyi bilgisayarınızda veya fiziksel telefonunuzda çalıştırmak için:

```bash
# 1. Proje klasörüne girin
cd ADAMGEREK

# 2. Gerekli paketleri kurun (zaten kuruluysa atlayabilirsiniz)
npm install

# 3. TypeScript tip denetimini çalıştırın (sıfır hata vermelidir)
npm run type-check

# 4. Expo geliştirme sunucusunu başlatın
npx expo start
```

### Çalıştırma Seçenekleri:
- **Fiziksel Cihazda Çalıştırma:** Telefonunuza **Expo Go** uygulamasını yükleyin. Terminalde çıkan QR kodunu telefonunuzun kamerasıyla veya Expo Go ile taratın.
- **Tarayıcıda Çalıştırma:** Terminal açıkken klavyeden `w` tuşuna basarak web sürümünü açabilirsiniz (`npm run web`).
- **Android Emülatöründe Çalıştırma:** Klavyeden `a` tuşuna basarak Android emülatörünü başlatabilirsiniz.

---

## 📁 7. PROJE KLASÖR YAPISI

```text
ADAMGEREK/
│
├── App.tsx                     # Kök Uygulama Bileşeni (Providers & NavigationContainer)
├── app.json                    # Expo yapılandırması ve izin bildirimleri
├── package.json                # Bağımlılıklar ve npm scriptleri
├── tsconfig.json               # TypeScript strict yapılandırması
├── firestore.rules             # Cloud Firestore yetkilendirme ve güvenlik kuralları
├── .env                        # Firebase ortam değişkenleri (gitignore'da korumalı)
├── .env.example                # Örnek ortam değişkenleri şablonu
├── .gitignore                  # Git dışlama dosyası
├── README.md                   # Proje dokümantasyonu ve kullanım kılavuzu
│
├── assets/                     # İkon ve splash görselleri
│
├── docs/                       # Ek dokümanlar, ekran görüntüleri ve demo rehberleri
│   ├── screenshots/            # Uygulama ekran görüntüleri
│   └── demo/                   # Test senaryoları ve demo bilgileri
│
└── src/
    ├── constants/
    │   └── theme.ts            # Renk paleti, boşluklar, tipografi ve tasarım sistemi
    │
    ├── types/
    │   └── index.ts            # TypeScript veri modelleri (MatchListing, UserProfile, Holiday vb.)
    │
    ├── services/
    │   ├── firebase.ts         # Firebase başlatma ve bağlantı denetimi
    │   ├── authService.ts      # Kayıt, giriş, şifre sıfırlama servisleri
    │   ├── matchService.ts     # Firestore CRUD (addDoc, onSnapshot, updateDoc, deleteDoc)
    │   └── holidaysApi.ts      # Nager.Date v4 REST API ve önbellek servisi
    │
    ├── context/
    │   └── AuthContext.tsx     # React Context API ile kullanıcı oturum ve state yönetimi
    │
    ├── hooks/
    │   └── useHolidays.ts      # Resmi tatil verilerini yöneten özel React hook'u
    │
    ├── utils/
    │   └── validation.ts       # Form doğrulama ve tarih biçimlendirme yardımcıları
    │
    ├── components/
    │   ├── CustomButton.tsx    # Spor temalı, durum rozetli buton bileşeni
    │   ├── CustomInput.tsx     # İkonlu, hata mesajlı ve şifre gizlemeli giriş alanı
    │   ├── MatchCard.tsx       # Halı saha maç kartı (mevki rozeti, ücret, konum)
    │   ├── PositionFilter.tsx  # Futbol pozisyon filtreleme rozetleri
    │   ├── EmptyState.tsx      # Boş liste ve eylem yönlendirme bileşeni
    │   └── LoadingComponent.tsx# Futbol temalı yükleniyor bileşeni
    │
    ├── navigation/
    │   ├── types.ts            # Stack ve Tab navigasyon TypeScript tipleri
    │   ├── TabNavigator.tsx    # Alt Sekme Navigasyonu (Ana Sayfa, İlanlarım, Profil)
    │   └── AppNavigator.tsx    # Stack Navigasyonu (Login, Register, Detail, Create)
    │
    └── screens/
        ├── LoginScreen.tsx      # Giriş Ekranı
        ├── RegisterScreen.tsx   # Kayıt Ekranı
        ├── HomeScreen.tsx       # Ana Vitrin Ekranı (İlanlar, Filtreler, Tatil Kartı)
        ├── MatchDetailScreen.tsx# İlan Detay ve Sahip Eylemleri Ekranı
        ├── CreateMatchScreen.tsx# İlan Oluşturma / Düzenleme ve Tatil Kontrolü
        ├── MyListingsScreen.tsx # Kullanıcının Aktif ve İptal Edilen İlanları
        └── ProfileScreen.tsx    # Futbolcu ve Takım Profili, Galeri Fotoğraf Seçimi
```

---

## 📸 8. EKRAN GÖRÜNTÜLERİ

| Ekran | Açıklama | Görsel |
| :--- | :--- | :---: |
| **Giriş Ekranı (`LoginScreen`)** | ADAMGEREK marka kimliği, e-posta/şifre girişi, şifremi unuttum ve kayıt bağlantısı | ![Giriş Ekranı](docs/screenshots/Screenshot1.jpg) |
| **Ana Ekran (`HomeScreen`)** | Türkçe Nager.Date resmi tatiller kartı, arama çubuğu, ilçe/mevki filtreleri ve `Liste \| Gruplu` görünümü | ![Ana Ekran](docs/screenshots/Screenshot2.jpg) |
| **İlan Oluşturma (`CreateMatchScreen`)** | Saha ve konum alanları, ilçe seçimi, `DateTimePicker` takvim/saat seçici ve hızlı tarih butonları | ![İlan Oluşturma](docs/screenshots/Screenshot3.jpg) |
| **İlan Detayı (`MatchDetailScreen`)** | Saha adı, konum, tarih/saat, aranan mevki, eksik oyuncu sayısı, ücret ve ilan sahibi bilgisi | ![İlan Detayı](docs/screenshots/Screenshot4.jpg) |
| **İlanlarım (`MyListingsScreen`)** | Aktif ve iptal/geçmiş sekmeleri, yeni ilan butonu ve boş liste durumu (`EmptyState`) | ![İlanlarım](docs/screenshots/Screenshot5.jpg) |
| **Profil Ekranı (`ProfileScreen`)** | `expo-image-picker` ile profil & takım fotoğrafı, takım adı ve hesap bilgileri düzenleme | ![Profil Ekranı](docs/screenshots/Screenshot6.jpg) |

---

## 🤖 9. YAPAY ZEKÂ KULLANIM BEYANI

Bu proje geliştirilirken yapay zekâ asistanından kod mimarisi, TypeScript tip tanımlamaları, Firestore kuralları optimizasyonu ve Nager.Date REST API entegrasyonu aşamalarında teknik danışman ve geliştirici yardımcısı olarak faydalanılmıştır. Tüm kodlar üniversite Mobil Programlama dersi kazanımlarına ve yönerge standartlarına uygun olarak titizlikle yapılandırılmış, test edilmiş ve belgelendirilmiştir.

## Android APK İndirme
- EAS Build APK: https://expo.dev/accounts/vatanylmazer/projects/bgp201-250408014-adamgerek/builds/ce53d7ff-2887-426c-9462-16e58b547a52
