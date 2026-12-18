import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  sendPasswordResetEmail,
  User as FirebaseUser,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  getDocFromServer,
  setDoc,
  getDoc,
  collection,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  updateDoc,
  increment,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { UserProfile, UserFeedback } from '../types';

// Initialize Firebase App instance safely
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Google Auth Provider configured for popup sign-in
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: 'select_account',
});

// Initialize Cloud Firestore with specified database ID
const dbId =
  firebaseConfig.firestoreDatabaseId && firebaseConfig.firestoreDatabaseId !== '(default)'
    ? firebaseConfig.firestoreDatabaseId
    : undefined;
export const db = dbId ? getFirestore(app, dbId) : getFirestore(app);

// Error Handling Definition
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test connection on boot as mandated by skill
export async function testFirestoreConnection() {
  try {
    if (!db) return;
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error: any) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.warn('Firebase client is offline or initializing.');
    }
  }
}

// Transform Firebase User to App UserProfile
export function mapFirebaseUser(fbUser: FirebaseUser, extraPhone?: string): UserProfile {
  return {
    name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Prompt Engineer',
    email: fbUser.email || '',
    phone: extraPhone || fbUser.phoneNumber || '',
    loggedInAt: new Date().toISOString(),
    uid: fbUser.uid,
    photoURL: fbUser.photoURL || undefined,
  };
}

// Helper: Save user profile to Firestore
export async function syncUserProfileToFirestore(userProfile: UserProfile) {
  if (!userProfile.uid) return;
  const userDocRef = doc(db, 'users', userProfile.uid);
  try {
    await setDoc(
      userDocRef,
      {
        userId: userProfile.uid,
        name: userProfile.name,
        email: userProfile.email,
        phone: userProfile.phone || '',
        photoURL: userProfile.photoURL || '',
        updatedAt: new Date().toISOString(),
      },
      { merge: true }
    );
  } catch (err) {
    console.warn('Could not sync user profile to firestore:', err);
  }
}

// Auth API Methods
export async function signInWithGoogle(): Promise<UserProfile> {
  const result = await signInWithPopup(auth, googleProvider);
  const userProfile = mapFirebaseUser(result.user);
  await syncUserProfileToFirestore(userProfile);
  return userProfile;
}

export async function loginWithEmail(email: string, password: string): Promise<UserProfile> {
  const result = await signInWithEmailAndPassword(auth, email, password);
  let phone = '';
  try {
    const snap = await getDoc(doc(db, 'users', result.user.uid));
    if (snap.exists()) {
      phone = snap.data().phone || '';
    }
  } catch {
    // Non-blocking
  }
  const userProfile = mapFirebaseUser(result.user, phone);
  return userProfile;
}

export async function registerWithEmail(
  name: string,
  email: string,
  password: string,
  phone?: string
): Promise<UserProfile> {
  const result = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) {
    await updateProfile(result.user, { displayName: name.trim() });
  }
  const userProfile = mapFirebaseUser(result.user, phone);
  userProfile.name = name.trim() || userProfile.name;
  userProfile.phone = phone || '';
  await syncUserProfileToFirestore(userProfile);
  return userProfile;
}

export async function resetPassword(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email);
}

export async function logOutFirebase(): Promise<void> {
  await signOut(auth);
}

// Persistent Community Feedback in Firestore (Never erased upon app updates or rebuilds)
export async function saveFeedbackToFirestore(feedback: UserFeedback): Promise<void> {
  try {
    const feedbackDocRef = doc(db, 'feedbacks', feedback.id);
    await setDoc(feedbackDocRef, {
      id: feedback.id,
      userName: feedback.userName,
      userEmail: feedback.userEmail,
      rating: feedback.rating,
      experience: feedback.experience,
      improvementsRequested: feedback.improvementsRequested || '',
      timestamp: feedback.timestamp || new Date().toISOString(),
      likesCount: feedback.likesCount || 1,
    });
  } catch (err) {
    console.warn('[Firestore] Could not save feedback to cloud:', err);
  }
}

export async function fetchFeedbacksFromFirestore(): Promise<UserFeedback[]> {
  try {
    const feedbacksRef = collection(db, 'feedbacks');
    const q = query(feedbacksRef, orderBy('timestamp', 'desc'));
    const snapshot = await getDocs(q);
    const items: UserFeedback[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data();
      items.push({
        id: data.id || docSnap.id,
        userName: data.userName || 'Anonymous Creator',
        userEmail: data.userEmail || '',
        rating: data.rating || 5,
        experience: data.experience || '',
        improvementsRequested: data.improvementsRequested || '',
        timestamp: data.timestamp || new Date().toISOString(),
        likesCount: data.likesCount || 1,
      });
    });
    return items;
  } catch (err) {
    console.warn('[Firestore] Error fetching feedbacks from cloud:', err);
    return [];
  }
}

export function subscribeToFeedbacks(callback: (feedbacks: UserFeedback[]) => void): () => void {
  try {
    const feedbacksRef = collection(db, 'feedbacks');
    const q = query(feedbacksRef, orderBy('timestamp', 'desc'));
    return onSnapshot(
      q,
      (snapshot) => {
        const items: UserFeedback[] = [];
        snapshot.forEach((docSnap) => {
          const data = docSnap.data();
          items.push({
            id: data.id || docSnap.id,
            userName: data.userName || 'Anonymous Creator',
            userEmail: data.userEmail || '',
            rating: data.rating || 5,
            experience: data.experience || '',
            improvementsRequested: data.improvementsRequested || '',
            timestamp: data.timestamp || new Date().toISOString(),
            likesCount: data.likesCount || 1,
          });
        });
        if (items.length > 0) {
          callback(items);
        }
      },
      (err) => {
        console.warn('[Firestore] Feedbacks subscription warning:', err);
      }
    );
  } catch (err) {
    console.warn('[Firestore] Could not establish feedbacks listener:', err);
    return () => {};
  }
}

export async function likeFeedbackInFirestore(feedbackId: string): Promise<void> {
  try {
    const feedbackDocRef = doc(db, 'feedbacks', feedbackId);
    await updateDoc(feedbackDocRef, {
      likesCount: increment(1),
    });
  } catch (err) {
    console.warn('[Firestore] Could not increment feedback like:', err);
  }
}
