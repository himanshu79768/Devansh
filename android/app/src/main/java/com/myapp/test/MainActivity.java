package com.myapp.test;

import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.util.Base64;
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
                // JS → Android bridge for blobs
                webView.addJavascriptInterface(new Object() {
                    @JavascriptInterface
                    public void AndroidBlobBase64(String base64Data) {
                        saveBase64File(base64Data);
                    }
                }, "AndroidBlobBase64");

                MyWebViewClient.enableDownload(webView, this);
            }
        });
    }

    private void saveBase64File(String dataUrl) {
        try {
            String base64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
            byte[] bytes = Base64.decode(base64, Base64.DEFAULT);

            File file = new File(Environment.getExternalStoragePublicDirectory(
                    Environment.DIRECTORY_DOWNLOADS
            ), "downloaded_file.pdf");

            FileOutputStream fos = new FileOutputStream(file);
            fos.write(bytes);
            fos.flush();
            fos.close();

        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
