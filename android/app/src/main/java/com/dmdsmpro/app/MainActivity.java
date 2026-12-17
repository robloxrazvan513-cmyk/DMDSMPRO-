package com.dmdsmpro.app;

import android.Manifest;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.os.Build;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.Typeface;
import android.graphics.drawable.GradientDrawable;
import android.net.Uri;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.LinearLayout;
import android.widget.ProgressBar;
import android.widget.TextView;
import android.widget.Toast;

public class MainActivity extends Activity {
    private static final String HOME = "https://dmdsmpro21.razvannb2.workers.dev";
    private static final String AUTH_STORAGE_KEY = "sb-nckyaqngzvnsbqaptvgj-auth-token";
    private static final int REQUEST_MEDIA = 4101;
    private static final int REQUEST_FILE = 4102;
    private static final int REQUEST_NOTIFICATIONS = 4103;
    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest pendingWebPermission;
    private FrameLayout root;
    private LinearLayout loadingPanel;
    private TextView loadingTitle;
    private TextView loadingMessage;
    private ProgressBar loadingSpinner;
    private Button retryButton;
    private volatile String lastRegisteredAccessToken = "";

    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(Color.rgb(10, 14, 26));
        getWindow().setNavigationBarColor(Color.rgb(10, 14, 26));
        buildScreen();
        com.google.firebase.messaging.FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (task.isSuccessful() && task.getResult() != null) {
                getSharedPreferences("dmdsmpro", MODE_PRIVATE).edit().putString("fcm_token", task.getResult()).apply();
                injectAuthRegistrationPoll();
            } else {
                android.util.Log.w("DMDSMPRO_FCM", "Nu s-a putut obține tokenul FCM", task.getException());
            }
        });
        requestNotificationPermission();
        if (state == null) web.loadUrl(HOME); else web.restoreState(state);
    }

    @Override protected void onResume() {
        super.onResume();
        com.google.firebase.messaging.FirebaseMessaging.getInstance().getToken().addOnCompleteListener(task -> {
            if (task.isSuccessful() && task.getResult() != null) {
                getSharedPreferences("dmdsmpro", MODE_PRIVATE).edit().putString("fcm_token", task.getResult()).apply();
                injectAuthRegistrationPoll();
            } else if (task.getException() != null) {
                android.util.Log.w("DMDSMPRO_FCM", "Reînregistrarea tokenului FCM a eșuat", task.getException());
            }
        });
    }

    // JavaScript can call this only from the trusted DMDSMPRO Worker origin.
    public final class AuthBridge {
        @JavascriptInterface public void registerSession(String accessToken) {
            if (accessToken == null || accessToken.length() < 40) return;
            runOnUiThread(() -> {
                Uri current = web == null ? null : Uri.parse(web.getUrl() == null ? "" : web.getUrl());
                if (current == null || !"dmdsmpro21.razvannb2.workers.dev".equalsIgnoreCase(current.getHost())) return;
                if (accessToken.equals(lastRegisteredAccessToken)) return;
                String token = getSharedPreferences("dmdsmpro", MODE_PRIVATE).getString("fcm_token", "");
                if (token == null || token.isEmpty()) return;
                lastRegisteredAccessToken = accessToken;
                DMDSMPROMessagingService.registerToken(MainActivity.this, token, accessToken);
            });
        }
    }

    private void injectAuthRegistrationPoll() {
        if (web == null) return;
        String script = "(function(){if(window.__dmdFcmPollStarted)return;window.__dmdFcmPollStarted=true;" +
            "setInterval(function(){try{var raw=localStorage.getItem('" + AUTH_STORAGE_KEY + "');" +
            "if(!raw||!window.DMDSMPROAuth)return;var s=JSON.parse(raw);" +
            "if(s&&s.access_token)window.DMDSMPROAuth.registerSession(s.access_token);" +
            "}catch(e){}},3000);})();";
        web.evaluateJavascript(script, null);
    }

    private int dp(float value) {
        return (int) (value * getResources().getDisplayMetrics().density + 0.5f);
    }

    private GradientDrawable rounded(int color, int radius) {
        GradientDrawable shape = new GradientDrawable();
        shape.setColor(color);
        shape.setCornerRadius(dp(radius));
        return shape;
    }

    private void buildScreen() {
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.rgb(10, 14, 26));
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(13, 17, 28));
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        web.addJavascriptInterface(new AuthBridge(), "DMDSMPROAuth");
        web.setWebViewClient(new WebViewClient() {
            @Override public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                showLoading(false);
            }
            @Override public void onPageFinished(WebView view, String url) {
                loadingPanel.setVisibility(View.GONE);
                Uri page = Uri.parse(url);
                if ("dmdsmpro21.razvannb2.workers.dev".equalsIgnoreCase(page.getHost())) injectAuthRegistrationPoll();
            }
            @Override public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                String host = uri.getHost() == null ? "" : uri.getHost().toLowerCase();
                if (host.equals("dmdsmpro21.razvannb2.workers.dev") ||
                    host.endsWith(".supabase.co") || host.endsWith(".supabase.com") ||
                    host.endsWith("gstatic.com") || host.endsWith("googleapis.com") ||
                    host.endsWith("cloudflare.com") || host.endsWith("challenges.cloudflare.com")) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, uri)); } catch (Exception ignored) {}
                return true;
            }
            @Override public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame()) showLoading(true);
            }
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
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        buildLoadingPanel();
        setContentView(root);
    }

    private void buildLoadingPanel() {
        loadingPanel = new LinearLayout(this);
        loadingPanel.setOrientation(LinearLayout.VERTICAL);
        loadingPanel.setGravity(Gravity.CENTER);
        loadingPanel.setPadding(dp(30), dp(30), dp(30), dp(30));
        GradientDrawable background = new GradientDrawable(
            GradientDrawable.Orientation.TL_BR,
            new int[]{Color.rgb(12, 19, 39), Color.rgb(25, 34, 62), Color.rgb(10, 14, 26)}
        );
        loadingPanel.setBackground(background);
        TextView logo = new TextView(this);
        logo.setText("DMDSMPRO");
        logo.setTextColor(Color.WHITE);
        logo.setTextSize(30);
        logo.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        logo.setLetterSpacing(0.08f);
        logo.setGravity(Gravity.CENTER);
        loadingPanel.addView(logo, new LinearLayout.LayoutParams(-1, -2));
        TextView tag = new TextView(this);
        tag.setText("COMUNITATEA TA, MEREU APROAPE");
        tag.setTextColor(Color.rgb(153, 177, 225));
        tag.setTextSize(10);
        tag.setLetterSpacing(0.12f);
        tag.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams tagParams = new LinearLayout.LayoutParams(-1, -2);
        tagParams.topMargin = dp(8);
        loadingPanel.addView(tag, tagParams);
        loadingSpinner = new ProgressBar(this);
        LinearLayout.LayoutParams spinnerParams = new LinearLayout.LayoutParams(dp(42), dp(42));
        spinnerParams.topMargin = dp(30);
        spinnerParams.bottomMargin = dp(18);
        spinnerParams.gravity = Gravity.CENTER;
        loadingPanel.addView(loadingSpinner, spinnerParams);
        loadingTitle = new TextView(this);
        loadingTitle.setText("Se pregateste aplicatia...");
        loadingTitle.setTextColor(Color.WHITE);
        loadingTitle.setTextSize(16);
        loadingTitle.setTypeface(Typeface.DEFAULT, Typeface.BOLD);
        loadingTitle.setGravity(Gravity.CENTER);
        loadingPanel.addView(loadingTitle, new LinearLayout.LayoutParams(-1, -2));
        loadingMessage = new TextView(this);
        loadingMessage.setText("Te conectam la DMDSMPRO.");
        loadingMessage.setTextColor(Color.rgb(177, 188, 211));
        loadingMessage.setTextSize(13);
        loadingMessage.setGravity(Gravity.CENTER);
        LinearLayout.LayoutParams messageParams = new LinearLayout.LayoutParams(-1, -2);
        messageParams.topMargin = dp(8);
        loadingPanel.addView(loadingMessage, messageParams);
        retryButton = new Button(this);
        retryButton.setText("Incearca din nou");
        retryButton.setTextColor(Color.WHITE);
        retryButton.setAllCaps(false);
        retryButton.setBackground(rounded(Color.rgb(54, 105, 220), 14));
        retryButton.setOnClickListener(v -> {
            showLoading(false);
            web.loadUrl(HOME);
        });
        LinearLayout.LayoutParams buttonParams = new LinearLayout.LayoutParams(-1, dp(50));
        buttonParams.topMargin = dp(22);
        loadingPanel.addView(retryButton, buttonParams);
        retryButton.setVisibility(View.GONE);
        FrameLayout.LayoutParams panelParams = new FrameLayout.LayoutParams(-1, -1);
        root.addView(loadingPanel, panelParams);
    }

    private void showLoading(boolean failed) {
        loadingPanel.setVisibility(View.VISIBLE);
        if (failed) {
            loadingSpinner.setVisibility(View.GONE);
            loadingTitle.setText("Nu ne-am putut conecta");
            loadingMessage.setText("Verifica internetul si incearca din nou.");
            retryButton.setVisibility(View.VISIBLE);
        } else {
            loadingSpinner.setVisibility(View.VISIBLE);
            loadingTitle.setText("Se pregateste aplicatia...");
            loadingMessage.setText("Te conectam la DMDSMPRO.");
            retryButton.setVisibility(View.GONE);
        }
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

    @Override public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] results) {
        super.onRequestPermissionsResult(requestCode, permissions, results);
        if (requestCode == REQUEST_NOTIFICATIONS) {
            boolean granted = Build.VERSION.SDK_INT < 33 ||
                checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) == PackageManager.PERMISSION_GRANTED;
            android.util.Log.i("DMDSMPRO_FCM", granted
                ? "Permisiunea pentru notificări este activă."
                : "Permisiunea pentru notificări este refuzată. Activeaz-o din Setări > Aplicații > DMDSMPRO > Notificări.");
            return;
        }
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

    @Override protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override public void onBackPressed() {
        if (web != null && web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }
}