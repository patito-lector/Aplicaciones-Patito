package cl.patitolector.tiendita;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentValues;
import android.content.Intent;
import android.graphics.Color;
import android.graphics.Insets;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;
import java.io.ByteArrayInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.HashMap;
import java.util.Map;

/** El juego viene dentro de la app. De internet solo se lee el stock de patitolector.cl. */
public class Tiendita extends Activity {
    private static final String CASA = "appassets.androidplatform.net"; // dominio reservado por Google para archivos locales
    private static final String INICIO = "https://" + CASA + "/juego/index.html";
    private static final String STOCK = "/wp-json/wc/store/v1/products";
    private WebView web;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (Build.VERSION.SDK_INT >= 28) {
            WindowManager.LayoutParams p = getWindow().getAttributes();
            p.layoutInDisplayCutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            getWindow().setAttributes(p);
        }
        abre();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::atras);
        }
    }

    private void abre() {
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(127, 196, 222));
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setWebViewClient(new Cliente());
        web.addJavascriptInterface(new Puente(), "PatitoApp");
        FrameLayout marco = new FrameLayout(this);
        marco.setBackgroundColor(Color.rgb(127, 196, 222));
        marco.addView(web);
        if (Build.VERSION.SDK_INT >= 30) marco.setOnApplyWindowInsetsListener((v, i) -> { // que el teclado no tape lo que se escribe
            v.setPadding(0, 0, 0, i.getInsets(WindowInsets.Type.ime()).bottom);
            return v.onApplyWindowInsets(new WindowInsets.Builder(i).setInsets(WindowInsets.Type.ime(), Insets.NONE).build());
        });
        setContentView(marco);
        web.loadUrl(INICIO);
    }

    private void atras() {
        web.evaluateJavascript("window.PATITO_ATRAS ? PATITO_ATRAS() : false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
    }

    // Desde Android 13 lo atiende el aviso registrado en onCreate. Esto es para los teléfonos anteriores.
    @SuppressLint("GestureBackNavigation") @Override public void onBackPressed() { atras(); }
    @Override protected void onPause() { web.onPause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
    @Override public void onWindowFocusChanged(boolean f) { super.onWindowFocusChanged(f); if (f) pantallaCompleta(); }

    @SuppressWarnings("deprecation")
    private void pantallaCompleta() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c == null) return;
            c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            c.hide(WindowInsets.Type.systemBars());
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    private class Cliente extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (!CASA.equals(u.getHost())) return null;
            String p = u.getPath() == null ? "" : u.getPath();
            try {
                if (p.equals(STOCK)) return stock(u);
                if (p.startsWith("/juego/") && !p.contains("..")) return new WebResourceResponse(tipo(p), p.matches(".*\\.(html|js|css)$") ? "utf-8" : null, getAssets().open(p.substring(1)));
            } catch (IOException e) { /* sin internet o sin archivo: el juego sigue con lo que tiene */ }
            return new WebResourceResponse("text/plain", "utf-8", 404, "No encontrado", new HashMap<>(), new ByteArrayInputStream(new byte[0]));
        }

        private WebResourceResponse stock(Uri u) throws IOException {
            HttpURLConnection c = (HttpURLConnection) new URL("https://patitolector.cl" + STOCK + "?" + u.getEncodedQuery()).openConnection();
            c.setConnectTimeout(10000);
            c.setReadTimeout(15000);
            if (c.getResponseCode() != 200) { c.disconnect(); throw new IOException(); }
            Map<String, String> h = new HashMap<>();
            String n = c.getHeaderField("X-WP-TotalPages");
            if (n != null) h.put("X-WP-TotalPages", n);
            return new WebResourceResponse("application/json", "utf-8", 200, "OK", h, c.getInputStream());
        }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
            Uri u = r.getUrl();
            if (CASA.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (RuntimeException e) { /* no hay navegador */ }
            return true;
        }

        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            ((ViewGroup) web.getParent()).removeView(web);
            web.destroy();
            abre(); // la partida está guardada: se vuelve a la portada
            return true;
        }
    }

    private static String tipo(String p) {
        switch (p.substring(p.lastIndexOf('.') + 1)) {
            case "html": return "text/html";
            case "js": return "text/javascript";
            case "css": return "text/css";
            case "png": return "image/png";
            case "jpg": return "image/jpeg";
            case "webp": return "image/webp";
            case "woff2": return "font/woff2";
            default: return "application/octet-stream";
        }
    }

    /** Lo que el navegador haría solo: guardar la tarjeta, compartirla y copiar un texto. */
    private class Puente {
        @JavascriptInterface public boolean guarda(String nombre, String datos) {
            byte[] foto = Base64.decode(datos, Base64.DEFAULT);
            if (Build.VERSION.SDK_INT < 29) return comparte(datos, "");
            ContentValues v = new ContentValues();
            v.put(MediaStore.Images.Media.DISPLAY_NAME, nombre);
            v.put(MediaStore.Images.Media.MIME_TYPE, "image/jpeg");
            v.put(MediaStore.Images.Media.RELATIVE_PATH, "Pictures/Patito Lector");
            Uri u = getContentResolver().insert(MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v);
            if (u == null) return false;
            try (OutputStream o = getContentResolver().openOutputStream(u)) { o.write(foto); return true; }
            catch (IOException | RuntimeException e) { getContentResolver().delete(u, null, null); return false; }
        }

        @JavascriptInterface public boolean comparte(String datos, String texto) {
            try (OutputStream o = new FileOutputStream(Fotos.archivo(Tiendita.this))) { o.write(Base64.decode(datos, Base64.DEFAULT)); }
            catch (IOException e) { return false; }
            Intent i = new Intent(Intent.ACTION_SEND).setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, Fotos.DIRECCION).putExtra(Intent.EXTRA_TEXT, texto);
            i.setClipData(ClipData.newRawUri("", Fotos.DIRECCION));
            i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            runOnUiThread(() -> startActivity(Intent.createChooser(i, null)));
            return true;
        }

        @JavascriptInterface public void copia(String texto) {
            runOnUiThread(() -> getSystemService(ClipboardManager.class).setPrimaryClip(ClipData.newPlainText("Patito Lector", texto)));
        }
    }
}
