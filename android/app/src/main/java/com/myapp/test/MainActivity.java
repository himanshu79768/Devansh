package com.myapp.test;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.util.Base64;
import android.widget.Toast;

import androidx.core.content.FileProvider;

import java.io.File;
import java.io.FileOutputStream;
import android.os.Environment;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        this.bridge.getActivity().runOnUiThread(() -> {
            WebView webView = bridge.getWebView();

            if (webView != null) {
                // JS → Android bridge
                webView.addJavascriptInterface(new AndroidInterface(), "AndroidInterface");
            }
        });
    }

    // This interface receives Base64 PDF from JS and saves/shares it
    public class AndroidInterface {

        @JavascriptInterface
        public void saveBase64File(String base64, String filename) {
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);

                File file = new File(
                    Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_DOWNLOADS),
                    filename
                );

                FileOutputStream fos = new FileOutputStream(file);
                fos.write(bytes);
                fos.flush();
                fos.close();

                runOnUiThread(() -> {
                    Toast.makeText(
                        MainActivity.this, 
                        "Downloaded: " + filename, 
                        Toast.LENGTH_LONG
                    ).show();
                });

            } catch (Exception e) {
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
            try {
                byte[] bytes = Base64.decode(base64, Base64.DEFAULT);

                // Save to cache directory for sharing
                File cacheDir = getCacheDir();
                File file = new File(cacheDir, filename);

                FileOutputStream fos = new FileOutputStream(file);
                fos.write(bytes);
                fos.flush();
                fos.close();

                // Get URI using FileProvider
                Uri fileUri = FileProvider.getUriForFile(
                    MainActivity.this,
                    getApplicationContext().getPackageName() + ".fileprovider",
                    file
                );

                // Create share intent
                Intent shareIntent = new Intent(Intent.ACTION_SEND);
                shareIntent.setType("application/pdf");
                shareIntent.putExtra(Intent.EXTRA_STREAM, fileUri);
                shareIntent.putExtra(Intent.EXTRA_SUBJECT, "Invoice " + filename);
                shareIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);

                runOnUiThread(() -> {
                    startActivity(Intent.createChooser(shareIntent, "Share Invoice"));
                });

            } catch (Exception e) {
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