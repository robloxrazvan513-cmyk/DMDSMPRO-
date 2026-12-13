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

public class DMDSMPROMessagingService extends FirebaseMessagingService {
    private static final String CHANNEL_ID = "dmdsmpro_updates";

    @Override public void onNewToken(String token) {
        super.onNewToken(token);
        getSharedPreferences("dmdsmpro", MODE_PRIVATE).edit().putString("fcm_token", token).apply();
        android.util.Log.d("DMDSMPRO_FCM", "FCM token refreshed");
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
