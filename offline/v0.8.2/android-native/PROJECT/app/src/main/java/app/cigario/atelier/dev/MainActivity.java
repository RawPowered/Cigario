package app.cigario.atelier.dev;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.content.ActivityNotFoundException;
import android.content.res.AssetManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.util.Log;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONObject;
import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.HashMap;
import java.util.Locale;
import java.util.Map;

/** Bundled Cigario UI: native Android WebView shell, NO INTERNET permission. */
public final class MainActivity extends Activity {
    private static final String TAG = "CigarioAtelier";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String START = "https://" + HOST + "/";
    private static final int FILE_REQUEST = 701;
    private static final int SAVE_ARCHIVE_REQUEST = 702;
    private String pendingArchiveContent;
    private WebView web;
    private FrameLayout root;
    private android.webkit.ValueCallback<Uri[]> pendingFile;
    private long backPressedAt;
    private boolean immersiveActive;

    @SuppressLint("SetJavaScriptEnabled")
    @Override public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_RESIZE);
        applyTheme("earth");
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(16,26,21));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(16,26,21));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        root.addView(web, new FrameLayout.LayoutParams(-1,-1));
        setContentView(root);
        root.setOnApplyWindowInsetsListener((v, insets) -> {
            final int top, bottom;
            if (Build.VERSION.SDK_INT >= 30) {
                android.graphics.Insets bars = insets.getInsets(WindowInsets.Type.statusBars() |
                    WindowInsets.Type.navigationBars() | WindowInsets.Type.displayCutout());
                top = bars.top; bottom = bars.bottom;
            } else {
                top = insets.getSystemWindowInsetTop();
                bottom = insets.getSystemWindowInsetBottom();
            }
            v.setPadding(0, immersiveActive ? 0 : top, 0, immersiveActive ? 0 : bottom);
            return insets;
        });
        root.requestApplyInsets();
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setSupportMultipleWindows(false);
        settings.setGeolocationEnabled(false);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setSafeBrowsingEnabled(true);
        web.addJavascriptInterface(new HostBridge(), "CigarioHost");
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onConsoleMessage(ConsoleMessage message) {
                if (BuildConfig.DEBUG) Log.d(TAG, "Web: " + message.messageLevel() + " " + message.message());
                return true;
            }
            @Override public boolean onShowFileChooser(WebView view,
                    android.webkit.ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pendingFile != null) pendingFile.onReceiveValue(null);
                pendingFile = callback;
                Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType("*/*");
                String[] types = params.getAcceptTypes();
                if (types != null && types.length > 0 && !types[0].isEmpty()) {
                    intent.setType(types[0]);
                    if (types.length > 1) intent.putExtra(Intent.EXTRA_MIME_TYPES, types);
                }
                try {
                    startActivityForResult(intent, FILE_REQUEST);
                } catch (ActivityNotFoundException ex) {
                    pendingFile = null;
                    callback.onReceiveValue(null);
                    Toast.makeText(MainActivity.this, "File picker unavailable", Toast.LENGTH_LONG).show();
                }
                return true;
            }
        });
        web.setWebViewClient(new OfflineClient());
        loadLocalStart();
    }

    // Loading the main HTML as data from the APK avoids ANY network request,
    // including during the initial native WebView boot. Relative resources then
    // use the synthetic HTTPS origin and are served by OfflineClient below.
    private void loadLocalStart() {
        try (InputStream input = getAssets().open("web/index.html")) {
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] buffer = new byte[8192];
            int n;
            while ((n = input.read(buffer)) >= 0) bytes.write(buffer, 0, n);
            String html = new String(bytes.toByteArray(), StandardCharsets.UTF_8);
            web.loadDataWithBaseURL(START, html, "text/html", "UTF-8", null);
        } catch (IOException ex) {
            new AlertDialog.Builder(this).setTitle("Cigario files missing")
                .setMessage("The app package is incomplete. Please send BUILD-LOG.txt to the developer.")
                .setPositiveButton("Close", (dialog,which) -> finish()).show();
        }
    }

    private final class HostBridge {
        @JavascriptInterface public void setTheme(String id) {
            if (id != null) runOnUiThread(() -> applyTheme(id));
        }
        /** App-controlled immersive display. The user can exit in DOM or using Android Back. */
        @JavascriptInterface public void setImmersive(boolean enabled) {
            runOnUiThread(() -> applyImmersive(enabled));
        }
        @JavascriptInterface public void savePortableFile(String name, String payload) {
            if (payload == null || payload.length() > 8 * 1024 * 1024 || name == null ||
                !name.matches("Cigario-[A-Za-z0-9-]{1,80}\\.(cigario|csv)")) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this,"Invalid archive request",Toast.LENGTH_LONG).show());return;
            }
            runOnUiThread(() -> {
                if (pendingArchiveContent != null) {
                    Toast.makeText(MainActivity.this,"Finish the previous save first",Toast.LENGTH_SHORT).show();return;
                }
                pendingArchiveContent=payload;
                Intent intent=new Intent(Intent.ACTION_CREATE_DOCUMENT);
                intent.addCategory(Intent.CATEGORY_OPENABLE);
                intent.setType(name.endsWith(".csv")?"text/csv":"application/json");
                intent.putExtra(Intent.EXTRA_TITLE,name);
                try { startActivityForResult(intent,SAVE_ARCHIVE_REQUEST); }
                catch (ActivityNotFoundException ex) {pendingArchiveContent=null;
                    Toast.makeText(MainActivity.this,"No document storage provider found",Toast.LENGTH_LONG).show();}
            });
        }
    }

    /** Edge-to-edge first-person showroom, without granting any new Android permissions. */
    private void applyImmersive(boolean enabled) {
        if (immersiveActive == enabled) return;
        immersiveActive = enabled;
        final View decor = getWindow().getDecorView();
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(!enabled);
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                if (enabled) {
                    controller.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                    controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                } else {
                    controller.show(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                }
            }
        } else {
            int flags = decor.getSystemUiVisibility();
            final int immersive = View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN |
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            flags = enabled ? (flags | immersive) : (flags & ~immersive);
            decor.setSystemUiVisibility(flags);
        }
        if (root != null) {
            if (enabled) root.setPadding(0, 0, 0, 0);
            else root.requestApplyInsets();
        }
    }

    private void applyTheme(String id) {
        int background;
        boolean light = false;
        switch (id) {
            case "leather-black": background=Color.rgb(11,12,12); break;
            case "marble-white": background=Color.rgb(246,243,237); light=true; break;
            case "tobacco-brown": background=Color.rgb(32,20,17); break;
            default: background=Color.rgb(16,26,21); break;
        }
        getWindow().setStatusBarColor(background);
        getWindow().setNavigationBarColor(background);
        View decor = getWindow().getDecorView();
        int flags = decor.getSystemUiVisibility() &
            ~(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
        if (light) flags |= View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR;
        decor.setSystemUiVisibility(flags);
        if (root != null) root.setBackgroundColor(background);
        if (web != null) web.setBackgroundColor(background);
    }

    private final class OfflineClient extends WebViewClient {
        @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            Uri uri=request.getUrl();
            return !"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost());
        }
        @Override public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri uri=request.getUrl();
            if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost())) return error(403,"Blocked");
            String path=uri.getPath();
            if (path == null || "/".equals(path)) path="/index.html";
            if (!path.startsWith("/") || path.contains("..") || path.contains("\\") ||
                !path.matches("/[A-Za-z0-9_./-]+")) return error(400,"Invalid local asset");
            String asset="web"+path;
            try {
                InputStream data=getAssets().open(asset,AssetManager.ACCESS_STREAMING);
                String mime=mimeFor(path);
                Map<String,String> headers=new HashMap<>();
                headers.put("X-Content-Type-Options","nosniff");
                headers.put("Cache-Control","no-cache");
                String encoding=(mime.startsWith("text/") || mime.contains("javascript") ||
                    mime.contains("json")) ? "UTF-8" : null;
                return new WebResourceResponse(mime,encoding,200,"OK",headers,data);
            } catch (IOException e) {
                Log.e(TAG,"Missing bundled asset: " + asset);
                return error(404,"Asset not bundled");
            }
        }
        @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request.isForMainFrame()) runOnUiThread(() -> new AlertDialog.Builder(MainActivity.this)
                .setTitle("Cigario could not open")
                .setMessage("A bundled application file failed to load. Please share BUILD-LOG.txt and TEST-LOG.txt.")
                .setPositiveButton("Retry",(dialog,which) -> loadLocalStart())
                .setNegativeButton("Close",(dialog,which) -> finish()).show());
        }
    }
    private static WebResourceResponse error(int code,String message) {
        return new WebResourceResponse("text/plain","UTF-8",code,message,
            Collections.singletonMap("Cache-Control","no-store"),
            new ByteArrayInputStream(message.getBytes(StandardCharsets.UTF_8)));
    }
    private static String mimeFor(String path) {
        String s=path.toLowerCase(Locale.US);
        if (s.endsWith(".html")) return "text/html";
        if (s.endsWith(".css")) return "text/css";
        if (s.endsWith(".js")) return "text/javascript";
        if (s.endsWith(".json") || s.endsWith(".webmanifest")) return "application/json";
        if (s.endsWith(".webp")) return "image/webp";
        if (s.endsWith(".png")) return "image/png";
        if (s.endsWith(".svg")) return "image/svg+xml";
        return "application/octet-stream";
    }
    @SuppressWarnings("deprecation")
    @Override protected void onActivityResult(int requestCode,int resultCode,Intent data) {
        super.onActivityResult(requestCode,resultCode,data);
        if(requestCode==SAVE_ARCHIVE_REQUEST){
            String payload=pendingArchiveContent;pendingArchiveContent=null;
            if(resultCode==RESULT_OK && data!=null && data.getData()!=null && payload!=null){
                try(OutputStream output=getContentResolver().openOutputStream(data.getData(),"wt")){
                    if(output==null)throw new IOException("Document provider did not open file");
                    output.write(payload.getBytes(StandardCharsets.UTF_8));output.flush();
                    Toast.makeText(this,"Cigario file saved",Toast.LENGTH_LONG).show();
                }catch(Exception ex){Log.e(TAG,"Portable archive save failed",ex);
                    Toast.makeText(this,"Save failed. Choose another location.",Toast.LENGTH_LONG).show();}
            }
            return;
        }
        if (requestCode == FILE_REQUEST && pendingFile != null) {
            Uri[] result=resultCode == RESULT_OK && data != null ?
                WebChromeClient.FileChooserParams.parseResult(resultCode,data) : null;
            pendingFile.onReceiveValue(result);
            pendingFile=null;
        }
    }
    @SuppressWarnings("deprecation")
    @Override public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("typeof window.CigarioAndroidBack==='function' && window.CigarioAndroidBack()",result -> {
            if ("true".equals(result)) return;
            long now=SystemClock.elapsedRealtime();
            if (now-backPressedAt<1700) finish();
            else {
                backPressedAt=now;
                Toast.makeText(this,"Press Back again to close Cigario",Toast.LENGTH_SHORT).show();
            }
        });
    }
    @Override protected void onDestroy() {
        if (pendingFile != null) {pendingFile.onReceiveValue(null);pendingFile=null;}
        if (web != null) {
            web.stopLoading();
            web.removeJavascriptInterface("CigarioHost");
            web.destroy();
            web=null;
        }
        super.onDestroy();
    }
}