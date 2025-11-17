// 💥 Add this BEFORE React imports (so the global bridge exists early)
declare global {
  interface Window {
    sendBase64ToAndroid?: (base64: string, filename?: string) => void;
    AndroidInterface?: {
      saveBase64File: (base64: string, filename: string) => void;
    };
  }
}

// Global JS → Android bridge
window.sendBase64ToAndroid = function (base64Data, filename = "invoice.pdf") {
  if (window.AndroidInterface && window.AndroidInterface.saveBase64File) {
    window.AndroidInterface.saveBase64File(base64Data, filename);
  } else {
    console.warn("Android interface not initialized.");
  }
};

// -------------------------------------------------------------------

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

const rootElement = document.getElementById('root');
if (!rootElement) {
  throw new Error("Could not find root element to mount to");
}

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
