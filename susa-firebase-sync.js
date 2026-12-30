// susa-firebase-sync.js (Firebase v10 ESM modular for GitHub Pages)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  onSnapshot,
  collection,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

export const firebaseConfig = {
  apiKey: "AIzaSyAyrdGCbwyp1pdSmEo6oia6Pt2j3OrQhrc",
  authDomain: "susabookings.firebaseapp.com",
  projectId: "susabookings",
  storageBucket: "susabookings.firebasestorage.app",
  messagingSenderId: "977833186493",
  appId: "1:977833186493:web:516d133db3b30a84a193d4",
  measurementId: "G-S00XY6GSDR"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export const STATE_DOC = doc(db, "siteState", "main");

export function stripHeavyBase64(payload) {
  const isData = (v) => typeof v === "string" && v.startsWith("data:");
  const cleanArr = (arr, key = "url") =>
    Array.isArray(arr) ? arr.filter((x) => x && !isData(x[key]) && !isData(x.img)) : [];

  const ayu = payload?.ayubowan || {};
  return {
    ...payload,
    siteLogo: isData(payload?.siteLogo) ? "" : (payload?.siteLogo || ""),
    branding: {
      logoUrl: isData(payload?.branding?.logoUrl) ? "" : (payload?.branding?.logoUrl || "")
    },
    bgVideo: isData(payload?.bgVideo) ? "" : (payload?.bgVideo || ""),
    mapImage: isData(payload?.mapImage) ? "" : (payload?.mapImage || ""),
    ayubowan: {
      left: isData(ayu.left) ? "" : (ayu.left || ""),
      right: isData(ayu.right) ? "" : (ayu.right || ""),
      lotus: isData(ayu.lotus) ? "" : (ayu.lotus || ""),
      animate: ayu.animate !== false
    },
    media: cleanArr(payload?.media, "url"),
    gallery: cleanArr(payload?.gallery, "url")
  };
}

export async function adminSignIn(email, password) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function adminSignOut() {
  return signOut(auth);
}

export function watchAdminAuth(cb) {
  return onAuthStateChanged(auth, cb);
}

export async function publishStateToFirestore(payload) {
  if (!auth.currentUser) {
    throw new Error("Firebase Auth sign-in required before publishing.");
  }
  const safePayload = stripHeavyBase64(payload);
  await setDoc(STATE_DOC, { ...safePayload, updatedAt: serverTimestamp() }, { merge: true });
  return safePayload;
}

export function subscribeLiveState(onUpdate, onError) {
  return onSnapshot(
    STATE_DOC,
    (snap) => {
      if (snap.exists()) onUpdate(snap.data());
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

export async function loadInitialState() {
  const snap = await getDoc(STATE_DOC);
  return snap.exists() ? snap.data() : null;
}

export async function submitBookingToFirestore(booking) {
  return addDoc(collection(db, "bookings"), {
    ...booking,
    status: booking.status || "Pending",
    createdAt: serverTimestamp()
  });
}
