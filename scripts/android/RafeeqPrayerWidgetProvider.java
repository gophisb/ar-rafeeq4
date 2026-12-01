package com.gophisb.arrafeeq4;

import android.app.AlarmManager;
import android.appwidget.AppWidgetManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.os.Build;
import android.os.SystemClock;
import android.widget.RemoteViews;
import android.text.format.DateFormat;
import android.icu.util.IslamicCalendar;
import android.icu.util.ULocale;

import org.json.JSONArray;
import org.json.JSONObject;

public class RafeeqPrayerWidgetProvider extends AppWidgetProvider {
    private static final String PREFS = "rafeeq_prayer_widget";
    private static final String SCHEDULE_KEY = "schedule";
    private static final String DISPLAY_KEY = "display";
    private static final String CHANNEL_ID = "rafeeq_next_prayer_v1";
    private static final int NOTIFICATION_ID = 43100;
    private static final int ALARM_REQUEST_ID = 43101;

    private static final String[] PRAYER_KEYS = {
        "fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"
    };

    private static final class PrayerEntry {
        final String key;
        final String title;
        final long at;

        PrayerEntry(String key, String title, long at) {
            this.key = key;
            this.title = title;
            this.at = at;
        }
    }

    @Override
    public void onUpdate(Context context, AppWidgetManager manager, int[] appWidgetIds) {
        refreshAll(context.getApplicationContext());
    }

    static void refreshAll(Context context) {
        PrayerEntry next = findNextPrayer(context);
        AppWidgetManager manager = AppWidgetManager.getInstance(context);
        ComponentName component = new ComponentName(context, RafeeqPrayerWidgetProvider.class);
        int[] ids = manager.getAppWidgetIds(component);
        for (int id : ids) {
            manager.updateAppWidget(id, buildViews(context, next));
        }

        if (next == null) {
            cancelNextNotification(context);
            cancelNextRefresh(context);
            return;
        }

        showNextNotification(context, next);
        scheduleNextRefresh(context, next.at);
    }

    private static JSONObject readDisplay(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            return new JSONObject(prefs.getString(DISPLAY_KEY, "{}"));
        } catch (Exception ignored) {
            return new JSONObject();
        }
    }

    private static PrayerEntry findNextPrayer(Context context) {
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        String raw = prefs.getString(SCHEDULE_KEY, "[]");
        long threshold = System.currentTimeMillis() + 1000L;
        PrayerEntry nearest = null;
        try {
            JSONArray values = new JSONArray(raw);
            for (int i = 0; i < values.length(); i++) {
                JSONObject item = values.optJSONObject(i);
                if (item == null) continue;
                String key = item.optString("key", "").trim();
                String title = item.optString("title", "").trim();
                long at = item.optLong("at", 0L);
                if (title.isEmpty() || at <= threshold) continue;
                if (nearest == null || at < nearest.at) {
                    nearest = new PrayerEntry(key, title, at);
                }
            }
        } catch (Exception ignored) {}
        return nearest;
    }


    private static String currentGregorianDate() {
        java.text.SimpleDateFormat formatter =
                new java.text.SimpleDateFormat("d MMMM yyyy", new java.util.Locale("ar", "DZ"));
        return formatter.format(new java.util.Date());
    }

    private static String currentHijriDate(String fallback) {
        if (Build.VERSION.SDK_INT < 24) return fallback;
        try {
            IslamicCalendar calendar = new IslamicCalendar(new ULocale("ar"));
            calendar.setCalculationType(IslamicCalendar.CalculationType.ISLAMIC_UMALQURA);
            android.icu.text.SimpleDateFormat formatter =
                    new android.icu.text.SimpleDateFormat("d MMMM yyyy 'هـ'", new ULocale("ar"));
            formatter.setCalendar(calendar);
            return formatter.format(new java.util.Date());
        } catch (Exception ignored) {
            return fallback;
        }
    }

    private static String currentDateKey() {
        return new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US)
                .format(new java.util.Date());
    }

    private static JSONObject currentDayTimes(JSONObject display) {
        String today = currentDateKey();
        if (today.equals(display.optString("dateKey", ""))) {
            return display.optJSONObject("times");
        }
        if (today.equals(display.optString("tomorrowDateKey", ""))) {
            return display.optJSONObject("tomorrowTimes");
        }
        return null;
    }

    private static String displayTime(JSONObject display, String key) {
        JSONObject times = currentDayTimes(display);
        return times == null ? "--:--" : times.optString(key, "--:--");
    }

    private static void setPrayerCell(RemoteViews views, JSONObject display,
                                      String key, int nameId, int timeId,
                                      PrayerEntry next) {
        views.setTextViewText(timeId, displayTime(display, key));
        boolean active = next != null && key.equals(next.key);
        views.setInt(nameId, "setBackgroundResource",
                active ? R.drawable.rafeeq_prayer_widget_active : R.drawable.rafeeq_prayer_widget_cell);
        views.setInt(timeId, "setBackgroundResource",
                active ? R.drawable.rafeeq_prayer_widget_active : R.drawable.rafeeq_prayer_widget_cell);
        if (active) {
            views.setTextColor(nameId, Color.rgb(255, 221, 145));
            views.setTextColor(timeId, Color.rgb(255, 221, 145));
        } else {
            views.setTextColor(nameId, Color.rgb(224, 235, 231));
            views.setTextColor(timeId, Color.WHITE);
        }
    }

    private static RemoteViews buildViews(Context context, PrayerEntry next) {
        RemoteViews views = new RemoteViews(context.getPackageName(), R.layout.rafeeq_prayer_widget);
        JSONObject display = readDisplay(context);

        views.setTextViewText(R.id.widget_city,
                display.optString("city", "الجزائر"));
        views.setTextViewText(R.id.widget_gregorian, currentGregorianDate());
        views.setTextViewText(R.id.widget_hijri,
                currentHijriDate(display.optString("hijriDate", "التاريخ الهجري غير متاح")));
        views.setTextViewText(R.id.widget_brand, "الرفيق الجزائري");

        setPrayerCell(views, display, "fajr", R.id.widget_fajr_name, R.id.widget_fajr_time, next);
        setPrayerCell(views, display, "sunrise", R.id.widget_sunrise_name, R.id.widget_sunrise_time, next);
        setPrayerCell(views, display, "dhuhr", R.id.widget_dhuhr_name, R.id.widget_dhuhr_time, next);
        setPrayerCell(views, display, "asr", R.id.widget_asr_name, R.id.widget_asr_time, next);
        setPrayerCell(views, display, "maghrib", R.id.widget_maghrib_name, R.id.widget_maghrib_time, next);
        setPrayerCell(views, display, "isha", R.id.widget_isha_name, R.id.widget_isha_time, next);

        if (next == null) {
            views.setTextViewText(R.id.widget_prayer_name, "افتح الرفيق لتحديث المواقيت");
            views.setTextViewText(R.id.widget_prayer_time, "--:--");
            views.setTextViewText(R.id.widget_next_label, "مواقيت الصلاة");
            views.setChronometer(R.id.widget_countdown, SystemClock.elapsedRealtime(), "%s", false);
        } else {
            views.setTextViewText(R.id.widget_prayer_name, next.title);
            views.setTextViewText(R.id.widget_prayer_time,
                    DateFormat.getTimeFormat(context).format(new java.util.Date(next.at)));
            views.setTextViewText(R.id.widget_next_label, "متبقٍ على صلاة " + next.title);
            long remaining = Math.max(0L, next.at - System.currentTimeMillis());
            long base = SystemClock.elapsedRealtime() + remaining;
            views.setChronometer(R.id.widget_countdown, base, "%s", true);
            if (Build.VERSION.SDK_INT >= 24) {
                views.setChronometerCountDown(R.id.widget_countdown, true);
            }
        }

        Intent openApp = new Intent(context, MainActivity.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent contentIntent = PendingIntent.getActivity(context, 43102, openApp, flags);
        views.setOnClickPendingIntent(R.id.widget_root, contentIntent);
        return views;
    }

    private static void showNextNotification(Context context, PrayerEntry next) {
        if (Build.VERSION.SDK_INT >= 33
                && context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS)
                != PackageManager.PERMISSION_GRANTED) {
            return;
        }

        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(
                    CHANNEL_ID, "الصلاة القادمة", NotificationManager.IMPORTANCE_LOW);
            channel.setDescription("عرض الصلاة القادمة والعد التنازلي على شاشة القفل");
            channel.setLockscreenVisibility(Notification.VISIBILITY_PUBLIC);
            channel.setShowBadge(false);
            channel.setSound(null, null);
            channel.enableVibration(false);
            channel.enableLights(false);
            manager.createNotificationChannel(channel);
        }

        Intent openApp = new Intent(context, MainActivity.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent contentIntent = PendingIntent.getActivity(context, 43103, openApp, flags);

        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
                ? new Notification.Builder(context, CHANNEL_ID)
                : new Notification.Builder(context);
        int icon = context.getApplicationInfo().icon != 0
                ? context.getApplicationInfo().icon : android.R.drawable.ic_lock_idle_alarm;
        builder.setSmallIcon(icon)
                .setContentTitle("الصلاة القادمة: " + next.title)
                .setContentText("موعدها " + DateFormat.getTimeFormat(context).format(new java.util.Date(next.at)))
                .setWhen(next.at)
                .setShowWhen(true)
                .setUsesChronometer(true)
                .setVisibility(Notification.VISIBILITY_PUBLIC)
                .setCategory(Notification.CATEGORY_STATUS)
                .setOngoing(true)
                .setOnlyAlertOnce(true)
                .setAutoCancel(false)
                .setContentIntent(contentIntent)
                .setColor(Color.rgb(72, 224, 208));
        if (Build.VERSION.SDK_INT >= 24) builder.setChronometerCountDown(true);
        if (Build.VERSION.SDK_INT < 26) builder.setPriority(Notification.PRIORITY_LOW);
        manager.notify(NOTIFICATION_ID, builder.build());
    }

    private static void cancelNextNotification(Context context) {
        NotificationManager manager = (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.cancel(NOTIFICATION_ID);
    }

    private static PendingIntent nextRefreshIntent(Context context) {
        Intent intent = new Intent(context, RafeeqPrayerWidgetReceiver.class);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        return PendingIntent.getBroadcast(context, ALARM_REQUEST_ID, intent, flags);
    }

    private static void scheduleNextRefresh(Context context, long at) {
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) return;
        PendingIntent pending = nextRefreshIntent(context);
        manager.cancel(pending);
        java.util.Calendar midnight = java.util.Calendar.getInstance();
        midnight.add(java.util.Calendar.DAY_OF_YEAR, 1);
        midnight.set(java.util.Calendar.HOUR_OF_DAY, 0);
        midnight.set(java.util.Calendar.MINUTE, 0);
        midnight.set(java.util.Calendar.SECOND, 2);
        midnight.set(java.util.Calendar.MILLISECOND, 0);
        long nextPrayerRefresh = at + 1000L;
        long dateRefresh = midnight.getTimeInMillis();
        long triggerAt = Math.max(System.currentTimeMillis() + 1000L,
                Math.min(nextPrayerRefresh, dateRefresh));
        try {
            if (Build.VERSION.SDK_INT >= 23) {
                manager.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            } else if (Build.VERSION.SDK_INT >= 19) {
                manager.setExact(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            } else {
                manager.set(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            }
        } catch (SecurityException denied) {
            if (Build.VERSION.SDK_INT >= 23) {
                manager.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            } else {
                manager.set(AlarmManager.RTC_WAKEUP, triggerAt, pending);
            }
        }
    }

    private static void cancelNextRefresh(Context context) {
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager != null) manager.cancel(nextRefreshIntent(context));
    }
}