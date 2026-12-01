const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = relative => fs.readFileSync(path.join(__dirname, relative), 'utf8');
const installer = read('install-android-adhan.mjs');
const nativeBridge = read('../js/native-notifications.js');
const home = read('../pages/home.js');
const provider = read('android/RafeeqPrayerWidgetProvider.java');
const plugin = read('android/RafeeqPrayerWidgetPlugin.java');
const receiver = read('android/RafeeqPrayerWidgetReceiver.java');
const boot = read('android/RafeeqAdhanBootReceiver.java');
const widgetLayout = read('android/res/layout/rafeeq_prayer_widget.xml');
const widgetInfo = read('android/res/xml/rafeeq_prayer_widget_info.xml');
const background = read('android/res/drawable/rafeeq_prayer_widget_bg.xml');
const serviceWorker = read('../sw.js');
const workflow = read('../.github/workflows/qibla-android-build.yml');

for (const name of ['RafeeqPrayerWidgetPlugin.java', 'RafeeqPrayerWidgetProvider.java', 'RafeeqPrayerWidgetReceiver.java']) {
  assert.ok(installer.includes(name), 'installer must copy ' + name);
}
assert.match(installer, /registerPlugin\(RafeeqPrayerWidgetPlugin\.class\)/);
assert.match(installer, /rafeeq_prayer_widget_info/);
assert.match(installer, /android\.appwidget\.action\.APPWIDGET_UPDATE/);
assert.match(plugin, /updateSchedule/);
assert.match(plugin, /RafeeqPrayerWidgetProvider\.refreshAll/);
assert.match(plugin, /dated today and tomorrow prayer times/);
assert.match(plugin, /tomorrowTimes/);
assert.match(plugin, /DISPLAY_KEY/);
assert.ok(provider.includes('import android.appwidget.AppWidgetManager;'));
assert.ok(!provider.includes('import android.app.AppWidgetManager;'));
assert.match(provider, /setChronometerCountDown/);
assert.match(provider, /setUsesChronometer\(true\)/);
assert.match(provider, /Notification\.VISIBILITY_PUBLIC/);
assert.match(provider, /channel\.setSound\(null, null\)/);
assert.match(provider, /channel\.enableVibration\(false\)/);
assert.match(provider, /setOngoing\(true\)/);
assert.match(provider, /setExactAndAllowWhileIdle/);
assert.match(receiver, /refreshAll/);
assert.match(boot, /refreshAll/);
assert.match(widgetLayout, /@\+id\/widget_countdown/);
assert.match(widgetLayout, /Chronometer/);
assert.match(widgetLayout, /TextClock/);
for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
  assert.match(widgetLayout, new RegExp('widget_' + key + '_time'));
  assert.match(provider, new RegExp('"' + key + '"'));
}
assert.match(provider, /widget_hijri/);
assert.match(provider, /ISLAMIC_UMALQURA/);
assert.match(provider, /currentGregorianDate/);
assert.match(provider, /currentDayTimes/);
assert.match(nativeBridge, /tomorrowDateKey/);
assert.match(provider, /midnight\.getTimeInMillis/);
assert.match(provider, /widget_gregorian/);
assert.match(provider, /rafeeq_prayer_widget_active/);
assert.match(provider, /setChronometerCountDown/);
assert.match(widgetInfo, /android:widgetCategory="home_screen"/);
assert.match(background, /#103B37/);
assert.match(nativeBridge, /RafeeqPrayerWidget/);
assert.match(nativeBridge, /buildPrayerSurfaceSchedule/);
assert.match(nativeBridge, /buildPrayerSurfaceDisplay/);
assert.match(nativeBridge, /await surface\.updateSchedule\(\{ prayers, display \}\)/);
assert.match(nativeBridge, /islamic-umalqura/);
assert.match(home, /RafeeqNativeNotifications\.refreshFromApp/);
const scheduleBlock = nativeBridge.slice(nativeBridge.indexOf('async function schedule('), nativeBridge.indexOf('async function requestPermission()'));
assert.ok(scheduleBlock.indexOf('await updatePrayerSurfaces(location, force)') < scheduleBlock.indexOf('if (!enabled())'),
  'widget and lock-screen surfaces must update independently of the adhan toggle');
assert.match(serviceWorker, /rafeeq4-core-v30/);
assert.match(workflow, /feat\/rafeeq-home-widget-lockscreen-2026-12-01/);
assert.match(workflow, /feat\/rafeeq-large-prayer-widget-2026-12-01/);

console.log('PASS: Android home widget, lock-screen countdown, boot refresh, and bridge installation wiring.');
