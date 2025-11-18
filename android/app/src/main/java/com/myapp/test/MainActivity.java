package com.myapp.test;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.util.Log;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import com.getcapacitor.BridgeActivity;

import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;

public class MainActivity extends BridgeActivity {

    private static final String TAG = "MainActivity";
    private long backPressedTime = 0;

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        Log.d(TAG, "MainActivity onCreate called");

        this.bridge.getActivity().runOnUiThread(() -> {
            WebView webView = bridge.getWebView();

            if (webView != null) {
                Log.d(TAG, "WebView found, adding AndroidInterface");
                webView.addJavascriptInterface(new AndroidInterface(), "AndroidInterface");
                webView.getSettings().setJavaScriptEnabled(true);
            } else {
                Log.e(TAG, "WebView is null!");
            }
        });
    }

    @Override
    public void onBackPressed() {
        WebView webView = this.bridge.getWebView();
        
        if (webView != null) {
            // Send event to React to handle navigation
            webView.evaluateJavascript(
                "window.dispatchEvent(new Event('android-back-button'));",
                null
            );
            
            // Wait a bit and check if we're at root
            new android.os.Handler().postDelayed(() -> {
                webView.evaluateJavascript(
                    "(function() { return window.location.hash; })();",
                    hash -> {
                        String currentHash = hash != null ? hash.replace("\"", "") : "";
                        
                        Log.d(TAG, "Current hash: " + currentHash);
                        
                        // Check if at root paths (HashRouter uses #/)
                        if (currentHash.equals("") || currentHash.equals("#/") || currentHash.equals("#/dashboard")) {
                            // At root - show "press again to exit" toast
                            if (backPressedTime + 2000 > System.currentTimeMillis()) {
                                // User pressed back twice within 2 seconds - exit app
                                finishAffinity();
                            } else {
                                // Show toast
                                Toast.makeText(MainActivity.this, "Press back again to exit", Toast.LENGTH_SHORT).show();
                                backPressedTime = System.currentTimeMillis();
                            }
                        }
                    }
                );
            }, 150);
        } else {
            super.onBackPressed();
        }
    }

    public class AndroidInterface {

        @JavascriptInterface
        public void saveBase64File(String base64, String filename) {
            Log.d(TAG, "saveBase64File called with filename: " + filename);
            
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                Log.d(TAG, "Base64 decoded, bytes length: " + bytes.length);

                if (android.os.Build.VERSION.SDK_INT >= android.os.Build.VERSION_CODES.Q) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.MediaColumns.DISPLAY_NAME, filename);
                    values.put(MediaStore.MediaColumns.MIME_TYPE, "application/pdf");
                    values.put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS);

                    ContentResolver resolver = getContentResolver();
                    Uri uri = resolver.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);

                    if (uri != null) {
                        OutputStream outputStream = resolver.openOutputStream(uri);
                        if (outputStream != null) {
                            outputStream.write(bytes);
                            outputStream.close();
                            Log.d(TAG, "File saved successfully via MediaStore");
                        }
                    }
                } else {
                    File file = new File(
                        Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                        filename
                    );

                    FileOutputStream fos = new FileOutputStream(file);
                    fos.write(bytes);
                    fos.flush();
                    fos.close();

                    Log.d(TAG, "File saved successfully at: " + file.getAbsolutePath());
                }

                runOnUiThread(() -> {
                    Toast.makeText(
                        MainActivity.this, 
                        "Downloaded: " + filename, 
                        Toast.LENGTH_LONG
                    ).show();
                });

            } catch (Exception e) {
                Log.e(TAG, "Error saving file", e);
                e.printStackTrace();
                runOnUiThread(() -> {
                    Toast.makeText(
                        MainActivity.this, 
                        "Download failed: " + e.getMessage(), 
                        Toast.LENGTH_LONG
                    ).show();
                });
            }
        }

        @JavascriptInterface
        public void shareBase64File(String base64, String filename) {
            Log.d(TAG, "shareBase64File called with filename: " + filename);
            
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);
                Log.d(TAG, "Base64 decoded for share, bytes length: " + bytes.length);

                File cacheDir = getCacheDir();
                File file = new File(cacheDir, filename);

                FileOutputStream fos = new FileOutputStream(file);
                fos.write(bytes);
                fos.flush();
                fos.close();

                Log.d(TAG, "File saved to cache at: " + file.getAbsolutePath());

                String authority = getApplicationContext().getPackageName() + ".fileprovider";
                Log.d(TAG, "FileProvider authority: " + authority);
                
                Uri fileUri = FileProvider.getUriForFile(
                    MainActivity.this,
                    authority,
                    file
                );

                Log.d(TAG, "FileProvider URI: " + fileUri.toString());

                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("application/pdf");
                shareIntent.putExtra(Intent.EXTRA_STREAM, fileUri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, "Invoice " + filename);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                runOnUiThread(() -> {
                    startActivity(Intent.createChooser(shareIntent, "Share Invoice"));
                });

                Log.d(TAG, "Share intent launched successfully");

            } catch (Exception e) {
                Log.e(TAG, "Error sharing file", e);
                e.printStackTrace();
                runOnUiThread(() -> {
                    Toast.makeText(
                        MainActivity.this, 
                        "Share failed: " + e.getMessage(), 
                        Toast.LENGTH_LONG
                    ).show();
                });
            }
        }
    }
}
