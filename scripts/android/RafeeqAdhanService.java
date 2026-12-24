package com.gophisb.arrafeeq4;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.media.MediaPlayer;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

public class RafeeqAdhanService extends Service {
    private static final String CHANNEL = "rafeeq_adhan_playback_v2";
    private MediaPlayer player;
    private PowerManager.WakeLock wakeLock;
    private AudioManager audioManager;
    private AudioFocusRequest audioFocusRequest;
    private AudioManager.OnAudioFocusChangeListener legacyFocusListener;

    @Override
    public void onCreate() {
        super.onCreate();
        createChannel();
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && "com.gophisb.arrafeeq4.STOP_ADHAN".equals(intent.getAction())) {
            stopSelf();
            return START_NOT_STICKY;
        }

        String title = intent == null ? null : intent.getStringExtra("title");
        Notification notification = buildNotification(title == null ? "حان وقت الصلاة" : title);
        if (Build.VERSION.SDK_INT >= 29) {
            startForeground(42001, notification, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
        } else {
            startForeground(42001, notification);
        }

        PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
        if (pm != null) {
            wakeLock = pm.newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Rafeeq4:AdhanPlayback");
            wakeLock.acquire(10 * 60 * 1000L);
        }
        play();
        return START_NOT_STICKY;
    }

    private void play() {
        releasePlayer();
        AudioAttributes attrs = new AudioAttributes.Builder()
                // USAGE_ALARM routes the physical volume keys to the alarm volume stream.
                .setUsage(AudioAttributes.USAGE_ALARM)
                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                .build();
        try {
            audioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
            AudioManager.OnAudioFocusChangeListener listener = change -> {
                if (change == AudioManager.AUDIOFOCUS_LOSS) stopSelf();
            };
            if (Build.VERSION.SDK_INT >= 26) {
                audioFocusRequest = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN_TRANSIENT)
                        .setAudioAttributes(attrs)
                        .setOnAudioFocusChangeListener(listener)
                        .build();
                if (audioManager.requestAudioFocus(audioFocusRequest) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                    stopSelf();
                    return;
                }
            } else {
                legacyFocusListener = listener;
                if (audioManager.requestAudioFocus(legacyFocusListener, AudioManager.STREAM_ALARM,
                        AudioManager.AUDIOFOCUS_GAIN_TRANSIENT) != AudioManager.AUDIOFOCUS_REQUEST_GRANTED) {
                    stopSelf();
                    return;
                }
            }

            player = new MediaPlayer();
            player.setAudioAttributes(attrs);
            int resourceId = getResources().getIdentifier("adhan", "raw", getPackageName());
            if (resourceId == 0) throw new IllegalStateException("adhan raw resource is missing");
            android.content.res.AssetFileDescriptor afd = getResources().openRawResourceFd(resourceId);
            if (afd == null) throw new IllegalStateException("adhan asset descriptor is unavailable");
            try {
                player.setDataSource(afd.getFileDescriptor(), afd.getStartOffset(), afd.getLength());
            } finally {
                afd.close();
            }
            player.setOnCompletionListener(p -> stopSelf());
            player.setOnErrorListener((p, what, extra) -> {
                stopSelf();
                return true;
            });
            player.prepare();
            player.start();
        } catch (Exception error) {
            stopSelf();
        }
    }

    private Notification buildNotification(String title) {
        Intent stopIntent = new Intent(this, RafeeqAdhanStopReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent stopPending = PendingIntent.getBroadcast(this, 42002, stopIntent, flags);

        Intent openIntent = new Intent(this, MainActivity.class);
        PendingIntent openPending = PendingIntent.getActivity(this, 42003, openIntent, flags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(this, CHANNEL)
                : new Notification.Builder(this);
        int icon = getApplicationInfo().icon != 0
                ? getApplicationInfo().icon : android.R.drawable.ic_lock_idle_alarm;
        return builder.setSmallIcon(icon)
                .setContentTitle("الرفيق — الأذان")
                .setContentText(title)
                .setContentIntent(openPending)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_ALARM)
                .addAction(android.R.drawable.ic_media_pause, "إيقاف الأذان", stopPending)
                .build();
    }

    private void createChannel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager manager = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            if (manager == null) return;
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL, "تشغيل الأذان", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("إشعار تشغيل الأذان المحلي مع زر الإيقاف");
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            channel.setSound(null, null);
            channel.enableVibration(false);
            manager.createNotificationChannel(channel);
        }
    }

    private void releasePlayer() {
        if (player != null) {
            try { if (player.isPlaying()) player.stop(); } catch (Exception ignored) {}
            try { player.release(); } catch (Exception ignored) {}
            player = null;
        }
    }

    @Override
    public void onDestroy() {
        releasePlayer();
        if (wakeLock != null && wakeLock.isHeld()) {
            try { wakeLock.release(); } catch (Exception ignored) {}
            wakeLock = null;
        }
        if (audioManager != null) {
            if (Build.VERSION.SDK_INT >= 26 && audioFocusRequest != null) {
                audioManager.abandonAudioFocusRequest(audioFocusRequest);
            } else if (legacyFocusListener != null) {
                audioManager.abandonAudioFocus(legacyFocusListener);
            }
        }
        stopForeground(true);
        super.onDestroy();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
