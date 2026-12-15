package com.dmdsmpro.app;

import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.app.NotificationCompat;
import com.google.firebase.messaging.FirebaseMessagingService;
import com.google.firebase.messaging.RemoteMessage;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import org.json.JSONObject;

public class DMDSMPROMessagingService extends FirebaseMessagingService {
    private static final String CHANNEL_ID = "dmdsmpro_updates";
    private static final String SUPABASE_URL = "https://zmyqgowbztedigrgbsmt.supabase.co";
    private static final String SUPABASE_PUBLIC_KEY = "sb_publishable_jLVXv_eXht_lF1tbUaEUIg_v5astx0B";
    private static final ExecutorService NETWORK = Executors.newSingleThreadExecutor();

    @Override public void onNewToken(String token) {
        super.onNewToken(token);
        getSharedPreferences("dmdsmpro", MODE_PRIVATE).edit().putString("fcm_token", token).apply();
        registerToken(this, token);
    }

    public static void registerToken(Context context, String token) {
        if (token == null || token.trim().isEmpty()) return;
        NETWORK.execute(() -> {
            HttpURLConnection connection = null;
            try {
                URL url = new URL(SUPABASE_URL + "/functions/v1/register-device");
                connection = (HttpURLConnection) url.openConnection();
                connection.setRequestMethod("POST");
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(15000);
                connection.setDoOutput(true);
                connection.setUseCaches(false);
                connection.setRequestProperty("Content-Type", "application/json");
                connection.setRequestProperty("apikey", SUPABASE_PUBLIC_KEY);
                connection.setRequestProperty("Authorization", "Bearer " + SUPABASE_PUBLIC_KEY);
                JSONObject payload = new JSONObject();
                payload.put("token", token);
                payload.put("platform", "android");
                payload.put("app_id", "com.dmdsmpro.app");
                byte[] bytes = payload.toString().getBytes(StandardCharsets.UTF_8);
                try (OutputStream out = connection.getOutputStream()) { out.write(bytes); }
                int status = connection.getResponseCode();
                java.io.InputStream responseStream = status >= 200 && status < 400
                    ? connection.getInputStream() : connection.getErrorStream();
                String responseBody = "";
                if (responseStream != null) {
                    try (java.io.BufferedReader reader = new java.io.BufferedReader(
                            new java.io.InputStreamReader(responseStream, StandardCharsets.UTF_8))) {
                        String line;
                        StringBuilder responseText = new StringBuilder();
                        while ((line = reader.readLine()) != null) responseText.append(line);
                        responseBody = responseText.toString();
                    }
                }
                if (status >= 200 && status < 300) {
                    context.getSharedPreferences("dmdsmpro", Context.MODE_PRIVATE).edit()
                        .putBoolean("fcm_token_registered", true)
                        .putLong("fcm_token_registered_at", System.currentTimeMillis()).apply();
                    android.util.Log.i("DMDSMPRO_FCM", "Token înregistrat cu succes. HTTP " + status);
                } else {
                    context.getSharedPreferences("dmdsmpro", Context.MODE_PRIVATE).edit()
                        .putBoolean("fcm_token_registered", false).apply();
                    android.util.Log.e("DMDSMPRO_FCM", "Înregistrarea tokenului a eșuat. HTTP " + status + " " + responseBody);
                }
            } catch (Exception e) {
                android.util.Log.e("DMDSMPRO_FCM", "Token registration failed", e);
            } finally { if (connection != null) connection.disconnect(); }
        });
    }

    @Override public void onMessageReceived(RemoteMessage message) {
        super.onMessageReceived(message);
        String title = message.getNotification() != null ? message.getNotification().getTitle() : message.getData().get("title");
        String body = message.getNotification() != null ? message.getNotification().getBody() : message.getData().get("body");
        if (title == null || title.trim().isEmpty()) title = "DMDSMPRO";
        if (body == null || body.trim().isEmpty()) body = "Ai o actualizare nouă.";
        NotificationManager manager = (NotificationManager) getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            NotificationChannel channel = new NotificationChannel(CHANNEL_ID, "DMDSMPRO - Actualizări", NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription("Anunțuri și mesaje DMDSMPRO");
            manager.createNotificationChannel(channel);
        }
        Intent intent = new Intent(this, MainActivity.class);
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        PendingIntent pending = PendingIntent.getActivity(this, 0, intent, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        NotificationCompat.Builder notification = new NotificationCompat.Builder(this, CHANNEL_ID)
            .setSmallIcon(getApplicationInfo().icon).setContentTitle(title).setContentText(body)
            .setStyle(new NotificationCompat.BigTextStyle().bigText(body)).setAutoCancel(true)
            .setContentIntent(pending).setPriority(NotificationCompat.PRIORITY_DEFAULT);
        manager.notify((int) System.currentTimeMillis(), notification.build());
    }
}