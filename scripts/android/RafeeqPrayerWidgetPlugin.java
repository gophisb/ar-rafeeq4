package com.gophisb.arrafeeq4;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.PluginMethod;

import org.json.JSONArray;
import org.json.JSONObject;

import android.content.Context;

@CapacitorPlugin(name = "RafeeqPrayerWidget")
public class RafeeqPrayerWidgetPlugin extends Plugin {
    private static final String PREFS = "rafeeq_prayer_widget";
    private static final String SCHEDULE_KEY = "schedule";

    @PluginMethod
    public void updateSchedule(PluginCall call) {
        JSONArray supplied = call.getArray("prayers");
        if (supplied == null) {
            call.reject("prayers is required");
            return;
        }

        JSONArray safe = new JSONArray();
        long now = System.currentTimeMillis();
        try {
            for (int i = 0; i < supplied.length(); i++) {
                JSONObject item = supplied.optJSONObject(i);
                if (item == null) continue;
                String title = item.optString("title", "").trim();
                long at = item.optLong("at", 0L);
                if (title.isEmpty() || at <= now + 1000L) continue;
                JSONObject entry = new JSONObject();
                entry.put("title", title);
                entry.put("at", at);
                safe.put(entry);
            }
        } catch (Exception error) {
            call.reject("invalid prayer schedule", error);
            return;
        }

        Context context = getContext().getApplicationContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(SCHEDULE_KEY, safe.toString())
                .apply();

        RafeeqPrayerWidgetProvider.refreshAll(context);
        JSObject result = new JSObject();
        result.put("saved", safe.length());
        call.resolve(result);
    }

    @PluginMethod
    public void clearSchedule(PluginCall call) {
        Context context = getContext().getApplicationContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .remove(SCHEDULE_KEY)
                .apply();
        RafeeqPrayerWidgetProvider.refreshAll(context);
        call.resolve();
    }
}
