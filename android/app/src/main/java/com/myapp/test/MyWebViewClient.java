package com.myapp.test;

import android.app.DownloadManager;
import android.content.Context;
import android.net.Uri;
import android.os.Environment;
import android.util.Base64;
import android.webkit.MimeTypeMap;
import android.webkit.URLUtil;
import android.webkit.WebView;

import java.io.File;
import java.io.FileOutputStream;

public class MyWebViewClient {

    public static void enableDownload(WebView webView, Context context) {

        webView.setDownloadListener((url, userAgent, contentDisposition, mimeType, contentLength) -> {

            try {

                // 1️⃣ If Blob URL (most React apps use this for download)
                if (url.startsWith("blob:")) {
                    convertBlobToFile(webView, context, url);
                    return;
                }

                // 2️⃣ If Base64 data URL
                if (url.startsWith("data:")) {
                    saveBase64DataUrl(context, url);
                    return;
                }

                // 3️⃣ Normal HTTP/HTTPS download
                if (url.startsWith("http")) {
                    downloadNormal(url, userAgent, contentDisposition, mimeType, context);
                    return;
                }

                // 4️⃣ capacitor://localhost (local bundled file)
                if (url.startsWith("capacitor://")) {
                    convertCapacitorFile(webView, context, url);
                    return;
                }

            } catch (Exception e) {
                e.printStackTrace();
            }
        });
    }

    private static void convertBlobToFile(WebView webView, Context context, String blobUrl) {
        String js =
                "(async () => {" +
                "  const blob = await fetch('" + blobUrl + "').then(r => r.blob());" +
                "  const reader = new FileReader();" +
                "  reader.onloadend = () => window.AndroidBlobBase64(reader.result);" +
                "  reader.readAsDataURL(blob);" +
                "})();";

        webView.evaluateJavascript(js, null);
    }

    private static void convertCapacitorFile(WebView webView, Context context, String url) {
        String js =
                "fetch('" + url + "')" +
                "  .then(r => r.blob())" +
                "  .then(blob => {" +
                "    const reader = new FileReader();" +
                "    reader.onloadend = () => window.AndroidBlobBase64(reader.result);" +
                "    reader.readAsDataURL(blob);" +
                "  });";

        webView.evaluateJavascript(js, null);
    }

    private static void saveBase64DataUrl(Context context, String dataUrl) throws Exception {

        String base64 = dataUrl.substring(dataUrl.indexOf(",") + 1);
        byte[] bytes = Base64.decode(base64, Base64.DEFAULT);

        File file = new File(Environment.getExternalStoragePublicDirectory(
                Environment.DIRECTORY_DOWNLOADS
        ), "downloaded_file.pdf");

        FileOutputStream fos = new FileOutputStream(file);
        fos.write(bytes);
        fos.flush();
        fos.close();
    }

    private static void downloadNormal(
            String url, String userAgent, String contentDisposition,
            String mimeType, Context context
    ) {

        DownloadManager.Request request =
                new DownloadManager.Request(Uri.parse(url));

        request.setMimeType(mimeType);
        request.addRequestHeader("User-Agent", userAgent);
        request.setTitle(URLUtil.guessFileName(url, contentDisposition, mimeType));
        request.setDescription("Downloading...");

        request.setNotificationVisibility(
                DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED
        );

        request.setDestinationInExternalPublicDir(
                Environment.DIRECTORY_DOWNLOADS,
                URLUtil.guessFileName(url, contentDisposition, mimeType)
        );

        DownloadManager dm =
                (DownloadManager) context.getSystemService(Context.DOWNLOAD_SERVICE);

        dm.enqueue(request);
    }
}
