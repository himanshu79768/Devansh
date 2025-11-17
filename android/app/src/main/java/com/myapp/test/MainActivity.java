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
                // JS → Android bridge
                webView.addJavascriptInterface(new AndroidInterface(), "AndroidInterface");
            }
        });
    }

    // This interface receives Base64 PDF from JS and saves it to Downloads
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

            } catch (Exception e) {
                e.printStackTrace();
            }
        }
    }
}
