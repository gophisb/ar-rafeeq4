(() => {
  'use strict';

  const ADHAN_KEY = 'rafeeq.adhan.enabled.v1';
  const CHANNEL_ID = 'rafeeq_adhan_silent_v4';
  const BASE_ID = 41000;
  const PRAYER_NAMES = {
    fajr: 'الفجر',
    sunrise: 'الشروق',
    dhuhr: 'الظهر',
    asr: 'العصر',
    maghrib: 'المغرب',
    isha: 'العشاء'
  };
  const PRAYER_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  let lastSignature = '';
  let channelReady = false;

  function nativePlugin() {
    const capacitor = window.Capacitor;
    if (!capacitor || (typeof capacitor.isNativePlatform === 'function' && !capacitor.isNativePlatform())) return null;
    return capacitor.Plugins && capacitor.Plugins.LocalNotifications ? capacitor.Plugins.LocalNotifications : null;
  }

  function adhanPlaybackPlugin() {
    const capacitor = window.Capacitor;
    if (!capacitor || (typeof capacitor.isNativePlatform === 'function' && !capacitor.isNativePlatform())) return null;
    return capacitor.Plugins && capacitor.Plugins.RafeeqAdhan ? capacitor.Plugins.RafeeqAdhan : null;
  }

  function prayerSurfacePlugin() {
    const capacitor = window.Capacitor;
    if (!capacitor || (typeof capacitor.isNativePlatform === 'function' && !capacitor.isNativePlatform())) return null;
    return capacitor.Plugins && capacitor.Plugins.RafeeqPrayerWidget ? capacitor.Plugins.RafeeqPrayerWidget : null;
  }

  function enabled() {
    try { return localStorage.getItem(ADHAN_KEY) === 'true'; } catch (_) { return false; }
  }

  function dateAt(date, minutes) {
    const hour = Math.floor(Number(minutes) / 60);
    const minute = Number(minutes) % 60;
    const value = new Date(date);
    value.setHours(hour, minute, 0, 0);
    return value;
  }

  function numericMinutes(times, key) {
    const value = Number(times && times.minutes && times.minutes[key]);
    return Number.isFinite(value) ? value : null;
  }

  async function prepareChannel(plugin) {
    if (channelReady) return;
    try {
      await plugin.createChannel({
        id: CHANNEL_ID,
        name: 'أوقات الصلاة',
        description: 'تنبيهات أوقات الصلاة والأذان المحلي',
        sound: null,
        importance: 3,
        visibility: 1,
        vibration: false
      });
    } catch (error) {
      console.warn('تعذر إنشاء قناة الأذان؛ ستستمر الإشعارات بالقناة الافتراضية.', error);
    }
    channelReady = true;
  }

  async function cancelManaged(plugin) {
    const notifications = [];
    for (let i = 0; i < 20; i += 1) notifications.push({ id: BASE_ID + i });
    try { await plugin.cancel({ notifications }); } catch (_) {}
  }

  function buildNotifications(location, todayTimes, exact = true) {
    if (!location || !window.RafeeqPrayerTimes) return [];
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const days = [new Date(now), tomorrow];
    return days.flatMap((day, dayOffset) => {
      let times;
      try { times = window.RafeeqPrayerTimes.calculate(day, location); }
      catch (error) {
        console.warn('تعذر حساب مواقيت الجدولة بمحرك محراب الجزائر.', error);
        return [];
      }
      return PRAYER_KEYS.map((key, index) => {
        const minutes = numericMinutes(times, key);
        if (minutes === null) return null;
        const at = dateAt(day, minutes);
        if (at.getTime() <= Date.now() + 5000) return null;
        return {
          id: BASE_ID + (dayOffset * 10) + index,
          title: `حان وقت صلاة ${PRAYER_NAMES[key]}`,
          body: exact ? 'الرفيق — الأذان المحلي' : 'الرفيق — تنبيه وقت الصلاة',
          channelId: CHANNEL_ID,
          schedule: exact ? { at, allowWhileIdle: true, isExactNotification: true } : { at, allowWhileIdle: true },
          sound: null,
          smallIcon: 'ic_launcher'
        };
      }).filter(Boolean);
    });
  }

  function buildPrayerSurfaceSchedule(location) {
    if (!location || !window.RafeeqPrayerTimes) return [];
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const entries = [];
    for (const day of [new Date(now), tomorrow]) {
      const times = window.RafeeqPrayerTimes.calculate(day, location);
      for (const key of PRAYER_KEYS) {
        const minutes = numericMinutes(times, key);
        if (minutes === null) continue;
        const at = dateAt(day, minutes);
        if (at.getTime() > now.getTime() + 5000) {
          entries.push({ key, title: PRAYER_NAMES[key], at: at.getTime() });
        }
      }
    }
    return entries.sort((a, b) => a.at - b.at);
  }

  function localDateKey(date) {
    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  function formatDisplayTimes(times, keys) {
    const formatted = {};
    for (const key of keys) {
      const value = times && times.formatted && times.formatted[key];
      if (typeof value !== 'string' || !/^[0-9]{2}:[0-9]{2}$/.test(value)) {
        throw new Error('Invalid Mihrab display time: ' + key);
      }
      formatted[key] = value;
    }
    return formatted;
  }

  function buildPrayerSurfaceDisplay(location) {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    const times = window.RafeeqPrayerTimes.calculate(now, location);
    const tomorrowTimes = window.RafeeqPrayerTimes.calculate(tomorrow, location);

    let hijriDate = 'التاريخ الهجري غير متاح';
    try {
      hijriDate = new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura', {
        day: 'numeric', month: 'long', year: 'numeric'
      }).format(now);
    } catch (_) {}

    return {
      city: location.name || location.city || 'موقعك الحالي',
      gregorianDate: new Intl.DateTimeFormat('ar-DZ', {
        day: 'numeric', month: 'long', year: 'numeric'
      }).format(now),
      hijriDate,
      dateKey: localDateKey(now),
      tomorrowDateKey: localDateKey(tomorrow),
      times: formatDisplayTimes(times, keys),
      tomorrowTimes: formatDisplayTimes(tomorrowTimes, keys)
    };
  }

  let lastSurfaceSignature = '';
  async function updatePrayerSurfaces(location, force = false) {
    const surface = prayerSurfacePlugin();
    if (!surface || typeof surface.updateSchedule !== 'function') return;
    try {
      const prayers = buildPrayerSurfaceSchedule(location);
      const display = buildPrayerSurfaceDisplay(location);
      const signature = JSON.stringify({ prayers, display });
      if (!force && signature === lastSurfaceSignature) return;
      await surface.updateSchedule({ prayers, display });
      lastSurfaceSignature = signature;
    } catch (error) {
      console.warn('تعذر تحديث أداة الصلاة أو إشعار شاشة القفل.', error);
    }
  }

  async function requestPermissionSafe(plugin) {
    try {
      const permission = await plugin.requestPermissions();
      return { granted: !permission || !permission.display || permission.display === 'granted', permission };
    } catch (error) {
      console.warn('تعذر طلب إذن الإشعارات.', error);
      return { granted: false, permission: { display: 'denied' }, error };
    }
  }

  async function schedule(location, todayTimes, force = false) {
    await updatePrayerSurfaces(location, force);
    const notificationsPlugin = nativePlugin();
    const playback = adhanPlaybackPlugin();
    if (!notificationsPlugin && !playback) return { native: false, scheduled: 0 };

    if (!enabled()) {
      if (notificationsPlugin) await cancelManaged(notificationsPlugin);
      if (playback && typeof playback.cancel === 'function') await playback.cancel();
      lastSignature = '';
      return { native: true, scheduled: 0, disabled: true };
    }

    const signature = JSON.stringify({
      source: location && location.source,
      code: location && location.code,
      lat: location && location.latitude,
      lng: location && location.longitude,
      day: new Date().toDateString(),
      times: todayTimes && todayTimes.minutes
    });
    if (!force && signature === lastSignature) return { native: true, scheduled: 0, unchanged: true };

    let notifications = buildNotifications(location, todayTimes, true);
    let exact = true;
    let localScheduled = 0;
    let permissionResult = { granted: false, permission: { display: 'unsupported' } };

    if (notificationsPlugin) {
      permissionResult = await requestPermissionSafe(notificationsPlugin);
      await cancelManaged(notificationsPlugin);
      if (permissionResult.granted) {
        await prepareChannel(notificationsPlugin);
        try {
          if (notifications.length) await notificationsPlugin.schedule({ notifications });
          localScheduled = notifications.length;
        } catch (error) {
          console.warn('تعذر جدولة تنبيهات النظام الدقيقة؛ سيتم استخدام تنبيهات غير دقيقة وصامتة.', error);
          notifications = buildNotifications(location, todayTimes, false);
          exact = false;
          try {
            if (notifications.length) await notificationsPlugin.schedule({ notifications });
            localScheduled = notifications.length;
          } catch (fallbackError) {
            console.warn('فشلت جدولة تنبيهات النظام الاحتياطية أيضًا.', fallbackError);
            localScheduled = 0;
          }
        }
      } else {
        console.warn('إذن الإشعارات غير ممنوح؛ ستظل جدولة تشغيل الأذان الأصلية مستقلة عن هذا الإذن.');
      }
    }

    let adhanScheduled = 0;
    let exactAlarmPermissionRequired = false;
    if (playback && typeof playback.schedule === 'function') {
      let exactAlarmAllowed = true;
      if (typeof playback.canScheduleExactAlarms === 'function') {
        try {
          const status = await playback.canScheduleExactAlarms();
          exactAlarmAllowed = !!(status && status.allowed);
        } catch (error) {
          console.warn('تعذر التحقق من إذن المنبهات الدقيقة.', error);
          exactAlarmAllowed = false;
        }
      }

      if (!exactAlarmAllowed) {
        exactAlarmPermissionRequired = true;
      } else if (notifications.length) {
        try {
          const result = await playback.schedule({
            alarms: notifications.map(notification => ({
              id: notification.id,
              at: notification.schedule.at.getTime(),
              title: notification.title
            }))
          });
          adhanScheduled = result && Number.isFinite(result.scheduled) ? result.scheduled : notifications.length;
        } catch (error) {
          exactAlarmPermissionRequired = String(error && error.message || error).includes('exact_alarm_permission_required');
          console.warn('تعذر جدولة تشغيل الأذان الأصلي.', error);
        }
      } else if (typeof playback.cancel === 'function') {
        await playback.cancel();
      }
    }

    lastSignature = signature;
    return {
      native: true,
      scheduled: adhanScheduled,
      localNotificationsScheduled: localScheduled,
      exact,
      notificationsDenied: !!(notificationsPlugin && !permissionResult.granted),
      exactAlarmPermissionRequired
    };
  }

  async function requestPermission() {
    const plugin = nativePlugin();
    if (!plugin) return { native: false, display: 'unsupported' };
    const result = await requestPermissionSafe(plugin);
    return result.permission || { display: result.granted ? 'granted' : 'denied' };
  }

  async function requestAdhanPermissions() {
    const notificationsPlugin = nativePlugin();
    const notificationResult = notificationsPlugin
      ? await requestPermissionSafe(notificationsPlugin)
      : { granted: false, permission: { display: 'unsupported' } };
    const playback = adhanPlaybackPlugin();
    let exactAlarmAllowed = true;
    let exactAlarmRequested = false;
    if (playback && typeof playback.canScheduleExactAlarms === 'function') {
      try {
        const status = await playback.canScheduleExactAlarms();
        exactAlarmAllowed = !!(status && status.allowed);
        if (!exactAlarmAllowed && typeof playback.requestExactAlarmPermission === 'function') {
          await playback.requestExactAlarmPermission();
          exactAlarmRequested = true;
        }
      } catch (error) {
        exactAlarmAllowed = false;
        console.warn('تعذر طلب إذن المنبهات الدقيقة.', error);
      }
    }
    return {
      native: !!playback,
      notificationsGranted: !!notificationResult.granted,
      exactAlarmAllowed,
      exactAlarmRequested
    };
  }

  async function refreshFromApp() {
    lastSignature = '';
    const location = window.LocationManager && window.LocationManager.getCurrent ? window.LocationManager.getCurrent() : null;
    if (!location || !window.RafeeqPrayerTimes) return;
    let times;
    try { times = window.RafeeqPrayerTimes.calculate(new Date(), location); }
    catch (error) { console.warn('تعذر تحديث الجدولة: محرك محراب الجزائر غير متاح.', error); return; }
    return schedule(location, times, true);
  }

  let lastResumeRefresh = 0;
  function handleAppResume() {
    if (document.hidden) return;
    const now = Date.now();
    if (now - lastResumeRefresh < 1500) return;
    lastResumeRefresh = now;
    refreshFromApp().catch(error => console.warn('Native adhan resume refresh failed', error));
  }

  document.addEventListener('visibilitychange', handleAppResume);
  window.addEventListener('focus', handleAppResume);
  document.addEventListener('rafeeq:adhanChanged', () => { refreshFromApp().catch(error => console.warn('Native adhan refresh failed', error)); });
  document.addEventListener('rafeeq:locationChanged', () => { refreshFromApp().catch(error => console.warn('Native location refresh failed', error)); });

  window.RafeeqNativeNotifications = {
    schedule,
    requestPermission,
    requestAdhanPermissions,
    refresh: () => { lastSignature = ''; },
    refreshFromApp
  };
})();
