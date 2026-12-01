const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = relative => fs.readFileSync(path.join(__dirname, relative), 'utf8');
const notifications = read('../js/native-notifications.js');
const settings = read('../pages/settings.js');
const plugin = read('android/RafeeqAdhanPlugin.java');
const service = read('android/RafeeqAdhanService.java');
const stopReceiver = read('android/RafeeqAdhanStopReceiver.java');
const bootReceiver = read('android/RafeeqAdhanBootReceiver.java');
const installer = read('install-android-adhan.mjs');
const serviceWorker = read('../sw.js');
const workflow = read('../.github/workflows/qibla-android-build.yml');

assert.match(notifications, /rafeeq_adhan_silent_v4/);
assert.match(notifications, /sound: null/);
assert.doesNotMatch(notifications, /sound: ['"]adhan_notification['"]/);
assert.match(notifications, /requestAdhanPermissions/);
assert.match(settings, /requestAdhanPermissions/);
assert.match(notifications, /notificationsDenied/);
assert.match(notifications, /playback\.schedule/);
assert.doesNotMatch(notifications, /if \(!permissionResult\.granted\) return/);
assert.match(notifications, /id: notification\.id/);
assert.match(notifications, /title: notification\.title/);

assert.match(plugin, /TIME_PREFIX = "alarm_at_"/);
assert.match(plugin, /putLong\(TIME_PREFIX \+ id, at\)/);
assert.match(plugin, /restoreScheduledAlarms/);
assert.match(plugin, /canScheduleExactAlarms\(\)/);
assert.match(plugin, /exact_alarm_permission_required/);
assert.match(plugin, /suffix\.matches\("\[0-9\]\+"\)/);

assert.match(service, /AudioAttributes\.USAGE_ALARM/);
assert.match(service, /CONTENT_TYPE_SPEECH/);
assert.match(service, /إيقاف الأذان/);
assert.match(service, /RafeeqAdhanStopReceiver/);
assert.match(service, /Notification\.VISIBILITY_PUBLIC/);
assert.match(service, /channel\.setSound\(null, null\)/);
assert.match(service, /abandonAudioFocus/);
assert.match(stopReceiver, /stopService/);
assert.match(stopReceiver, /manager\.cancel\(42001\)/);
assert.match(bootReceiver, /RafeeqAdhanPlugin\.restoreScheduledAlarms/);
assert.match(installer, /RafeeqAdhanStopReceiver\.java/);
assert.match(installer, /SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED/);
assert.match(serviceWorker, /rafeeq4-core-v29/);
assert.match(workflow, /feat\/rafeeq-adhan-controls-reliability-2026-12-01/);

console.log('PASS: single full-adhan playback path, alarm-volume audio attributes, stop action, exact-alarm permission, and reboot restore.');
