"use strict";

(() => {
  const SOURCE = 'mihrab-methods/algeria';
  const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const PRAYER_NAMES = {
    fajr: 'الفجر',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء'
  };
  let tomorrowCacheKey = '';
  let tomorrowCache = null;

  function validateTimes(times) {
    if (!times || times.source !== SOURCE || !times.minutes || !times.formatted) {
      throw new Error('Algeria Mihrab prayer times are unavailable or have an unexpected source.');
    }
    for (const key of ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha']) {
      if (!Number.isInteger(times.minutes[key]) || times.minutes[key] < 0 || times.minutes[key] >= 1440) {
        throw new Error('Invalid Mihrab prayer minute value: ' + key);
      }
      if (typeof times.formatted[key] !== 'string' || !/^[0-9]{2}:[0-9]{2}$/.test(times.formatted[key])) {
        throw new Error('Invalid Mihrab formatted prayer time: ' + key);
      }
    }
    return times;
  }

  function calculate(date, location) {
    const engine = window.RafeeqAlgeriaPrayer;
    if (!engine || typeof engine.calculate !== 'function') {
      throw new Error('The bundled Algeria Mihrab engine is not loaded.');
    }
    return validateTimes(engine.calculate(date, location));
  }

  function dateKey(date) {
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }

  function calculateTomorrow(date, location) {
    const tomorrow = new Date(date);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const key = dateKey(tomorrow) + '|' + Number(location?.latitude ?? location?.lat) + '|' + Number(location?.longitude ?? location?.lng);
    if (key !== tomorrowCacheKey) {
      tomorrowCache = calculate(tomorrow, location);
      tomorrowCacheKey = key;
    }
    return tomorrowCache;
  }

  function getNextPrayer(now, location, todayTimes) {
    const times = validateTimes(todayTimes || calculate(now, location));
    const currentMinutes = now.getHours() * 60 + now.getMinutes() + now.getSeconds() / 60;

    for (const name of PRAYER_KEYS) {
      const minutes = times.minutes[name];
      if (minutes > currentMinutes) {
        const target = new Date(now);
        target.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
        return {
          name,
          title: PRAYER_NAMES[name],
          formatted: times.formatted[name],
          minutesRemaining: Math.max(0, (target.getTime() - now.getTime()) / 60000),
          tomorrow: false
        };
      }
    }

    const tomorrow = calculateTomorrow(now, location);
    const minutes = tomorrow.minutes.fajr;
    const target = new Date(now);
    target.setDate(target.getDate() + 1);
    target.setHours(Math.floor(minutes / 60), minutes % 60, 0, 0);
    return {
      name: 'fajr',
      title: PRAYER_NAMES.fajr,
      formatted: tomorrow.formatted.fajr,
      minutesRemaining: Math.max(0, (target.getTime() - now.getTime()) / 60000),
      tomorrow: true
    };
  }

  function formatCountdown(minutes) {
    if (!Number.isFinite(minutes)) return '--:--:--';
    const total = Math.max(0, Math.round(minutes * 60));
    const hours = Math.floor(total / 3600);
    const mins = Math.floor((total % 3600) / 60);
    const seconds = total % 60;
    return [hours, mins, seconds].map(value => String(value).padStart(2, '0')).join(':');
  }

  window.RafeeqPrayerTimes = Object.freeze({
    source: SOURCE,
    calculate,
    calculateTomorrow,
    getNextPrayer,
    formatCountdown
  });
})();
