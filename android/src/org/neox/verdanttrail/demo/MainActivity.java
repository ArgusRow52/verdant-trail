package org.neox.verdanttrail.demo;

import android.app.Activity;
import android.content.res.AssetFileDescriptor;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

public final class MainActivity extends Activity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final String ROOT = "https://" + HOST + "/game/";
    private WebView game;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(14, 23, 31));
        getWindow().setNavigationBarColor(Color.rgb(14, 23, 31));
        game = new WebView(this);
        game.setBackgroundColor(Color.rgb(14, 23, 31));
        game.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        WebSettings settings = game.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setMediaPlaybackRequiresUserGesture(false);
        game.setWebChromeClient(new WebChromeClient());
        game.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !local(request.getUrl());
            }
            @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (!local(request.getUrl()) || !"GET".equals(request.getMethod())) return error(403, "Forbidden");
                String file = request.getUrl().getPath().substring("/game/".length());
                if (file.isEmpty() || file.indexOf('\\') >= 0) return error(404, "Not found");
                for (String component : file.split("/"))
                    if (component.equals(".") || component.equals("..") || component.isEmpty()) return error(403, "Forbidden");
                if (file.toLowerCase(Locale.ROOT).endsWith(".mp3")) return audio(file, request.getRequestHeaders());
                try {
                    String type = mime(file);
                    return new WebResourceResponse(type, type.startsWith("text/") || type.equals("application/javascript") ? "UTF-8" : null,
                        getAssets().open("game/" + file));
                } catch (IOException ignored) { return error(404, "Not found"); }
            }
        });
        setContentView(game);
        game.loadUrl(ROOT + "index.html?touch=1");
    }

    private static boolean local(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost()) &&
            (uri.getPort() == -1 || uri.getPort() == 443) &&
            uri.getPath() != null && uri.getPath().startsWith("/game/");
    }

    private WebResourceResponse audio(String file, Map<String, String> requestHeaders) {
        String range = null;
        for (Map.Entry<String, String> h : requestHeaders.entrySet())
            if ("range".equalsIgnoreCase(h.getKey())) range = h.getValue();
        AssetFileDescriptor fd = null;
        try {
            fd = getAssets().openFd("game/" + file);
            long size = fd.getLength(), start = 0, end = size - 1;
            if (range != null) {
                if (!range.matches("bytes=(?:[0-9]+-[0-9]*|-[0-9]+)")) {
                    fd.close(); return rangeError(size);
                }
                String[] part = range.substring(6).split("-", -1);
                if (part[0].isEmpty()) start = Math.max(0, size - Long.parseLong(part[1]));
                else {
                    start = Long.parseLong(part[0]);
                    if (!part[1].isEmpty()) end = Math.min(end, Long.parseLong(part[1]));
                }
                if (start < 0 || start >= size || start > end) { fd.close(); return rangeError(size); }
            }
            InputStream stream = fd.createInputStream();
            long left = start;
            while (left > 0) {
                long skipped = stream.skip(left);
                if (skipped <= 0) { stream.close(); return rangeError(size); }
                left -= skipped;
            }
            long length = end - start + 1;
            Map<String, String> headers = new HashMap<>();
            headers.put("Accept-Ranges", "bytes");
            headers.put("Content-Length", Long.toString(length));
            if (range != null) headers.put("Content-Range", "bytes " + start + "-" + end + "/" + size);
            return new WebResourceResponse("audio/mpeg", null, range == null ? 200 : 206,
                range == null ? "OK" : "Partial Content", headers, new LimitedStream(stream, length));
        } catch (IOException | NumberFormatException ignored) {
            if (fd != null) try { fd.close(); } catch (IOException ignoredClose) {}
            return error(404, "Not found");
        }
    }

    private static WebResourceResponse rangeError(long size) {
        Map<String, String> headers = new HashMap<>();
        headers.put("Content-Range", "bytes */" + size);
        return new WebResourceResponse("audio/mpeg", null, 416, "Range Not Satisfiable", headers,
            new ByteArrayInputStream(new byte[0]));
    }

    private static WebResourceResponse error(int status, String message) {
        return new WebResourceResponse("text/plain", "UTF-8", status, message, new HashMap<>(),
            new ByteArrayInputStream(message.getBytes(StandardCharsets.UTF_8)));
    }

    private static String mime(String file) {
        String name = file.toLowerCase(Locale.ROOT);
        if (name.endsWith(".html")) return "text/html";
        if (name.endsWith(".js")) return "application/javascript";
        if (name.endsWith(".css")) return "text/css";
        if (name.endsWith(".png")) return "image/png";
        if (name.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }

    private static final class LimitedStream extends FilterInputStream {
        private long left;
        LimitedStream(InputStream source, long length) { super(source); left = length; }
        @Override public int read() throws IOException {
            if (left <= 0) return -1;
            int value = in.read();
            if (value != -1) left--;
            return value;
        }
        @Override public int read(byte[] b, int offset, int length) throws IOException {
            if (length == 0) return 0;
            if (left <= 0) return -1;
            int read = in.read(b, offset, (int) Math.min(length, left));
            if (read > 0) left -= read;
            return read;
        }
        @Override public long skip(long n) throws IOException {
            if (n <= 0 || left <= 0) return 0;
            long skipped = in.skip(Math.min(n, left));
            left -= skipped;
            return skipped;
        }
        @Override public int available() throws IOException {
            return (int) Math.min(left, in.available());
        }
    }

    @Override public void onBackPressed() {
        game.evaluateJavascript("Boolean(window.verdantAndroidBack && window.verdantAndroidBack())", result -> {
            if (!"true".equals(result)) moveTaskToBack(true);
        });
    }
    @Override protected void onPause() {
        game.evaluateJavascript("window.dispatchEvent(new Event('blur'));if(typeof state!=='undefined'&&state==='world'&&team.length)saveGame();", null);
        game.onPause();
        super.onPause();
    }
    @Override protected void onResume() {
        super.onResume();
        if (game != null) game.onResume();
    }
    @Override protected void onDestroy() {
        if (game != null) game.destroy();
        super.onDestroy();
    }
}
