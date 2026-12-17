/**
 * ADAMGEREK - Cloud Firestore Halı Saha Maç İlanları Servisi
 * addDoc, getDocs, onSnapshot, updateDoc, deleteDoc işlemleri
 */

import {
  collection,
  doc,
  addDoc,
  onSnapshot,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  where,
  QuerySnapshot,
  DocumentData,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from './firebase';
import { MatchListing, MatchFormData, UserProfile } from '../types';

const MATCHES_COLLECTION = 'matches';

// Firestore hata kodlarını anlaşılır Türkçe mesajlara çevirir
export const getFirestoreErrorMessage = (error: unknown): string => {
  const err = error as { code?: string; message?: string };
  switch (err?.code) {
    case 'permission-denied':
      return 'Bu işlem için yetkiniz yok veya Firestore güvenlik kuralları izin vermiyor.';
    case 'unavailable':
      return 'Firestore sunucusuna ulaşılamıyor. İnternet bağlantınızı kontrol edin.';
    case 'not-found':
      return 'Aranan maç ilanı veritabanında bulunamadı.';
    default:
      return err?.message || 'Veritabanı işlemi sırasında beklenmeyen bir hata oluştu.';
  }
};

/**
 * Yeni Halı Saha Maç İlanı Oluşturur (addDoc)
 */
export const createMatchListing = async (
  formData: MatchFormData,
  currentUser: UserProfile
): Promise<string> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error(
      'Firebase bağlantısı henüz yapılandırılmamış. İlan ekleyebilmek için lütfen .env dosyasını doldurun.'
    );
  }

  const neededPlayersNum = parseInt(formData.neededPlayers, 10);
  const priceNum = parseFloat(formData.pricePerPerson);

  const matchData = {
    ownerId: currentUser.uid,
    ownerName: currentUser.displayName,
    ownerUsername: currentUser.username,
    pitchName: formData.pitchName.trim(),
    city: formData.city.trim(),
    district: formData.district.trim(),
    address: formData.address ? formData.address.trim() : '',
    matchDateTime: formData.matchDateTime.toISOString(),
    position: formData.position,
    neededPlayers: isNaN(neededPlayersNum) ? 1 : neededPlayersNum,
    pricePerPerson: isNaN(priceNum) ? 0 : priceNum,
    description: formData.description ? formData.description.trim() : '',
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  const matchesRef = collection(db, MATCHES_COLLECTION);
  const docRef = await addDoc(matchesRef, matchData);
  return docRef.id;
};

/**
 * Tüm Aktif İlanları Gerçek Zamanlı Dinler (onSnapshot)
 */
export const subscribeToAllMatches = (
  onUpdate: (matches: MatchListing[]) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!isFirebaseConfigured || !db) {
    onError(
      new Error(
        'Firebase bağlantı bilgileri bulunamadı (.env yapılandırılmamış). Gerçek zamanlı ilanlar listelenemiyor.'
      )
    );
    return () => {};
  }

  try {
    const matchesRef = collection(db, MATCHES_COLLECTION);
    // Maç tarihine göre sırala
    const q = query(matchesRef, orderBy('matchDateTime', 'asc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const matches: MatchListing[] = [];
        snapshot.forEach((docSnap) => {
          matches.push({
            id: docSnap.id,
            ...(docSnap.data() as Omit<MatchListing, 'id'>),
          });
        });
        onUpdate(matches);
      },
      (error) => {
        console.error('onSnapshot matches hatası:', error);
        onError(new Error('İlanlar alınırken bağlantı hatası oluştu: ' + error.message));
      }
    );

    return unsubscribe;
  } catch (err: unknown) {
    const errorObj = err instanceof Error ? err : new Error('Bilinmeyen sorgu hatası');
    onError(errorObj);
    return () => {};
  }
};

/**
 * Giriş Yapan Kullanıcının Kendi İlanlarını Gerçek Zamanlı Dinler (onSnapshot + where)
 */
export const subscribeToMyMatches = (
  userId: string,
  onUpdate: (matches: MatchListing[]) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!isFirebaseConfigured || !db) {
    onError(new Error('Firebase bağlantısı mevcut değil. İlanlarınız yüklenemedi.'));
    return () => {};
  }

  try {
    const matchesRef = collection(db, MATCHES_COLLECTION);
    const q = query(matchesRef, where('ownerId', '==', userId));

    const unsubscribe = onSnapshot(
      q,
      (snapshot: QuerySnapshot<DocumentData>) => {
        const matches: MatchListing[] = [];
        snapshot.forEach((docSnap) => {
          matches.push({
            id: docSnap.id,
            ...(docSnap.data() as Omit<MatchListing, 'id'>),
          });
        });

        // İlanları oluşturulma tarihine göre azalan sırala
        matches.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
        onUpdate(matches);
      },
      (error) => {
        console.error('subscribeToMyMatches hatası:', error);
        onError(new Error('İlanlarınız alınırken hata oluştu: ' + error.message));
      }
    );

    return unsubscribe;
  } catch (err: unknown) {
    const errorObj = err instanceof Error ? err : new Error('İlanlar dinlenemedi');
    onError(errorObj);
    return () => {};
  }
};

/**
 * İlan Bilgilerini Günceller (updateDoc)
 * Sadece ilanın sahibi güncelleyebilir
 */
export const updateMatchListing = async (
  matchId: string,
  currentUserId: string,
  formData: MatchFormData
): Promise<void> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase yapılandırılmamış.');
  }

  const neededPlayersNum = parseInt(formData.neededPlayers, 10);
  const priceNum = parseFloat(formData.pricePerPerson);

  const matchDocRef = doc(db, MATCHES_COLLECTION, matchId);
  await updateDoc(matchDocRef, {
    pitchName: formData.pitchName.trim(),
    city: formData.city.trim(),
    district: formData.district.trim(),
    address: formData.address ? formData.address.trim() : '',
    matchDateTime: formData.matchDateTime.toISOString(),
    position: formData.position,
    neededPlayers: isNaN(neededPlayersNum) ? 1 : neededPlayersNum,
    pricePerPerson: isNaN(priceNum) ? 0 : priceNum,
    description: formData.description ? formData.description.trim() : '',
    updatedAt: new Date().toISOString(),
  });
};

/**
 * İlanı İptal Eder (Durumu 'cancelled' yapar)
 */
export const cancelMatchListing = async (
  matchId: string,
  currentUserId: string
): Promise<void> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase yapılandırılmamış.');
  }

  const matchDocRef = doc(db, MATCHES_COLLECTION, matchId);
  await updateDoc(matchDocRef, {
    status: 'cancelled',
    updatedAt: new Date().toISOString(),
  });
};

/**
 * İlanı Tamamen Siler (deleteDoc)
 */
export const deleteMatchListing = async (
  matchId: string,
  currentUserId: string
): Promise<void> => {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase yapılandırılmamış.');
  }

  const matchDocRef = doc(db, MATCHES_COLLECTION, matchId);
  await deleteDoc(matchDocRef);
};

/**
 * Tek bir maç ilanını Firestore üzerinden gerçek zamanlı dinler (doc + onSnapshot)
 * İlan düzenlendiğinde veya iptal edildiğinde detay ekranının anlık güncellenmesini sağlar
 */
export const subscribeToMatchById = (
  matchId: string,
  onUpdate: (match: MatchListing | null) => void,
  onError: (error: Error) => void
): (() => void) => {
  if (!isFirebaseConfigured || !db || matchId.startsWith('demo_')) {
    return () => {};
  }

  try {
    const matchDocRef = doc(db, MATCHES_COLLECTION, matchId);
    const unsubscribe = onSnapshot(
      matchDocRef,
      (docSnap) => {
        if (!docSnap.exists()) {
          onUpdate(null);
          return;
        }
        onUpdate({
          id: docSnap.id,
          ...(docSnap.data() as Omit<MatchListing, 'id'>),
        });
      },
      (error) => {
        onError(new Error(getFirestoreErrorMessage(error)));
      }
    );
    return unsubscribe;
  } catch (err: unknown) {
    onError(new Error(getFirestoreErrorMessage(err)));
    return () => {};
  }
};
