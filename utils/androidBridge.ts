// src/utils/androidBridge.ts

// No need to redeclare - it's already declared in index.tsx

export const isAndroidApp = (): boolean => {
  return typeof window !== 'undefined' && !!window.AndroidInterface;
};

export const downloadPDFAndroid = (base64Data: string, filename: string): void => {
  if (window.AndroidInterface?.saveBase64File) {
    window.AndroidInterface.saveBase64File(base64Data, filename);
  } else {
    console.error('Android download interface not available');
    throw new Error('Android interface not available');
  }
};

export const sharePDFAndroid = async (base64Data: string, filename: string): Promise<void> => {
  if (window.AndroidInterface?.shareBase64File) {
    window.AndroidInterface.shareBase64File(base64Data, filename);
  } else {
    console.error('Android share interface not available');
    throw new Error('Android share interface not available');
  }
};
