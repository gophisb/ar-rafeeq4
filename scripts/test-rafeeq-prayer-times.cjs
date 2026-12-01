const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

global.window = globalThis;
const calls = [];
global.RafeeqAlgeriaPrayer = {
  calculate(date) {
    calls.push(new Date(date).getTime());
    return {
      source: 'mihrab-methods/algeria',
      formatted: { fajr: '05:00', sunrise: '06:30', dhuhr: '12:00', asr: '15:00', maghrib: '18:00', isha: '20:00' },
      minutes: { fajr: 300, sunrise: 390, dhuhr: 720, asr: 900, maghrib: 1080, isha: 1200 }
    };
  }
};
require('../js/rafeeq-prayer-times.js');

const location = { latitude: 36.19, longitude: 5.41 };
const today = new Date(2026, 11, 1, 11, 0, 0);
const todayTimes = RafeeqPrayerTimes.calculate(today, location);
const middayNext = RafeeqPrayerTimes.getNextPrayer(today, location, todayTimes);
assert.equal(middayNext.name, 'dhuhr');
assert.equal(middayNext.tomorrow, false);
assert.equal(Math.round(middayNext.minutesRemaining), 60);

const afterIsha = new Date(2026, 11, 1, 21, 0, 0);
const tomorrowFajr = RafeeqPrayerTimes.getNextPrayer(afterIsha, location, todayTimes);
assert.equal(tomorrowFajr.name, 'fajr');
assert.equal(tomorrowFajr.tomorrow, true);
assert.equal(Math.round(tomorrowFajr.minutesRemaining), 480);
assert.equal(RafeeqPrayerTimes.formatCountdown(60), '01:00:00');
assert.ok(calls.length >= 2, 'tomorrow must be recalculated from the Mihrab engine');

const workingEngine = global.RafeeqAlgeriaPrayer;
global.RafeeqAlgeriaPrayer = null;
assert.throws(() => RafeeqPrayerTimes.calculate(today, location), /Mihrab/);
global.RafeeqAlgeriaPrayer = workingEngine;
const home = fs.readFileSync(path.join(__dirname, '../pages/home.js'), 'utf8');
const prayer = fs.readFileSync(path.join(__dirname, '../pages/prayer.js'), 'utf8');
const notifications = fs.readFileSync(path.join(__dirname, '../js/native-notifications.js'), 'utf8');
assert.match(home, /RafeeqPrayerTimes\.calculate/);
assert.match(home, /RafeeqPrayerTimes\.getNextPrayer/);
assert.match(prayer, /RafeeqPrayerTimes\.getNextPrayer/);
assert.match(notifications, /RafeeqPrayerTimes\.calculate/);
assert.doesNotMatch(home, /PrayerEngine\.calculate\(/);
assert.doesNotMatch(notifications, /PrayerEngine\.calculate\(/);

console.log('PASS: unified Mihrab source, current-day next prayer, tomorrow Fajr, countdown, and consumer routing.');
