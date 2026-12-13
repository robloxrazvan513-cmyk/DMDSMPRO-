package com.dmdsmpro.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String HOME = "https://dmdsmpro21.razvannb2.workers.dev";
    private static final int REQUEST_MEDIA = 4101;
    private static final int REQUEST_FILE = 4102;
    private static final int REQUEST_NOTIFICATIONS = 4103;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingWebPermission;
    private boolean dark = true;
    private boolean english = false;

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(13, 17, 28));
        getWindow().setNavigationBarColor(Color.rgb(13, 17, 28));
        buildScreen();
        requestNotificationPermission();
        if (state == null) web.loadUrl(HOME); else web.restoreState(state);
    }

    private void buildScreen() {
        LinearLayout root = new LinearLayout(this);
        root.setOrientation(LinearLayout.VERTICAL);
        root.setBackgroundColor(dark ? Color.rgb(13,17,28) : Color.WHITE);
        LinearLayout bar = new LinearLayout(this);
        bar.setOrientation(LinearLayout.HORIZONTAL);
        bar.setGravity(Gravity.CENTER_VERTICAL);
        bar.setPadding(8, 6, 8, 6);
        bar.setBackgroundColor(dark ? Color.rgb(20,27,43) : Color.rgb(245,247,250));

        Button home = makeButton("DMDSMPRO");
        home.setOnClickListener(v -> web.loadUrl(HOME));
        Button refresh = makeButton("↻");
        refresh.setOnClickListener(v -> web.reload());
        Button language = makeButton("RO");
        language.setOnClickListener(v -> {
            english = !english;
            language.setText(english ? "EN" : "RO");
            applyPreferences();
            Toast.makeText(this, english ? "App language: English" : "Limba aplicației: Română", Toast.LENGTH_SHORT).show();
        });
        Button theme = makeButton("☀");
        theme.setOnClickListener(v -> {
            dark = !dark;
            theme.setText(dark ? "☀" : "☾");
            applyTheme(root, bar, home, refresh, language, theme);
            applyPreferences();
        });

        bar.addView(home, new LinearLayout.LayoutParams(0, dp(44), 1.0f));
        bar.addView(refresh, new LinearLayout.LayoutParams(dp(46), dp(44)));
        bar.addView(language, new LinearLayout.LayoutParams(dp(52), dp(44)));
        bar.addView(theme, new LinearLayout.LayoutParams(dp(46), dp(44)));
        root.addView(bar, new LinearLayout.LayoutParams(-1, dp(56)));

        web = new WebView(this);
        web.setBackgroundColor(dark ? Color.rgb(13,17,28) : Color.WHITE);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.setWebViewClient(new WebViewClient() {
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
                if (host.equals("dmdsmpro21.razvannb2.workers.dev") || host.equals("dmdsmpro.razvannnn80.workers.dev") ||
                    host.endsWith(".supabase.co") || host.endsWith(".supabase.com") ||
                    host.endsWith("gstatic.com") || host.endsWith("googleapis.com") ||
                    host.endsWith("cloudflare.com") || host.endsWith("challenges.cloudflare.com")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }
            @Override public void onPageFinished(WebView view, String url) { applyPreferences(); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try { startActivityForResult(params.createIntent(), REQUEST_FILE); return true; }
                catch (Exception e) {
                    fileCallback = null;
                    Toast.makeText(MainActivity.this, "Nu pot deschide selectorul de fișiere.", Toast.LENGTH_SHORT).show();
                    return false;
                }
            }
            @Override public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> {
                    pendingWebPermission = request;
                    boolean needsAudio = false, needsVideo = false;
                    for (String resource : request.getResources()) {
                        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) needsAudio = true;
                        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) needsVideo = true;
                    }
                    java.util.ArrayList<String> permissions = new java.util.ArrayList<>();
                    if (needsAudio && checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) permissions.add(Manifest.permission.RECORD_AUDIO);
                    if (needsVideo && checkSelfPermission(Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) permissions.add(Manifest.permission.CAMERA);
                    if (permissions.isEmpty()) request.grant(request.getResources());
                    else requestPermissions(permissions.toArray(new String[0]), REQUEST_MEDIA);
                });
            }
        });
        root.addView(web, new LinearLayout.LayoutParams(-1, 0, 1));
        setContentView(root);
        applyTheme(root, bar, home, refresh, language, theme);
    }


    private void requestNotificationPermission() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(
                "dmdsmpro_updates", "DMDSMPRO - Actualizări",
                NotificationManager.IMPORTANCE_DEFAULT
            );
            channel.setDescription("Notificări pentru mesajele și anunțurile DMDSMPRO");
            NotificationManager manager = getSystemService(NotificationManager.class);
            if (manager != null) manager.createNotificationChannel(channel);
        }
        if (Build.VERSION.SDK_INT >= 33 &&
            checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.POST_NOTIFICATIONS}, REQUEST_NOTIFICATIONS);
        }
    }

    private Button makeButton(String text) {
        Button button = new Button(this);
        button.setText(text);
        button.setAllCaps(false);
        button.setTextSize(13);
        button.setTextColor(dark ? Color.WHITE : Color.rgb(20,27,43));
        button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(dark ? Color.rgb(35,47,70) : Color.rgb(230,235,243)));
        return button;
    }

    private void applyTheme(LinearLayout root, LinearLayout bar, Button... buttons) {
        int bg = dark ? Color.rgb(13,17,28) : Color.WHITE;
        int barBg = dark ? Color.rgb(20,27,43) : Color.rgb(245,247,250);
        root.setBackgroundColor(bg);
        bar.setBackgroundColor(barBg);
        web.setBackgroundColor(bg);
        getWindow().setStatusBarColor(barBg);
        getWindow().setNavigationBarColor(barBg);
        for (Button button : buttons) {
            button.setTextColor(dark ? Color.WHITE : Color.rgb(20,27,43));
            button.setBackgroundTintList(android.content.res.ColorStateList.valueOf(dark ? Color.rgb(35,47,70) : Color.rgb(230,235,243)));
        }
    }

    private void applyPreferences() {
        if (web == null) return;
        String theme = dark ? "dark" : "light";
        String language = english ? "en" : "ro";
        String script = "(function(){try{" +
            "localStorage.setItem('dmdsmpro-app-theme','" + theme + "');" +
            "localStorage.setItem('dmdsmpro-app-language','" + language + "');" +
            "document.documentElement.setAttribute('data-app-theme','" + theme + "');" +
            "document.documentElement.lang='" + language + "';" +
            "window.dispatchEvent(new CustomEvent('dmdsmpro:preferences',{detail:{theme:'" + theme + "',language:'" + language + "'}}));" +
            "}catch(e){}})();";
        web.evaluateJavascript(script, null);
    }

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQUEST_MEDIA && pendingWebPermission != null) {
            boolean granted = true;
            for (int result : results) if (result != PackageManager.PERMISSION_GRANTED) granted = false;
            if (granted) pendingWebPermission.grant(pendingWebPermission.getResources());
            else pendingWebPermission.deny();
            pendingWebPermission = null;
        }
    }

    @Override protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == REQUEST_FILE && fileCallback != null) {
            Uri[] result = WebChromeClient.FileChooserParams.parseResult(resultCode, data);
            fileCallback.onReceiveValue(result);
            fileCallback = null;
        }
    }

    private int dp(int value) { return (int)(value * getResources().getDisplayMetrics().density + 0.5f); }
    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }
    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}