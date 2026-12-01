package com.gophisb.arrafeeq4;

import android.app.AlarmManager;
import android.app.PendingIntent;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.provider.Settings;

import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.PluginMethod;

import org.json.JSONArray;

public class RafeeqAdhanPlugin extends Plugin {
    private static final String PREFS = "rafeeq_adhan_alarms";
    private static final String TITLE_PREFIX = "alarm_";
    private static final String TIME_PREFIX = "alarm_at_";

    @PluginMethod
    public void canScheduleExactAlarms(PluginCall call) {
        AlarmManager manager = (AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE);
        boolean allowed = manager != null && (Build.VERSION.SDK_INT < 31 || manager.canScheduleExactAlarms());
        JSObject result = new JSObject();
        result.put("allowed", allowed);
        call.resolve(result);
    }

    @PluginMethod
    public void requestExactAlarmPermission(PluginCall call) {
        if (Build.VERSION.SDK_INT >= 31) {
            Intent intent = new Intent(Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM);
            intent.setData(android.net.Uri.parse("package:" + getContext().getPackageName()));
            getContext().startActivity(intent);
        }
        call.resolve();
    }

    private static PendingIntent alarmPendingIntent(Context context, int id, String title) {
        Intent intent = new Intent(context, RafeeqAdhanReceiver.class);
        intent.putExtra("id", id);
        intent.putExtra("title", title);
        return PendingIntent.getBroadcast(context, id, intent,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private static void scheduleOne(Context context, AlarmManager manager, int id, long at, String title) {
        PendingIntent operation = alarmPendingIntent(context, id, title);
        Intent openApp = new Intent(context, MainActivity.class);
        PendingIntent show = PendingIntent.getActivity(context, id + 50000, openApp,
                PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        manager.setAlarmClock(new AlarmManager.AlarmClockInfo(at, show), operation);
    }

    private static void cancelStoredAlarms(Context context, AlarmManager manager, SharedPreferences prefs) {
        for (String key : prefs.getAll().keySet()) {
            try {
                int id;
                if (key.startsWith(TIME_PREFIX)) {
                    id = Integer.parseInt(key.substring(TIME_PREFIX.length()));
                } else if (key.startsWith(TITLE_PREFIX)) {
                    String suffix = key.substring(TITLE_PREFIX.length());
                    if (!suffix.matches("[0-9]+")) continue;
                    id = Integer.parseInt(suffix);
                } else {
                    continue;
                }
                String title = prefs.getString(TITLE_PREFIX + id, "حان وقت الصلاة");
                manager.cancel(alarmPendingIntent(context, id, title));
            } catch (Exception ignored) {}
        }
        prefs.edit().clear().apply();
    }

    public static void restoreScheduledAlarms(Context context) {
        Context app = context.getApplicationContext();
        AlarmManager manager = (AlarmManager) app.getSystemService(Context.ALARM_SERVICE);
        if (manager == null || (Build.VERSION.SDK_INT >= 31 && !manager.canScheduleExactAlarms())) return;

        SharedPreferences prefs = app.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long now = System.currentTimeMillis();
        for (String key : prefs.getAll().keySet()) {
            if (!key.startsWith(TIME_PREFIX)) continue;
            try {
                int id = Integer.parseInt(key.substring(TIME_PREFIX.length()));
                long at = prefs.getLong(key, 0L);
                String title = prefs.getString(TITLE_PREFIX + id, "حان وقت الصلاة");
                if (at > now + 1000L) {
                    scheduleOne(app, manager, id, at, title);
                } else {
                    prefs.edit().remove(key).remove(TITLE_PREFIX + id).apply();
                }
            } catch (SecurityException denied) {
                return;
            } catch (Exception ignored) {}
        }
    }

    @PluginMethod
    public void schedule(PluginCall call) {
        JSONArray alarms = call.getArray("alarms");
        if (alarms == null) {
            call.reject("alarms is required");
            return;
        }

        Context context = getContext().getApplicationContext();
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        if (manager == null) {
            call.reject("AlarmManager is unavailable");
            return;
        }
        if (Build.VERSION.SDK_INT >= 31 && !manager.canScheduleExactAlarms()) {
            call.reject("exact_alarm_permission_required");
            return;
        }

        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        cancelStoredAlarms(context, manager, prefs);
        int count = 0;
        long now = System.currentTimeMillis();
        try {
            for (int i = 0; i < alarms.length(); i++) {
                JSObject alarm = JSObject.fromJSONObject(alarms.getJSONObject(i));
                int id = alarm.getInteger("id");
                long at = alarm.getLong("at");
                String title = alarm.getString("title", "حان وقت الصلاة");
                if (at <= now + 1000L) continue;
                scheduleOne(context, manager, id, at, title);
                prefs.edit()
                        .putString(TITLE_PREFIX + id, title)
                        .putLong(TIME_PREFIX + id, at)
                        .apply();
                count++;
            }
        } catch (Exception error) {
            cancelStoredAlarms(context, manager, prefs);
            call.reject("failed to schedule exact adhan alarms", error);
            return;
        }

        JSObject result = new JSObject();
        result.put("scheduled", count);
        result.put("exact", true);
        call.resolve(result);
    }

    @PluginMethod
    public void cancel(PluginCall call) {
        Context context = getContext().getApplicationContext();
        AlarmManager manager = (AlarmManager) context.getSystemService(Context.ALARM_SERVICE);
        SharedPreferences prefs = context.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        if (manager != null) cancelStoredAlarms(context, manager, prefs);
        else prefs.edit().clear().apply();
        call.resolve();
    }
}
