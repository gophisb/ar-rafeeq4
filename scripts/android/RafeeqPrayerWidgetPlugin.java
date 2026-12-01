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
    private static final String DISPLAY_KEY = "display";
    private static final String[] PRAYER_KEYS = {
        "fajr", "sunrise", "dhuhr", "asr", "maghrib", "isha"
    };

    @PluginMethod
    public void updateSchedule(PluginCall call) {
        JSONArray supplied = call.getArray("prayers");
        JSObject suppliedDisplay = call.getObject("display");
        if (supplied == null || suppliedDisplay == null) {
            call.reject("prayers and display are required");
            return;
        }

        JSONObject suppliedTimes = suppliedDisplay.optJSONObject("times");
        JSONObject suppliedTomorrowTimes = suppliedDisplay.optJSONObject("tomorrowTimes");
        String dateKey = suppliedDisplay.optString("dateKey", "");
        String tomorrowDateKey = suppliedDisplay.optString("tomorrowDateKey", "");
        if (suppliedTimes == null || suppliedTomorrowTimes == null
                || !dateKey.matches("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")
                || !tomorrowDateKey.matches("^[0-9]{4}-[0-9]{2}-[0-9]{2}$")) {
            call.reject("display requires dated today and tomorrow prayer times");
            return;
        }

        JSONObject safeDisplay = new JSONObject();
        JSONArray safe = new JSONArray();
        long now = System.currentTimeMillis();
        try {
            JSONObject times = new JSONObject();
            JSONObject tomorrowTimes = new JSONObject();
            for (String key : PRAYER_KEYS) {
                String value = suppliedTimes.optString(key, "");
                String tomorrowValue = suppliedTomorrowTimes.optString(key, "");
                if (!value.matches("^[0-9]{2}:[0-9]{2}$")
                        || !tomorrowValue.matches("^[0-9]{2}:[0-9]{2}$")) {
                    call.reject("invalid dated display time: " + key);
                    return;
                }
                times.put(key, value);
                tomorrowTimes.put(key, tomorrowValue);
            }
            safeDisplay.put("city", suppliedDisplay.optString("city", "الجزائر"));
            safeDisplay.put("gregorianDate", suppliedDisplay.optString("gregorianDate", "—"));
            safeDisplay.put("hijriDate", suppliedDisplay.optString("hijriDate", "التاريخ الهجري غير متاح"));
            safeDisplay.put("dateKey", dateKey);
            safeDisplay.put("tomorrowDateKey", tomorrowDateKey);
            safeDisplay.put("times", times);
            safeDisplay.put("tomorrowTimes", tomorrowTimes);

            for (int i = 0; i < supplied.length(); i++) {
                JSONObject item = supplied.optJSONObject(i);
                if (item == null) continue;
                String key = item.optString("key", "").trim();
                String title = item.optString("title", "").trim();
                long at = item.optLong("at", 0L);
                boolean knownPrayer = false;
                for (String prayerKey : PRAYER_KEYS) {
                    if (prayerKey.equals(key) && !"sunrise".equals(key)) knownPrayer = true;
                }
                if (!knownPrayer || title.isEmpty() || at <= now + 1000L) continue;
                JSONObject entry = new JSONObject();
                entry.put("key", key);
                entry.put("title", title);
                entry.put("at", at);
                safe.put(entry);
            }
        } catch (Exception error) {
            call.reject("invalid prayer surface payload", error);
            return;
        }

        Context context = getContext().getApplicationContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .putString(SCHEDULE_KEY, safe.toString())
                .putString(DISPLAY_KEY, safeDisplay.toString())
                .apply();

        RafeeqPrayerWidgetProvider.refreshAll(context);
        JSObject result = new JSObject();
        result.put("saved", safe.length());
        result.put("displayUpdated", true);
        call.resolve(result);
    }

    @PluginMethod
    public void clearSchedule(PluginCall call) {
        Context context = getContext().getApplicationContext();
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)
                .edit()
                .remove(SCHEDULE_KEY)
                .remove(DISPLAY_KEY)
                .apply();
        RafeeqPrayerWidgetProvider.refreshAll(context);
        call.resolve();
    }
}