package com.myapp.test;

import android.os.Bundle;
import android.webkit.WebView;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        // Make sure WebView is ready before adding download listener
        this.bridge.getActivity().runOnUiThread(() -> {
            WebView webView = bridge.getWebView();
            if (webView != null) {
                MyWebViewClient.enableDownload(webView, this);
            }
        });
    }
}
