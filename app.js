(function () {
  'use strict';

  var STORAGE_SETTINGS_KEY = 'sunny_clock_settings_v1';
  var STORAGE_CACHE_KEY = 'sunny_clock_weather_cache_v1';
  var REFRESH_INTERVAL_MS = 20 * 60 * 1000; // 20 分鐘更新一次天氣，兼顧即時與省電

  var PRESET_CITIES = [
    { name: '香港', region: '香港', lat: 22.3193, lon: 114.1694 },
    { name: '台北', region: '台灣', lat: 25.0330, lon: 121.5654 },
    { name: '新北', region: '台灣', lat: 25.0169, lon: 121.4628 },
    { name: '台中', region: '台灣', lat: 24.1477, lon: 120.6736 },
    { name: '台南', region: '台灣', lat: 22.9999, lon: 120.2269 },
    { name: '高雄', region: '台灣', lat: 22.6273, lon: 120.3014 },
    { name: '澳門', region: '澳門', lat: 22.1987, lon: 113.5439 },
    { name: '東京', region: '日本', lat: 35.6762, lon: 139.6503 },
    { name: '大阪', region: '日本', lat: 34.6937, lon: 135.5023 },
    { name: '新加坡', region: '新加坡', lat: 1.3521, lon: 103.8198 }
  ];

  var DEFAULT_SETTINGS = {
    city: PRESET_CITIES[0],
    theme: 'auto',
    use24h: true,
    showSeconds: true,
    unit: 'C',
    wmOverride: 'auto',
    nightAuto: true,
    nightStart: '23:00',
    nightEnd: '07:00',
    nightStyle: 'dim-clock',
    peekSeconds: 60,
    lowPowerAnim: false
  };

  var WEEKDAYS_FULL = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  var WEEKDAYS_SHORT = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];

  var THEME_META_COLORS = {
    morning: '#FFE7DC',
    day: '#D6EDFF',
    sky: '#D6EDFF',
    rain: '#D4E6F2',
    sunset: '#F7D8EC',
    peach: '#FFE0EA',
    mint: '#D7F3E8',
    lavender: '#E5E0FF',
    evening: '#262C4A'
  };

  var settings = loadSettings();
  var weatherData = null;
  var lastFetchTs = 0;
  var isFetching = false;

  // 夜間省電狀態管理
  var isSleeping = false;
  var manualNight = false;
  var peekUntil = 0;
  var skipNightWindowId = null;
  var clockTimer = null;
  var lastBurnShiftBucket = -1;
  var toastTimer = null;
  var wakeLockSentinel = null;
  var wmLineIndex = 0;
  var currentWmState = null;

  // DOM 參照快取
  var el = {};

  function $(id) {
    return document.getElementById(id);
  }

  function cacheDOM() {
    el.cityName = $('city-name');
    el.adviceText = $('advice-text');
    el.scheduleDot = $('schedule-dot');
    el.scheduleLabel = $('schedule-label');
    el.btnCity = $('btn-city');
    el.btnSchedule = $('btn-schedule');
    el.btnRefresh = $('btn-refresh');
    el.btnNightToggle = $('btn-night-toggle');
    el.btnFullscreen = $('btn-fullscreen');
    el.btnSettings = $('btn-settings');

    el.dateText = $('date-text');
    el.weekdayBadge = $('weekday-badge');
    el.periodBadge = $('period-badge');
    el.clockHours = $('clock-hours');
    el.clockMinutes = $('clock-minutes');
    el.clockSeconds = $('clock-seconds');
    el.clockAmpm = $('clock-ampm');
    el.sunriseTime = $('sunrise-time');
    el.sunsetTime = $('sunset-time');
    el.updateDot = $('update-dot');
    el.updateText = $('update-text');

    el.heroWeatherIcon = $('hero-weather-icon');
    el.btnWmMode = $('btn-wm-mode');
    el.wmModeLabel = $('wm-mode-label');
    el.wmPreviewChips = $('wm-preview-chips');
    el.currentTemp = $('current-temp');
    el.currentTempUnit = $('current-temp-unit');
    el.weatherDesc = $('weather-desc');
    el.todayHi = $('today-hi');
    el.todayLo = $('today-lo');
    el.metricHumidity = $('metric-humidity');
    el.humidityBar = $('humidity-bar');
    el.humidityFeel = $('humidity-feel');
    el.metricApparent = $('metric-apparent');
    el.apparentFeel = $('apparent-feel');
    el.metricRain = $('metric-rain');
    el.windSpeed = $('wind-speed');

    el.weekRangeNote = $('week-range-note');
    el.forecastList = $('forecast-list');

    el.peekBanner = $('peek-banner');
    el.peekCountdown = $('peek-countdown');
    el.btnPeekSleep = $('btn-peek-sleep');
    el.btnPeekStay = $('btn-peek-stay');

    el.nightOverlay = $('night-overlay');
    el.nightClockBox = $('night-clock-box');
    el.nightMoon = $('night-moon');
    el.nightTime = $('night-time');
    el.nightMeta = $('night-meta');
    el.nightHint = $('night-hint');

    el.settingsModal = $('settings-modal');
    el.btnModalClose = $('btn-modal-close');
    el.inputCitySearch = $('input-city-search');
    el.btnCitySearch = $('btn-city-search');
    el.btnGpsLocate = $('btn-gps-locate');
    el.citySearchResults = $('city-search-results');
    el.presetCities = $('preset-cities');

    el.selectTheme = $('select-theme');
    el.toggle24h = $('toggle-24h');
    el.toggleSeconds = $('toggle-seconds');
    el.selectUnit = $('select-unit');

    el.toggleNightAuto = $('toggle-night-auto');
    el.inputNightStart = $('input-night-start');
    el.inputNightEnd = $('input-night-end');
    el.selectNightStyle = $('select-night-style');
    el.selectPeekSec = $('select-peek-sec');
    el.toggleLowPowerAnim = $('toggle-low-power-anim');
    el.btnPreviewNight = $('btn-preview-night');

    el.toast = $('toast');
  }

  /* ========================================================================
     設定讀寫 (localStorage)
     ======================================================================== */
  function loadSettings() {
    var result = {};
    var key;
    for (key in DEFAULT_SETTINGS) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) {
        result[key] = DEFAULT_SETTINGS[key];
      }
    }
    try {
      var raw = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        for (key in parsed) {
          if (Object.prototype.hasOwnProperty.call(parsed, key)) {
            result[key] = parsed[key];
          }
        }
      }
    } catch (e) {
      // Safari 私密瀏覽可能限制 storage，靜默回退預設值
    }
    return result;
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch (e) {
      // ignore storage quota errors
    }
  }

  function loadWeatherCache() {
    try {
      var raw = localStorage.getItem(STORAGE_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (
        parsed &&
        parsed.cityKey === getCityKey(settings.city) &&
        parsed.data &&
        parsed.data.current &&
        parsed.data.daily
      ) {
        return parsed;
      }
    } catch (e) {
      // ignore
    }
    return null;
  }

  function saveWeatherCache(data, ts) {
    try {
      localStorage.setItem(
        STORAGE_CACHE_KEY,
        JSON.stringify({
          cityKey: getCityKey(settings.city),
          ts: ts,
          data: data
        })
      );
    } catch (e) {
      // ignore
    }
  }

  function getCityKey(city) {
    return Number(city.lat).toFixed(3) + ',' + Number(city.lon).toFixed(3);
  }

  /* ========================================================================
     工具函式
     ======================================================================== */
  function pad2(n) {
    return n < 10 ? '0' + n : String(n);
  }

  function formatTemp(celsius) {
    if (celsius === null || celsius === undefined || isNaN(celsius)) return '--';
    var val = settings.unit === 'F' ? (celsius * 9) / 5 + 32 : celsius;
    return String(Math.round(val));
  }

  function parseTimeToMinutes(hhmm) {
    var parts = String(hhmm || '00:00').split(':');
    var h = parseInt(parts[0], 10) || 0;
    var m = parseInt(parts[1], 10) || 0;
    return h * 60 + m;
  }

  function parseISODateLocal(isoDateStr) {
    var p = String(isoDateStr).split('-');
    return new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
  }

  function extractHHMM(isoDateTimeStr) {
    if (!isoDateTimeStr) return '--:--';
    var idx = isoDateTimeStr.indexOf('T');
    if (idx === -1) return '--:--';
    return isoDateTimeStr.slice(idx + 1, idx + 6);
  }

  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.toast.classList.remove('show');
    }, 2600);
  }

  function getHumidityFeel(h) {
    if (h < 35) return '偏乾燥 🌵';
    if (h < 50) return '乾爽舒適 🍃';
    if (h <= 72) return '柔和舒適 ✨';
    if (h <= 85) return '稍微潮濕 💧';
    return '非常潮濕 ☔';
  }

  function getApparentFeel(c) {
    if (c <= 11) return '寒意滿滿 🧣';
    if (c <= 17) return '涼涼微冷 🧥';
    if (c <= 23) return '微涼舒爽 🌼';
    if (c <= 27) return '暖暖剛剛好 ☀️';
    if (c <= 31) return '稍微悶熱 🍧';
    return '炎熱防曬 🧊';
  }

  function getPeriodLabel(hour) {
    if (hour >= 5 && hour < 9) return '🌅 早安清晨';
    if (hour >= 9 && hour < 12) return '☀️ 元氣上午';
    if (hour >= 12 && hour < 14) return '🍱 悠閒午間';
    if (hour >= 14 && hour < 17) return '🌤️ 暖暖下午';
    if (hour >= 17 && hour < 19) return '🌇 柔和傍晚';
    if (hour >= 19 && hour < 23) return '🌙 溫馨夜晚';
    return '✨ 靜謐深夜';
  }

  function buildCuteAdvice(data) {
    if (!data || !data.current || !data.daily) {
      return '正在為你準備可愛天氣小提醒⋯ ☁️';
    }
    var cur = data.current;
    var todayPop = data.daily.precipitation_probability_max
      ? data.daily.precipitation_probability_max[0]
      : 0;
    var info = window.KawaiiWeather.getWeatherInfo(cur.weather_code, cur.is_day);
    var temp = cur.temperature_2m;
    var hum = cur.relative_humidity_2m;
    var hour = new Date().getHours();

    if (info.mood === 'stormy') {
      return '外面正在打雷下雨，待在室內最安全暖和喔 ⚡';
    }
    if (info.isRainy || todayPop >= 55) {
      return '今天有機會下雨（' + todayPop + '%），出門記得帶把小雨傘喔 ☂️';
    }
    if (info.mood === 'snowy') {
      return '下雪啦！出門別忘了戴上暖呼呼的手套與圍巾 ❄️';
    }
    if (temp <= 13) {
      return '氣溫偏低涼涼的，多穿件外套才不會著涼喔 🧣';
    }
    if (temp >= 31) {
      return '太陽公公好熱情！記得多喝水、躲陰涼處喔 🧊';
    }
    if (hum >= 82) {
      return '濕度高達 ' + Math.round(hum) + '%，開一下除濕或電風扇會更舒服 💧';
    }
    if (hum <= 38) {
      return '空氣偏乾爽，記得多補充水分、擦點護手霜喔 🧴';
    }
    if (hour >= 20 || hour < 5) {
      return '晚風輕輕吹，辛苦一天了，今晚好好放鬆休息吧 🌙';
    }
    if (info.mood === 'sunny' || info.mood === 'partly') {
      return '今天光線溫柔舒爽，很適合散步或曬曬被子喔 ☀️';
    }
    return '雲朵軟綿綿的，今天也祝你有個輕鬆愉快的好心情 ☁️';
  }

  /* ========================================================================
     按時間夜間省電核心邏輯
     ======================================================================== */
  function isInNightSchedule(now) {
    if (!settings.nightAuto) return false;
    var curMin = now.getHours() * 60 + now.getMinutes();
    var startMin = parseTimeToMinutes(settings.nightStart);
    var endMin = parseTimeToMinutes(settings.nightEnd);
    if (startMin === endMin) return false;
    if (startMin > endMin) {
      // 跨日，例如 23:00 -> 07:00
      return curMin >= startMin || curMin < endMin;
    }
    return curMin >= startMin && curMin < endMin;
  }

  function getNightWindowId(now) {
    var curMin = now.getHours() * 60 + now.getMinutes();
    var startMin = parseTimeToMinutes(settings.nightStart);
    var endMin = parseTimeToMinutes(settings.nightEnd);
    var base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    // 跨日凌晨歸屬前一天晚上的同一個夜間視窗
    if (startMin > endMin && curMin < endMin) {
      base.setDate(base.getDate() - 1);
    }
    return base.getFullYear() + '-' + (base.getMonth() + 1) + '-' + base.getDate() + '_' + settings.nightStart;
  }

  function evaluatePowerSavingState(now) {
    var inSched = isInNightSchedule(now);
    var winId = inSched ? getNightWindowId(now) : null;

    // 離開排程時段後，清除「今晚暫不休眠」與暫時查看旗標
    if (!inSched) {
      skipNightWindowId = null;
      peekUntil = 0;
    }

    var shouldSleep = false;
    var isPeeking = false;

    if (manualNight) {
      shouldSleep = true;
    } else if (inSched && skipNightWindowId !== winId) {
      if (peekUntil > Date.now()) {
        shouldSleep = false;
        isPeeking = true;
      } else {
        peekUntil = 0;
        shouldSleep = true;
      }
    }

    // 更新夜間暫時查看浮動條
    if (isPeeking) {
      var remainSec = Math.max(1, Math.ceil((peekUntil - Date.now()) / 1000));
      el.peekCountdown.textContent = '🌙 夜間暫時查看中（將於 ' + remainSec + ' 秒後恢復省電）';
      el.peekBanner.classList.add('visible');
    } else {
      el.peekBanner.classList.remove('visible');
    }

    // 切換睡眠覆蓋層與省電狀態
    if (shouldSleep !== isSleeping) {
      var wasSleeping = isSleeping;
      isSleeping = shouldSleep;
      document.body.classList.toggle('night-sleeping', isSleeping);
      el.nightOverlay.classList.toggle('active', isSleeping);
      el.nightOverlay.classList.toggle('style-black', settings.nightStyle === 'black');

      // 調整時鐘更新頻率：夜間省電改為每 15 秒更新一次，幫舊 A8 晶片大幅減負
      restartClockTicker();

      // 早晨剛喚醒且資料超過 25 分鐘時自動補抓一次最新天氣
      if (wasSleeping && !isSleeping && Date.now() - lastFetchTs > REFRESH_INTERVAL_MS) {
        fetchWeather(false);
      }
    } else {
      el.nightOverlay.classList.toggle('style-black', settings.nightStyle === 'black');
    }

    // 夜間每 3 分鐘輕微漂移夜鐘位置（防老螢幕殘影）
    if (isSleeping && settings.nightStyle !== 'black') {
      var bucket = Math.floor(now.getTime() / (3 * 60 * 1000));
      if (bucket !== lastBurnShiftBucket) {
        lastBurnShiftBucket = bucket;
        var dx = ((bucket * 7) % 21) - 10; // -10px ~ +10px
        var dy = ((bucket * 11) % 17) - 8; // -8px ~ +8px
        el.nightClockBox.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
      }
    }
  }

  function enterManualNight() {
    closeSettings();
    manualNight = true;
    peekUntil = 0;
    evaluatePowerSavingState(new Date());
    updateClock();
  }

  function handleNightOverlayTap() {
    var now = new Date();
    if (manualNight) {
      manualNight = false;
      evaluatePowerSavingState(now);
      updateClock();
      return;
    }
    if (isInNightSchedule(now)) {
      peekUntil = Date.now() + Number(settings.peekSeconds || 60) * 1000;
      evaluatePowerSavingState(now);
      updateClock();
    }
  }

  /* ========================================================================
     時鐘與主題渲染
     ======================================================================== */
  function applyTheme(now) {
    var theme = settings.theme || 'auto';
    if (theme === 'auto') {
      var h = now.getHours();
      var isRainy = false;
      var isApiNight = false;
      if (weatherData && weatherData.current) {
        var info = window.KawaiiWeather.getWeatherInfo(
          weatherData.current.weather_code,
          weatherData.current.is_day
        );
        isRainy = info.isRainy || info.mood === 'stormy';
        isApiNight = weatherData.current.is_day === 0;
      }

      if (h >= 19 || h < 5 || (isApiNight && h >= 18)) {
        theme = 'evening';
      } else if (h >= 5 && h < 8) {
        theme = 'morning';
      } else if (h >= 17 && h < 19) {
        theme = 'sunset';
      } else if (isRainy) {
        theme = 'rain';
      } else {
        theme = 'day';
      }
    }

    if (document.body.getAttribute('data-theme') !== theme) {
      document.body.setAttribute('data-theme', theme);
      var metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme && THEME_META_COLORS[theme]) {
        metaTheme.setAttribute('content', THEME_META_COLORS[theme]);
      }
    }
  }

  function updateScheduleBadge() {
    if (settings.nightAuto) {
      el.scheduleDot.classList.remove('off');
      el.scheduleLabel.textContent = '省電 ' + settings.nightStart + '–' + settings.nightEnd;
    } else {
      el.scheduleDot.classList.add('off');
      el.scheduleLabel.textContent = '定時省電已關';
    }
  }

  function updateClock() {
    var now = new Date();
    evaluatePowerSavingState(now);
    applyTheme(now);

    var h24 = now.getHours();
    var mins = pad2(now.getMinutes());
    var secs = pad2(now.getSeconds());

    var displayHour = h24;
    var ampm = '';
    if (!settings.use24h) {
      ampm = h24 >= 12 ? 'PM' : 'AM';
      displayHour = h24 % 12;
      if (displayHour === 0) displayHour = 12;
    }
    var hStr = pad2(displayHour);

    // 主時鐘
    el.clockHours.textContent = hStr;
    el.clockMinutes.textContent = mins;
    el.clockSeconds.textContent = secs;
    el.clockSeconds.classList.toggle('hidden', !settings.showSeconds);

    if (settings.use24h) {
      el.clockAmpm.classList.add('hidden');
    } else {
      el.clockAmpm.textContent = ampm;
      el.clockAmpm.classList.remove('hidden');
    }

    // 日期與時段問候
    var y = now.getFullYear();
    var m = now.getMonth() + 1;
    var d = now.getDate();
    var wd = now.getDay();
    el.dateText.textContent = y + '年 ' + m + '月 ' + d + '日';
    el.weekdayBadge.textContent = WEEKDAYS_FULL[wd];
    el.periodBadge.textContent = getPeriodLabel(h24);

    // 夜鐘同步
    el.nightTime.textContent = hStr + ':' + mins;
    var tempPart = '--°';
    var humPart = '--%';
    if (weatherData && weatherData.current) {
      tempPart = formatTemp(weatherData.current.temperature_2m) + '°';
      humPart = Math.round(weatherData.current.relative_humidity_2m) + '%';
    }
    el.nightMeta.textContent = m + '月' + d + '日 ' + WEEKDAYS_SHORT[wd] + ' · 氣溫 ' + tempPart + ' · 濕度 ' + humPart;

    // 非睡眠期間定時更新天氣（每 20 分鐘）
    if (!isSleeping && !isFetching && Date.now() - lastFetchTs >= REFRESH_INTERVAL_MS) {
      fetchWeather(false);
    }
  }

  function restartClockTicker() {
    if (clockTimer) clearInterval(clockTimer);
    // 睡眠時改每 15 秒檢查一次（極低 CPU）；醒著且顯示秒數或正在倒數查看時每秒更新，不顯示秒數時每 5 秒更新
    var intervalMs = 1000;
    if (isSleeping) {
      intervalMs = 15000;
    } else if (!settings.showSeconds && peekUntil <= Date.now()) {
      intervalMs = 5000;
    }
    clockTimer = setInterval(updateClock, intervalMs);
  }

  /* ========================================================================
     天氣資料抓取與畫面渲染 (Open-Meteo 免費 API，免金鑰)
     ======================================================================== */
  function fetchWeather(isManual) {
    if (isFetching) return;
    isFetching = true;
    el.btnRefresh.classList.add('spinning');

    var lat = Number(settings.city.lat).toFixed(4);
    var lon = Number(settings.city.lon).toFixed(4);
    var url =
      'https://api.open-meteo.com/v1/forecast' +
      '?latitude=' + encodeURIComponent(lat) +
      '&longitude=' + encodeURIComponent(lon) +
      '&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m' +
      '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset' +
      '&timezone=auto&forecast_days=7';

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        weatherData = data;
        lastFetchTs = Date.now();
        saveWeatherCache(data, lastFetchTs);
        renderWeather(data, lastFetchTs, false);
        applyTheme(new Date());
        if (isManual) {
          showToast('✨ 已更新「' + settings.city.name + '」最新天氣！');
        }
      })
      .catch(function () {
        if (weatherData) {
          el.updateDot.className = 'status-dot stale';
          el.updateText.textContent = '離線顯示快取 · ' + formatClockHHMM(lastFetchTs);
        } else {
          el.updateDot.className = 'status-dot error';
          el.updateText.textContent = '暫時無法連線，稍後重試';
          el.adviceText.textContent = '目前沒有網路連線，請確認 Wi-Fi 後點右上角重整 ☁️';
        }
        if (isManual) {
          showToast('無法取得天氣，請確認網路連線');
        }
      })
      .then(function () {
        isFetching = false;
        el.btnRefresh.classList.remove('spinning');
      });
  }

  function formatClockHHMM(ts) {
    if (!ts) return '--:--';
    var d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function renderWeatherMan(data) {
    var cur = data ? data.current : null;
    var daily = data ? data.daily : null;
    var state = window.KawaiiWeather.getWeatherManState(cur, daily, settings.wmOverride);
    currentWmState = state;

    el.heroWeatherIcon.innerHTML = window.KawaiiWeather.renderWeatherManSVG(state.key);

    var isPreview = settings.wmOverride && settings.wmOverride !== 'auto';
    if (el.wmModeLabel) {
      el.wmModeLabel.textContent = isPreview ? ('試睇 · ' + state.badge) : state.badge;
    }
    if (el.btnWmMode) {
      el.btnWmMode.classList.toggle('is-preview', Boolean(isPreview));
    }

    // 廣東話可愛天氣先生報天氣語錄
    if (state.lines && state.lines.length > 0) {
      el.adviceText.textContent = state.lines[wmLineIndex % state.lines.length];
    }
  }

  function renderWeatherManPreviewChips() {
    if (!el.wmPreviewChips) return;
    var modes = window.KawaiiWeather.WEATHER_MAN_MODES || [];
    var cur = settings.wmOverride || 'auto';
    var html =
      '<button type="button" class="chip-btn' + (cur === 'auto' ? ' selected' : '') + '" data-wm-mode="auto">' +
        '✨ 自動跟真實天氣' +
      '</button>';
    for (var i = 0; i < modes.length; i++) {
      var m = modes[i];
      html +=
        '<button type="button" class="chip-btn' + (cur === m.key ? ' selected' : '') + '" data-wm-mode="' + m.key + '">' +
          m.badge +
        '</button>';
    }
    el.wmPreviewChips.innerHTML = html;
  }

  function pokeWeatherMan() {
    if (!currentWmState) return;
    wmLineIndex = (wmLineIndex + 1) % currentWmState.lines.length;
    el.adviceText.textContent = currentWmState.lines[wmLineIndex];
    el.heroWeatherIcon.classList.remove('tap-pop');
    // 觸發重繪以重播彈跳
    void el.heroWeatherIcon.offsetWidth;
    el.heroWeatherIcon.classList.add('tap-pop');
  }

  function renderWeather(data, updatedTs, isFromCache) {
    if (!data || !data.current || !data.daily) return;

    var cur = data.current;
    var daily = data.daily;
    var info = window.KawaiiWeather.getWeatherInfo(cur.weather_code, cur.is_day);

    // 城市與香港天氣先生報天氣
    el.cityName.textContent = settings.city.name;
    renderWeatherMan(data);

    // 溫度與當天天氣描述
    el.currentTemp.textContent = formatTemp(cur.temperature_2m);
    el.currentTempUnit.textContent = '°' + settings.unit;
    el.weatherDesc.textContent = info.label;

    var todayMax = daily.temperature_2m_max ? daily.temperature_2m_max[0] : null;
    var todayMin = daily.temperature_2m_min ? daily.temperature_2m_min[0] : null;
    el.todayHi.textContent = formatTemp(todayMax) + '°';
    el.todayLo.textContent = formatTemp(todayMin) + '°';

    // 日出日落與更新時間
    el.sunriseTime.textContent = daily.sunrise ? extractHHMM(daily.sunrise[0]) : '--:--';
    el.sunsetTime.textContent = daily.sunset ? extractHHMM(daily.sunset[0]) : '--:--';
    el.updateDot.className = isFromCache ? 'status-dot stale' : 'status-dot';
    el.updateText.textContent = (isFromCache ? '快取 ' : '更新 ') + formatClockHHMM(updatedTs);

    // 濕度 / 體感 / 降雨與風速
    var hum = Math.round(cur.relative_humidity_2m || 0);
    el.metricHumidity.textContent = hum + '%';
    el.humidityBar.style.width = Math.max(8, Math.min(100, hum)) + '%';
    el.humidityFeel.textContent = getHumidityFeel(hum);

    el.metricApparent.textContent = formatTemp(cur.apparent_temperature) + '°';
    el.apparentFeel.textContent = getApparentFeel(cur.apparent_temperature);

    var popToday = daily.precipitation_probability_max
      ? Math.round(daily.precipitation_probability_max[0] || 0)
      : 0;
    el.metricRain.textContent = popToday + '%';
    el.windSpeed.textContent = '🍃 風速 ' + Math.round(cur.wind_speed_10m || 0) + ' km/h';

    // 未來一星期（7 日）天氣預報條
    renderForecast(daily);

    // 同步更新夜鐘溫度摘要
    updateClock();
  }

  function renderForecast(daily) {
    var times = daily.time || [];
    var codes = daily.weather_code || [];
    var highs = daily.temperature_2m_max || [];
    var lows = daily.temperature_2m_min || [];
    var pops = daily.precipitation_probability_max || [];

    var count = Math.min(7, times.length);
    if (count === 0) return;

    var weekMin = Infinity;
    var weekMax = -Infinity;
    var i;
    for (i = 0; i < count; i++) {
      if (lows[i] < weekMin) weekMin = lows[i];
      if (highs[i] > weekMax) weekMax = highs[i];
    }
    var span = Math.max(1, weekMax - weekMin);

    el.weekRangeNote.textContent =
      '本週氣溫 ' + formatTemp(weekMin) + '° ~ ' + formatTemp(weekMax) + '°' + settings.unit;

    var html = '';
    for (i = 0; i < count; i++) {
      var dt = parseISODateLocal(times[i]);
      var dayLabel = i === 0 ? '今天' : (i === 1 ? '明天' : WEEKDAYS_SHORT[dt.getDay()]);
      var dateStr = (dt.getMonth() + 1) + '/' + dt.getDate();
      var pop = Math.round(pops[i] || 0);
      var leftPct = ((lows[i] - weekMin) / span) * 100;
      var widthPct = Math.max(18, ((highs[i] - lows[i]) / span) * 100);
      if (leftPct + widthPct > 100) {
        leftPct = Math.max(0, 100 - widthPct);
      }

      var miniSvg = window.KawaiiWeather.renderWeatherSVG(codes[i], true, true);
      var popHtml = pop >= 10
        ? '<div class="day-pop">💧 ' + pop + '%</div>'
        : '<div class="day-pop dry">💧 ' + pop + '%</div>';

      html +=
        '<div class="day-card' + (i === 0 ? ' is-today' : '') + '">' +
          '<div class="day-top">' +
            '<span class="day-name">' + dayLabel + '</span>' +
            '<span class="day-date">' + dateStr + '</span>' +
          '</div>' +
          '<div class="day-icon">' + miniSvg + '</div>' +
          popHtml +
          '<div class="day-bar-wrap">' +
            '<div class="day-bar-fill" style="left:' + leftPct.toFixed(1) + '%;width:' + widthPct.toFixed(1) + '%;"></div>' +
          '</div>' +
          '<div class="day-temps">' +
            '<span class="day-hi">' + formatTemp(highs[i]) + '°</span>' +
            '<span class="day-lo">' + formatTemp(lows[i]) + '°</span>' +
          '</div>' +
        '</div>';
    }
    el.forecastList.innerHTML = html;
  }

  /* ========================================================================
     城市搜尋與切換
     ======================================================================== */
  function renderPresetCities() {
    var html = '';
    var curKey = getCityKey(settings.city);
    for (var i = 0; i < PRESET_CITIES.length; i++) {
      var c = PRESET_CITIES[i];
      var selected = getCityKey(c) === curKey;
      html +=
        '<button type="button" class="chip-btn' + (selected ? ' selected' : '') + '" data-preset-idx="' + i + '">' +
          c.name +
        '</button>';
    }
    el.presetCities.innerHTML = html;
  }

  function selectCity(cityObj) {
    settings.city = {
      name: cityObj.name,
      region: cityObj.region || '',
      lat: Number(cityObj.lat),
      lon: Number(cityObj.lon)
    };
    saveSettings();
    el.cityName.textContent = settings.city.name;
    el.citySearchResults.innerHTML = '';
    renderPresetCities();
    fetchWeather(true);
  }

  function searchCityByName() {
    var q = (el.inputCitySearch.value || '').trim();
    if (!q) return;

    el.citySearchResults.innerHTML = '<div class="setting-desc">搜尋「' + escapeHtml(q) + '」中⋯</div>';

    var url =
      'https://geocoding-api.open-meteo.com/v1/search?name=' +
      encodeURIComponent(q) +
      '&count=6&language=zh&format=json';

    fetch(url)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (json) {
        var list = json && json.results ? json.results : [];
        if (list.length === 0) {
          el.citySearchResults.innerHTML = '<div class="setting-desc">找不到相關城市，試試輸入英文或較大城市名稱（例：Taipei、Hong Kong、Tokyo）</div>';
          return;
        }
        var html = '';
        for (var i = 0; i < list.length; i++) {
          var item = list[i];
          var sub = [item.admin1, item.country].filter(Boolean).join(' · ');
          html +=
            '<button type="button" class="search-result-item" ' +
              'data-lat="' + item.latitude + '" ' +
              'data-lon="' + item.longitude + '" ' +
              'data-name="' + escapeHtml(item.name) + '" ' +
              'data-region="' + escapeHtml(item.country || '') + '">' +
              '<span>📍 ' + escapeHtml(item.name) + '</span>' +
              '<span class="search-result-meta">' + escapeHtml(sub) + '</span>' +
            '</button>';
        }
        el.citySearchResults.innerHTML = html;
      })
      .catch(function () {
        el.citySearchResults.innerHTML = '<div class="setting-desc">搜尋暫時失敗，請確認網路連線後重試。</div>';
      });
  }

  function locateByGPS() {
    if (!navigator.geolocation) {
      showToast('此瀏覽器不支援自動定位');
      return;
    }
    showToast('正在取得目前位置⋯');
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        selectCity({
          name: '目前位置',
          region: 'GPS',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude
        });
      },
      function () {
        showToast('無法取得定位權限（非 HTTPS 或未允許），請改用手動選擇城市');
      },
      { timeout: 10000 }
    );
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ========================================================================
     設定面板互動與同步
     ======================================================================== */
  function syncSettingsUI() {
    el.selectTheme.value = settings.theme;
    el.toggle24h.checked = Boolean(settings.use24h);
    el.toggleSeconds.checked = Boolean(settings.showSeconds);
    el.selectUnit.value = settings.unit;

    el.toggleNightAuto.checked = Boolean(settings.nightAuto);
    el.inputNightStart.value = settings.nightStart;
    el.inputNightEnd.value = settings.nightEnd;
    el.selectNightStyle.value = settings.nightStyle;
    el.selectPeekSec.value = String(settings.peekSeconds);
    el.toggleLowPowerAnim.checked = Boolean(settings.lowPowerAnim);

    document.body.classList.toggle('low-power-anim', Boolean(settings.lowPowerAnim));
    updateScheduleBadge();
    renderPresetCities();
    renderWeatherManPreviewChips();
  }

  function openSettings(tabName) {
    syncSettingsUI();
    switchTab(tabName || 'city');
    el.settingsModal.classList.add('open');
  }

  function closeSettings() {
    el.settingsModal.classList.remove('open');
  }

  function switchTab(tabName) {
    var btns = document.querySelectorAll('.tab-btn');
    var panels = document.querySelectorAll('.tab-panel');
    var i;
    for (i = 0; i < btns.length; i++) {
      btns[i].classList.toggle('active', btns[i].getAttribute('data-tab') === tabName);
    }
    for (i = 0; i < panels.length; i++) {
      panels[i].classList.toggle('active', panels[i].getAttribute('data-panel') === tabName);
    }
  }

  function bindEvents() {
    el.btnCity.addEventListener('click', function () { openSettings('city'); });
    el.btnSchedule.addEventListener('click', function () { openSettings('power'); });
    el.btnSettings.addEventListener('click', function () { openSettings('city'); });
    if (el.btnWmMode) {
      el.btnWmMode.addEventListener('click', function () { openSettings('city'); });
    }
    el.heroWeatherIcon.addEventListener('click', pokeWeatherMan);
    el.heroWeatherIcon.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') pokeWeatherMan();
    });
    if (el.wmPreviewChips) {
      el.wmPreviewChips.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-wm-mode]');
        if (!btn) return;
        settings.wmOverride = btn.getAttribute('data-wm-mode') || 'auto';
        wmLineIndex = 0;
        saveSettings();
        renderWeatherManPreviewChips();
        renderWeatherMan(weatherData);
        showToast(settings.wmOverride === 'auto' ? '✨ 天氣先生已恢復自動跟隨真實天氣' : '🎭 試睇天氣先生：' + (currentWmState ? currentWmState.title : ''));
      });
    }
    el.btnRefresh.addEventListener('click', function () { fetchWeather(true); });
    el.btnNightToggle.addEventListener('click', enterManualNight);
    if (el.btnFullscreen) {
      el.btnFullscreen.addEventListener('click', toggleFullscreen);
    }
    document.addEventListener('fullscreenchange', updateFullscreenButtonState);
    document.addEventListener('webkitfullscreenchange', updateFullscreenButtonState);
    el.btnPreviewNight.addEventListener('click', enterManualNight);

    el.btnModalClose.addEventListener('click', closeSettings);
    el.settingsModal.addEventListener('click', function (e) {
      if (e.target === el.settingsModal) closeSettings();
    });

    // 分頁切換
    var tabBtns = document.querySelectorAll('.tab-btn');
    for (var i = 0; i < tabBtns.length; i++) {
      tabBtns[i].addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    }

    // 夜間覆蓋層輕觸喚醒
    el.nightOverlay.addEventListener('click', handleNightOverlayTap);
    el.nightOverlay.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') handleNightOverlayTap();
    });

    // 暫時查看浮動條按鈕
    el.btnPeekSleep.addEventListener('click', function () {
      peekUntil = 0;
      evaluatePowerSavingState(new Date());
      updateClock();
    });
    el.btnPeekStay.addEventListener('click', function () {
      var now = new Date();
      if (isInNightSchedule(now)) {
        skipNightWindowId = getNightWindowId(now);
      }
      peekUntil = 0;
      evaluatePowerSavingState(now);
      showToast('本晚將保持亮起，明天會再依排程省電 🌙');
    });

    // 城市搜尋與快捷選擇
    el.btnCitySearch.addEventListener('click', searchCityByName);
    el.inputCitySearch.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') searchCityByName();
    });
    el.btnGpsLocate.addEventListener('click', locateByGPS);

    el.presetCities.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-preset-idx]');
      if (!btn) return;
      var idx = parseInt(btn.getAttribute('data-preset-idx'), 10);
      if (PRESET_CITIES[idx]) selectCity(PRESET_CITIES[idx]);
    });

    el.citySearchResults.addEventListener('click', function (e) {
      var btn = e.target.closest('.search-result-item');
      if (!btn) return;
      selectCity({
        name: btn.getAttribute('data-name'),
        region: btn.getAttribute('data-region'),
        lat: parseFloat(btn.getAttribute('data-lat')),
        lon: parseFloat(btn.getAttribute('data-lon'))
      });
    });

    // 外觀與時鐘設定變更
    el.selectTheme.addEventListener('change', function () {
      settings.theme = this.value;
      saveSettings();
      applyTheme(new Date());
    });

    el.toggle24h.addEventListener('change', function () {
      settings.use24h = this.checked;
      saveSettings();
      updateClock();
    });

    el.toggleSeconds.addEventListener('change', function () {
      settings.showSeconds = this.checked;
      saveSettings();
      updateClock();
      restartClockTicker();
    });

    el.selectUnit.addEventListener('change', function () {
      settings.unit = this.value;
      saveSettings();
      if (weatherData) renderWeather(weatherData, lastFetchTs, false);
    });

    // 省電設定變更
    el.toggleNightAuto.addEventListener('change', function () {
      settings.nightAuto = this.checked;
      saveSettings();
      updateScheduleBadge();
      evaluatePowerSavingState(new Date());
    });

    el.inputNightStart.addEventListener('change', function () {
      settings.nightStart = this.value || '23:00';
      saveSettings();
      updateScheduleBadge();
      evaluatePowerSavingState(new Date());
    });

    el.inputNightEnd.addEventListener('change', function () {
      settings.nightEnd = this.value || '07:00';
      saveSettings();
      updateScheduleBadge();
      evaluatePowerSavingState(new Date());
    });

    el.selectNightStyle.addEventListener('change', function () {
      settings.nightStyle = this.value;
      saveSettings();
      evaluatePowerSavingState(new Date());
    });

    el.selectPeekSec.addEventListener('change', function () {
      settings.peekSeconds = parseInt(this.value, 10) || 60;
      saveSettings();
    });

    el.toggleLowPowerAnim.addEventListener('change', function () {
      settings.lowPowerAnim = this.checked;
      saveSettings();
      document.body.classList.toggle('low-power-anim', Boolean(settings.lowPowerAnim));
    });

    // 分頁重新可見時立即校時與檢查天氣
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        updateClock();
        requestScreenWakeLock();
      }
    });
  }

  /* ========================================================================
     全螢幕切換（支援桌面瀏覽器與 iPad Safari webkitRequestFullscreen）
     ======================================================================== */
  function getFullscreenElement() {
    return (
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.mozFullScreenElement ||
      document.msFullscreenElement ||
      null
    );
  }

  function isTouchFullscreenDevice() {
    var ua = navigator.userAgent || '';
    var isIpadOrIOS = /iPad|iPhone|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return isIpadOrIOS || ('ontouchstart' in window && navigator.maxTouchPoints > 0);
  }

  function updateFullscreenButtonState() {
    var active = Boolean(getFullscreenElement());
    var isStandalone = Boolean(window.navigator && window.navigator.standalone);
    document.body.classList.toggle('is-standalone', isStandalone);
    document.body.classList.toggle('is-fullscreen', active);
    document.body.classList.toggle('is-touch-fullscreen', active && isTouchFullscreenDevice());

    if (!el.btnFullscreen) return;
    el.btnFullscreen.classList.toggle('is-fullscreen', active);
    el.btnFullscreen.setAttribute('title', active ? '退出全螢幕' : '切換全螢幕顯示');
    el.btnFullscreen.setAttribute('aria-label', active ? '退出全螢幕' : '切換全螢幕顯示');
  }

  function toggleFullscreen() {
    if (window.navigator && window.navigator.standalone) {
      showToast('目前已經在主畫面全螢幕模式囉 ✨');
      return;
    }

    var fsEl = getFullscreenElement();
    if (fsEl) {
      var exitFn =
        document.exitFullscreen ||
        document.webkitExitFullscreen ||
        document.mozCancelFullScreen ||
        document.msExitFullscreen;
      if (exitFn) {
        try {
          var exitRes = exitFn.call(document);
          if (exitRes && typeof exitRes.catch === 'function') {
            exitRes.catch(function () {});
          }
        } catch (e) {
          // ignore
        }
      }
      return;
    }

    var root = document.documentElement;
    var reqFn =
      root.requestFullscreen ||
      root.webkitRequestFullscreen ||
      root.mozRequestFullScreen ||
      root.msRequestFullscreen;

    if (!reqFn) {
      showToast('此瀏覽器不支援網頁全螢幕，請用 Safari 分享 →「加入主畫面」✨');
      return;
    }

    try {
      var res = reqFn.call(root);
      if (res && typeof res.catch === 'function') {
        res.catch(function () {
          showToast('無法進入全螢幕，可改用 Safari「加入主畫面」全螢幕顯示 ✨');
        });
      }
    } catch (e) {
      showToast('無法進入全螢幕，可改用 Safari「加入主畫面」全螢幕顯示 ✨');
    }
  }

  /* ========================================================================
     輔助：Screen Wake Lock（支援的瀏覽器自動防休眠）& PWA Service Worker
     ======================================================================== */
  function requestScreenWakeLock() {
    if (!('wakeLock' in navigator) || !navigator.wakeLock || !navigator.wakeLock.request) return;
    navigator.wakeLock.request('screen').then(function (sentinel) {
      wakeLockSentinel = sentinel;
      wakeLockSentinel.addEventListener('release', function () {
        wakeLockSentinel = null;
      });
    }).catch(function () {
      // iPadOS 15 不支援 WakeLock API，已於指南提醒將系統自動鎖定設為永不
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.protocol === 'http:')) {
      navigator.serviceWorker.register('./sw.js').catch(function () {
        // ignore sw registration errors in non-standard contexts
      });
    }
  }

  /* ========================================================================
     啟動流程
     ======================================================================== */
  function init() {
    cacheDOM();
    el.nightMoon.innerHTML = window.KawaiiWeather.renderNightMoonSVG();
    el.cityName.textContent = settings.city.name;
    renderWeatherMan(null);

    syncSettingsUI();
    bindEvents();
    updateFullscreenButtonState();
    updateClock();
    restartClockTicker();

    // 先讀取快取立即呈現，再背景抓取最新天氣
    var cached = loadWeatherCache();
    if (cached) {
      weatherData = cached.data;
      lastFetchTs = cached.ts || 0;
      renderWeather(weatherData, lastFetchTs, true);
    }

    fetchWeather(false);
    requestScreenWakeLock();
    registerServiceWorker();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
