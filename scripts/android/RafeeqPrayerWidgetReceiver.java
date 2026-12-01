package com.gophisb.arrafeeq4;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

public class RafeeqPrayerWidgetReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context context, Intent intent) {
        RafeeqPrayerWidgetProvider.refreshAll(context.getApplicationContext());
    }
}
