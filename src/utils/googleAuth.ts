// Real Google login via Firebase Auth (existing voxclone-21db2 project).
// No manual Gmail typing: user picks from Google account chooser popup.
import { initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut, onAuthStateChanged, type User } from "firebase/auth";
const app = initializeApp({ apiKey: "AIzaSyAHNU09l7VJuUtGiqAZDRLXsKNwp3cR0Ms", authDomain: "voxclone-21db2.firebaseapp.com", projectId: "voxclone-21db2" }, "multiai");
export const auth = getAuth(app);
export interface GoogleUser { name: string; email: string; photo: string; uid: string; }
const toUser = (u: User | null): GoogleUser | null => u && u.email ? { name: u.displayName || u.email, email: u.email.toLowerCase(), photo: u.photoURL || "", uid: u.uid } : null;
export function watchGoogleUser(cb: (u: GoogleUser | null) => void) {
  return onAuthStateChanged(auth, (u) => {
    const gu = toUser(u);
    if (gu) localStorage.setItem("multiai_main_gmail", gu.email); else localStorage.removeItem("multiai_main_gmail");
    cb(gu);
  });
}
export async function googleLogin(): Promise<GoogleUser> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const cred = await signInWithPopup(auth, provider);
  const gu = toUser(cred.user);
  if (!gu) throw new Error("Google email পাওয়া যায়নি");
  return gu;
}
export async function googleLogout() { await signOut(auth); localStorage.removeItem("multiai_main_gmail"); }
export async function googleIdToken(): Promise<string> {
  try { return auth.currentUser ? await auth.currentUser.getIdToken() : ""; } catch { return ""; }
}
export function googleErrorText(e: any): string {
  const c = String(e?.code || e?.message || e || "");
  if (c.includes("unauthorized-domain")) return "এই website domain Google login-এ এখনো allow করা নাই (Firebase Console → Authentication → Settings → Authorized domains → shuvoahmed004.github.io add করতে হবে)।";
  if (c.includes("popup-closed") || c.includes("cancelled")) return "Google login বন্ধ করা হইছে, আবার চেষ্টা করো।";
  if (c.includes("popup-blocked")) return "Popup block হইছে — browser-এ popup allow করে আবার চেষ্টা করো।";
  return "Google login হয়নি: " + c;
}
