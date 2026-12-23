import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const main = path.join(root, 'android', 'app', 'src', 'main');
const javaDir = path.join(main, 'java', 'com', 'gophisb', 'arrafeeq4');
const rawDir = path.join(main, 'res', 'raw');
fs.mkdirSync(javaDir, { recursive: true });
fs.mkdirSync(rawDir, { recursive: true });

const javaFiles = [
  'RafeeqAdhanPlugin.java',
  'RafeeqAdhanService.java',
  'RafeeqAdhanReceiver.java',
  'RafeeqAdhanStopReceiver.java',
  'RafeeqAdhanBootReceiver.java'
];
for (const name of javaFiles) {
  fs.copyFileSync(path.join(root, 'scripts', 'android', name), path.join(javaDir, name));
}
fs.copyFileSync(path.join(root, 'assets', 'audio', 'adhan.mp3'), path.join(rawDir, 'adhan.mp3'));

const activity = [
  'package com.gophisb.arrafeeq4;',
  '',
  'import android.os.Bundle;',
  'import com.getcapacitor.BridgeActivity;',
  '',
  'public class MainActivity extends BridgeActivity {',
  '    @Override',
  '    public void onCreate(Bundle savedInstanceState) {',
  '        registerPlugin(RafeeqAdhanPlugin.class);',
  '        super.onCreate(savedInstanceState);',
  '    }',
  '}',
  ''
].join('\n');
fs.writeFileSync(path.join(javaDir, 'MainActivity.java'), activity);

const manifestPath = path.join(main, 'AndroidManifest.xml');
let xml = fs.readFileSync(manifestPath, 'utf8');
const permissions = [
  'android.permission.SCHEDULE_EXACT_ALARM',
  'android.permission.POST_NOTIFICATIONS',
  'android.permission.RECEIVE_BOOT_COMPLETED',
  'android.permission.FOREGROUND_SERVICE',
  'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK',
  'android.permission.WAKE_LOCK'
];
for (const permission of permissions) {
  if (!xml.includes('android:name="' + permission + '"')) {
    xml = xml.replace('<application', '    <uses-permission android:name="' + permission + '" />\n<application');
  }
}
const components = [
  '',
  '        <receiver android:name=".RafeeqAdhanReceiver" android:exported="false" />',
  '        <receiver android:name=".RafeeqAdhanStopReceiver" android:exported="false" />',
  '        <receiver android:name=".RafeeqAdhanBootReceiver" android:enabled="true" android:exported="false">',
  '            <intent-filter>',
  '                <action android:name="android.intent.action.BOOT_COMPLETED" />',
  '                <action android:name="android.intent.action.MY_PACKAGE_REPLACED" />',
  '                <action android:name="android.intent.action.TIME_SET" />',
  '                <action android:name="android.intent.action.TIMEZONE_CHANGED" />',
  '            </intent-filter>',
  '        </receiver>',
  '        <service android:name=".RafeeqAdhanService" android:exported="false" android:foregroundServiceType="mediaPlayback" />',
  ''
].join('\n');
if (!xml.includes('android:name=".RafeeqAdhanService"')) {
  xml = xml.replace('</application>', components + '    </application>');
}
fs.writeFileSync(manifestPath, xml);
console.log('Installed the native adhan playback and alarm layer.');
