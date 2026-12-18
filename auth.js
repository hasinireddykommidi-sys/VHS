import { auth, db } from "./firebase.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
  collection,
  addDoc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

const $ = (id) => document.getElementById(id);
const authGate = $("vhsAuthGate");
const dashboard = $("vhsDashboard");
const toolbar = $("vhsVisualizerToolbar");
const accountControls = $("vhsAccountControls");
const message = $("vhsAuthMessage");
const loginForm = $("vhsLoginForm");
const signupForm = $("vhsSignupForm");
let currentUser = null;

function setMessage(text, type = "info") {
  message.textContent = text;
  message.dataset.type = type;
}

function setBusy(form, busy, label) {
  const button = form.querySelector('button[type="submit"]');
  button.disabled = busy;
  if (busy) {
    button.dataset.originalLabel = button.textContent;
    button.textContent = label;
  } else if (button.dataset.originalLabel) {
    button.textContent = button.dataset.originalLabel;
    delete button.dataset.originalLabel;
  }
}

function showAuthMode(mode) {
  const signup = mode === "signup";
  loginForm.hidden = signup;
  signupForm.hidden = !signup;
  $("vhsShowLogin").classList.toggle("active", !signup);
  $("vhsShowSignup").classList.toggle("active", signup);
  $("vhsShowLogin").setAttribute("aria-selected", String(!signup));
  $("vhsShowSignup").setAttribute("aria-selected", String(signup));
  $("vhsAuthTitle").textContent = signup ? "Create your account" : "Welcome back";
  $("vhsAuthSubtitle").textContent = signup
    ? "Create an account to save your learning progress."
    : "Sign in to continue your DSA learning journey.";
  setMessage("");
}

function friendlyError(error) {
  const known = {
    "auth/email-already-in-use": "An account with this email already exists. Try logging in.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/weak-password": "Choose a password with at least 6 characters.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/user-not-found": "No account was found for this email. Create an account first.",
    "auth/wrong-password": "Email or password is incorrect.",
    "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
    "auth/network-request-failed": "Network error. Check your internet connection.",
    "permission-denied": "Firestore denied this request. Check that the supplied Firestore Security Rules are published."
  };
  return known[error.code] || error.message || "Something went wrong. Please try again.";
}

async function createOrUpdateUserProfile(user, isNewUser = false) {
  const userRef = doc(db, "users", user.uid);
  const snapshot = await getDoc(userRef);
  const displayName = user.displayName || user.email?.split("@")[0] || "VHS learner";

  if (!snapshot.exists()) {
    await setDoc(userRef, {
      uid: user.uid,
      displayName,
      email: user.email,
      createdAt: serverTimestamp(),
      lastLoginAt: serverTimestamp()
    });
  } else {
    await setDoc(userRef, {
      displayName,
      email: user.email,
      lastLoginAt: serverTimestamp()
    }, { merge: true });
  }
}

function enterApp(user) {
  currentUser = user;
  window.VHS_CURRENT_USER = { uid: user.uid, email: user.email, displayName: user.displayName };
  authGate.hidden = true;
  dashboard.hidden = false;
  // Refresh dashboard panels after the authenticated dashboard becomes visible.
  window.VHS_RENDER_DASHBOARD?.();
  accountControls.hidden = false;
  $("vhsUserLabel").textContent = user.displayName || user.email || "Signed in";
  document.body.classList.add("vhs-authenticated");
  setMessage("");
  window.dispatchEvent(new CustomEvent("vhs:authenticated", {
    detail: { uid: user.uid, email: user.email, displayName: user.displayName }
  }));
}

function leaveApp() {
  currentUser = null;
  window.VHS_CURRENT_USER = null;
  authGate.hidden = false;
  dashboard.hidden = true;
  toolbar.hidden = true;
  accountControls.hidden = true;
  document.body.classList.remove("vhs-authenticated", "vhs-visualizer-open");
  setMessage("Sign in to access your VHS learning dashboard.");
}

$("vhsShowLogin").addEventListener("click", () => showAuthMode("login"));
$("vhsShowSignup").addEventListener("click", () => showAuthMode("signup"));

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(loginForm, true, "Signing in…");
  setMessage("Signing in…");
  try {
    const email = $("vhsLoginEmail").value.trim();
    const password = $("vhsLoginPassword").value;
    const credential = await signInWithEmailAndPassword(auth, email, password);
    await createOrUpdateUserProfile(credential.user);
  } catch (error) {
    setMessage(friendlyError(error), "error");
  } finally {
    setBusy(loginForm, false);
  }
});

signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setBusy(signupForm, true, "Creating account…");
  setMessage("Creating your account…");
  try {
    const displayName = $("vhsSignupName").value.trim();
    const email = $("vhsSignupEmail").value.trim();
    const password = $("vhsSignupPassword").value;
    if (displayName.length < 2) throw new Error("Display name must contain at least 2 characters.");
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName });
    await createOrUpdateUserProfile(credential.user, true);
  } catch (error) {
    setMessage(friendlyError(error), "error");
  } finally {
    setBusy(signupForm, false);
  }
});

$("vhsLogoutButton").addEventListener("click", async () => {
  $("vhsLogoutButton").disabled = true;
  try {
    await signOut(auth);
  } catch (error) {
    console.error("VHS logout failed:", error);
    setMessage(friendlyError(error), "error");
  } finally {
    $("vhsLogoutButton").disabled = false;
  }
});

async function initializeAuthentication() {
  try {
    await setPersistence(auth, browserLocalPersistence);
    onAuthStateChanged(auth, async (user) => {
      if (!user) {
        leaveApp();
        return;
      }
      try {
        await createOrUpdateUserProfile(user);
        enterApp(user);
      } catch (error) {
        console.error("Unable to load/create the VHS profile:", error);
        authGate.hidden = false;
        dashboard.hidden = true;
        setMessage("Signed in, but your profile could not be saved. " + friendlyError(error), "error");
      }
    });
  } catch (error) {
    console.error("Firebase initialization failed:", error);
    setMessage("Could not connect to Firebase. Check your internet connection and Firebase configuration. " + friendlyError(error), "error");
  }
}

showAuthMode("login");
initializeAuthentication();


// Profile edits and category quiz results are associated with the authenticated UID.
window.addEventListener("vhs:profile-update", async (event) => {
  if (!currentUser) return;
  const displayName = String(event.detail?.displayName || "").trim();
  if (displayName.length < 2 || displayName.length > 40) return;
  try {
    await updateProfile(currentUser, { displayName });
    await setDoc(doc(db, "users", currentUser.uid), {
      displayName, email: currentUser.email, lastLoginAt: serverTimestamp()
    }, { merge: true });
    window.VHS_CURRENT_USER = { uid: currentUser.uid, email: currentUser.email, displayName };
    $("vhsUserLabel").textContent = displayName;
    window.dispatchEvent(new CustomEvent("vhs:profile-updated"));
  } catch (error) {
    $("vhsProfileMessage").textContent = friendlyError(error);
  }
});

window.addEventListener("vhs:quiz-completed", async (event) => {
  if (!currentUser || !event.detail) return;
  try {
    await addDoc(collection(db, "users", currentUser.uid, "progress"), {
      type: "category-quiz",
      category: event.detail.category,
      score: event.detail.score,
      total: event.detail.total,
      percent: event.detail.percent,
      completedAt: serverTimestamp()
    });
  } catch (error) {
    console.error("Unable to sync category quiz result:", error);
  }
});
