// Firebase is loaded from a script tag in index.html, so we declare the global variable.
declare const firebase: any;

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAVVyldYwAidSeFQbDC7SF4txCKhBMUSdU",
  authDomain: "accounting-24f6e.firebaseapp.com",
  databaseURL: "https://accounting-24f6e-default-rtdb.firebaseio.com",
  projectId: "accounting-24f6e",
  storageBucket: "accounting-24f6e.appspot.com",
  messagingSenderId: "687294567797",
  appId: "1:687294567797:web:691f533137de9ea00b2f3c",
  measurementId: "G-MTLGZV6X6L"
};

// Initialize Firebase, but only if it hasn't been initialized yet.
// This prevents errors on hot reloads.
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Export the Realtime Database instance for use throughout the app.
export const db = firebase.database();
