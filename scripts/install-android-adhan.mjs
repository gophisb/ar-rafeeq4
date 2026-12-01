import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const android = path.join(root, 'android');
const pkg = path.join(android, 'app', 'src', 'main');
const javaDir = path.join(pkg, 'java', 'com', 'gophisb', 'arrafeeq4');
const rawDir = path.join(pkg, 'res', 'raw');
const resRoot = path.join(pkg, 'res');

fs.mkdirSync(javaDir, { recursive: true });
fs.mkdirSync(rawDir, { recursive: true });

for (const name of [
  'RafeeqAdhanPlugin.java',
  'RafeeqAdhanReceiver.java',
  'RafeeqAdhanStopReceiver.java',
  'RafeeqAdhanService.java',
  'RafeeqAdhanBootReceiver.java',
  'RafeeqTorchPlugin.java',
  'RafeeqHapticsPlugin.java',
  'RafeeqSharePlugin.java',
  'RafeeqPrayerWidgetPlugin.java',
  'RafeeqPrayerWidgetProvider.java',
  'RafeeqPrayerWidgetReceiver.java'
]) {
  fs.copyFileSync(path.join(root, 'scripts', 'android', name), path.join(javaDir, name));
}
fs.copyFileSync(path.join(root, 'assets', 'audio', 'adhan.mp3'), path.join(rawDir, 'adhan.mp3'));

for (const folder of ['layout', 'drawable', 'xml']) {
  const sourceDir = path.join(root, 'scripts', 'android', 'res', folder);
  const targetDir = path.join(resRoot, folder);
  if (!fs.existsSync(sourceDir)) continue;
  fs.mkdirSync(targetDir, { recursive: true });
  for (const name of fs.readdirSync(sourceDir)) {
    if (name.endsWith('.xml')) {
      fs.copyFileSync(path.join(sourceDir, name), path.join(targetDir, name));
    }
  }
}

const mainActivity = path.join(javaDir, 'MainActivity.java');
fs.writeFileSync(mainActivity, `package com.gophisb.arrafeeq4;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(RafeeqAdhanPlugin.class);
        registerPlugin(RafeeqTorchPlugin.class);
        registerPlugin(RafeeqHapticsPlugin.class);
        registerPlugin(RafeeqSharePlugin.class);
        registerPlugin(RafeeqPrayerWidgetPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
`);

const manifest = path.join(pkg, 'AndroidManifest.xml');
let xml = fs.readFileSync(manifest, 'utf8');
const permissions = [
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'android.permission.WAKE_LOCK',
  'android.permission.CAMERA',
  'android.permission.VIBRATE'
];
for (const permission of permissions) {
  const tag = `    <uses-permission android:name="${permission}" />\\n`;
  if (!xml.includes(`android:name="${permission}"`)) xml = xml.replace('<application', tag + '<application');
}
const components = `\\n        <receiver android:name=".RafeeqAdhanReceiver" android:exported="false" />\\n        <receiver android:name=".RafeeqAdhanStopReceiver" android:exported="false" />\\n        <receiver android:name=".RafeeqAdhanBootReceiver" android:enabled="true" android:exported="false">\\n            <intent-filter>\\n                <action android:name="android.intent.action.BOOT_COMPLETED" />\\n                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />\\n                <action android:name="android.intent.action.TIME_SET" />\\n                <action android:name="android.intent.action.TIMEZONE_CHANGED" />\\n                <action android:name="android.app.action.SCHEDULE_EXACT_ALARM_PERMISSION_STATE_CHANGED" />\\n            </intent-filter>\\n        </receiver>\\n        <service android:name=".RafeeqAdhanService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\\n`;
if (!xml.includes('android:name=".RafeeqAdhanService"')) xml = xml.replace('</application>', components + '    </application>');
const widgetComponents = `\n        <receiver android:name=".RafeeqPrayerWidgetProvider" android:enabled="true" android:exported="true" android:label="الصلاة القادمة — الرفيق">\n            <intent-filter>\n                <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />\n            </intent-filter>\n            <meta-data android:name="android.appwidget.provider" android:resource="@xml/rafeeq_prayer_widget_info" />\n        </receiver>\n        <receiver android:name=".RafeeqPrayerWidgetReceiver" android:enabled="true" android:exported="false" />\n`;
if (!xml.includes('android:name=".RafeeqPrayerWidgetProvider"')) {
  xml = xml.replace('</application>', widgetComponents + '    </application>');
}

fs.writeFileSync(manifest, xml);
console.log('Installed native adhan, prayer widget, and lock-screen layers.');