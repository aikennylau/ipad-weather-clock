(function (global) {
  'use strict';

  var STROKE = '#5E4942';

  function getWeatherInfo(code, isDay) {
    var c = Number(code);
    var day = isDay === undefined ? true : Boolean(isDay);

    if (c === 0) {
      return {
        key: day ? 'clear-day' : 'clear-night',
        label: day ? '晴朗萬里' : '星空晴夜',
        shortLabel: day ? '晴天' : '晴夜',
        mood: day ? 'sunny' : 'starry',
        isRainy: false,
        isCloudy: false
      };
    }
    if (c === 1 || c === 2) {
      return {
        key: day ? 'partly-day' : 'partly-night',
        label: c === 1 ? '大致晴朗' : '晴時多雲',
        shortLabel: '多雲時晴',
        mood: day ? 'partly' : 'starry',
        isRainy: false,
        isCloudy: false
      };
    }
    if (c === 3) {
      return {
        key: 'cloudy',
        label: '陰天多雲',
        shortLabel: '陰天',
        mood: 'cloudy',
        isRainy: false,
        isCloudy: true
      };
    }
    if (c === 45 || c === 48) {
      return {
        key: 'fog',
        label: '薄霧朦朧',
        shortLabel: '起霧',
        mood: 'cloudy',
        isRainy: false,
        isCloudy: true
      };
    }
    if (c === 51 || c === 53 || c === 55 || c === 56 || c === 57) {
      return {
        key: 'drizzle',
        label: '毛毛細雨',
        shortLabel: '細雨',
        mood: 'rainy',
        isRainy: true,
        isCloudy: true
      };
    }
    if (c === 61 || c === 66 || c === 80) {
      return {
        key: 'rain',
        label: c === 80 ? '短暫陣雨' : '柔和細雨',
        shortLabel: '小雨',
        mood: 'rainy',
        isRainy: true,
        isCloudy: true
      };
    }
    if (c === 63 || c === 65 || c === 67 || c === 81 || c === 82) {
      return {
        key: 'heavy-rain',
        label: (c === 65 || c === 82) ? '傾盆大雨' : '綿綿中雨',
        shortLabel: (c === 65 || c === 82) ? '大雨' : '中雨',
        mood: 'rainy',
        isRainy: true,
        isCloudy: true
      };
    }
    if (c === 71 || c === 73 || c === 75 || c === 77 || c === 85 || c === 86) {
      return {
        key: 'snow',
        label: '軟綿飄雪',
        shortLabel: '下雪',
        mood: 'snowy',
        isRainy: false,
        isCloudy: true
      };
    }
    if (c === 95 || c === 96 || c === 99) {
      return {
        key: 'thunder',
        label: '雷陣雨',
        shortLabel: '雷雨',
        mood: 'stormy',
        isRainy: true,
        isCloudy: true
      };
    }
    return {
      key: day ? 'partly-day' : 'partly-night',
      label: '多雲',
      shortLabel: '多雲',
      mood: 'cloudy',
      isRainy: false,
      isCloudy: true
    };
  }

  /* ========================================================================
     香港天氣先生：5 級氣溫分級 + 特殊天氣判斷與廣東話可愛台詞
     - < 10°C：打冷震（羽絨＋冷帽＋呼白氣）
     - 10°C – 16°C：涼浸浸（針織冷衫＋格仔頸巾＋暖手熱飲）
     - 17°C – 26°C：舒適宜人（晴天黑超／陰天奶茶／夜晚睡帽／潮濕回南天）
     - 27°C – 30°C：偏熱消暑（短袖衫＋食雪條降溫）
     - >= 31°C：酷熱警告（猛撥團扇＋狂滴汗）
     ======================================================================== */
  var WEATHER_MAN_MODES = [
    { key: 'cold', badge: '🥶 打冷震中', title: '<10°C 打冷震', lines: ['跌穿 10 度凍到騰騰震呀！快啲著厚羽絨同帶暖包 🥶🧣', '好凍呀呼～牙骹都打緊震，飲杯熱嘢暖吓身啦 🧤', '嚴寒天氣！千祈唔好冷親呀，出街包到實一實 ❄️'] },
    { key: 'chilly', badge: '🧣 涼浸浸呀', title: '10–16°C 著冷衫', lines: ['十幾度涼浸浸好有冬日感，著件冷衫圍頸巾啱啱好 🧣☕', '微冷好舒服呀，捧杯熱朱古力暖暖手先 🍫', '早晚有啲涼意，出門記得加件針織外套呀 🧥'] },
    { key: 'warm', badge: '🍦 食雪條中', title: '27–30°C 食雪條', lines: ['廿七八度開始有啲熱，食返支雪條降降溫先 🍦☀️', '今日偏熱出少少汗，著返件清涼短袖最舒服 👕', '太陽有啲曬呀，記得飲多幾啖凍水補充水分 🥤'] },
    { key: 'hot', badge: '🥵 猛撥扇中', title: '≥31°C 猛撥扇', lines: ['超過 31 度熱到就快溶啦！猛撥扇中，記得飲多啲水呀 🥵🪭', '酷熱天氣！出街一定要搽防曬同搵陰涼位 ☀️', '好熱好焗呀，返到室內涼返陣冷氣先 🧊'] },
    { key: 'rain', badge: '🌂 撐遮仔中', title: '落雨撐黃遮', lines: ['落緊毛毛雨呀，出門口記得袋把縮骨遮 🌂', '滴滴答答落雨中，行路小心跣腳呀 💧', '撐住把小黃遮出門，雨天都要保持好心情 ☂️'] },
    { key: 'heavy-rain', badge: '☔ 大雨頂住', title: '大雨著雨衣', lines: ['嘩！落狗屎咁大雨呀，一定要帶把大遮同小心水浸 ☔', '大雨滂沱！著好雨衣撐實把遮，盡量留喺室內安全啲 🌧️', '出面好大雨呀，返屋企記得快啲抹乾身 💦'] },
    { key: 'typhoon', badge: '💨 吹到斜晒', title: '打風雷暴', lines: ['好大風呀吹到成個人斜晒！出街小心啲呀 💨⚡', '雷公公發脾氣加狂風，記得關好門窗留喺安全地方 ⚡', '把遮都就快吹反啦！今日千祈唔好追風呀 🌪️'] },
    { key: 'humid', badge: '💧 回南天笠', title: '回南天潮濕', lines: ['回南天呀！濕度高到滴水，開部抽濕機啦好笠呀 💧😮‍💨', '周身濕漉漉咁，衫都唔易乾，記得關窗抽濕 🧺', '空氣充滿水氣，地板可能濕濕滑滑，行路小心啲 💦'] },
    { key: 'fog', badge: '🌫️ 探頭搵路', title: '大霧朦朧', lines: ['大霧到矇查查睇唔清前路呀，行路搭車慢啲小心啲 🌫️🔍', '周圍白茫茫一片，好似行緊入雲朵裡面咁 ☁️', '能見度偏低，出門預留多啲時間呀 🚌'] },
    { key: 'sunny', badge: '😎 戴黑超中', title: '17–26°C 晴天', lines: ['廿幾度陽光普照好舒服呀！戴返副黑超出去行吓啦 😎☀️', '今日天氣咁靚，曬吓太陽心情都靚晒 ✨', '藍天白雲好寫意，去公園散吓步一流呀 ♪'] },
    { key: 'cloudy', badge: '🧋 嘆奶茶中', title: '17–26°C 陰天', lines: ['唔熱唔凍又有啲雲，嘆返杯港式熱奶茶最寫意 ☁️🧋', '微風輕輕吹，今日好適合慢慢歎個下午茶 🥐', '天空軟綿綿多雲，祝你有個輕鬆愉快嘅一日 🌤️'] },
    { key: 'night', badge: '🌙 睡帽晚安', title: '17–26°C 晚安', lines: ['夜晚氣溫剛剛好，辛苦一日早啲休息充電啦 🌙💤', '星星出咗嚟陪你喇，今晚發個甜夢呀 ✨', '夜深啦，放鬆吓心情準備瞓覺囉 🛌'] }
  ];

  function getModeMeta(key) {
    for (var i = 0; i < WEATHER_MAN_MODES.length; i++) {
      if (WEATHER_MAN_MODES[i].key === key) return WEATHER_MAN_MODES[i];
    }
    return WEATHER_MAN_MODES[9]; // sunny fallback
  }

  function getWeatherManState(current, daily, overrideKey) {
    if (overrideKey && overrideKey !== 'auto') {
      return getModeMeta(overrideKey);
    }
    if (!current) {
      return getModeMeta('cloudy');
    }

    var code = Number(current.weather_code);
    var temp = Number(current.temperature_2m);
    var appTemp = Number(current.apparent_temperature);
    var hum = Number(current.relative_humidity_2m);
    var wind = Number(current.wind_speed_10m || 0);
    var isDay = current.is_day !== 0;
    var info = getWeatherInfo(code, isDay);

    // 1. 打風 / 雷暴 / 強風最優先
    if (info.mood === 'stormy' || wind >= 32) {
      return getModeMeta('typhoon');
    }
    // 2. 下雪或嚴寒（嚴格低過 10°C 才凍到打冷震！）
    if (info.mood === 'snowy' || temp < 10) {
      return getModeMeta('cold');
    }
    // 3. 大雨 / 中雨
    if (info.key === 'heavy-rain') {
      return getModeMeta('heavy-rain');
    }
    // 4. 細雨 / 陣雨
    if (info.isRainy) {
      return getModeMeta('rain');
    }
    // 5. 酷熱天氣（>= 31°C 或體感 >= 34°C 猛撥扇）
    if (temp >= 31 || appTemp >= 34) {
      return getModeMeta('hot');
    }
    // 6. 大霧
    if (info.key === 'fog') {
      return getModeMeta('fog');
    }
    // 7. 清涼偏冷（10°C – 16.9°C：著針織冷衫＋頸巾捧熱飲，舒服唔打震）
    if (temp < 17) {
      return getModeMeta('chilly');
    }
    // 8. 偏熱初夏（27°C – 30.9°C：換短袖食雪條降溫）
    if (temp >= 27) {
      return getModeMeta('warm');
    }
    // 9. 舒適 17°C – 26.9°C 且濕度 >= 82%：香港經典回南天
    if (hum >= 82) {
      return getModeMeta('humid');
    }
    // 10. 舒適 17°C – 26.9°C 夜晚 -> 戴睡帽晚安
    if (!isDay) {
      return getModeMeta('night');
    }
    // 11. 舒適 17°C – 26.9°C 晴天 -> 戴黑超招積揮手
    if (info.mood === 'sunny' || info.mood === 'partly') {
      return getModeMeta('sunny');
    }
    // 12. 舒適 17°C – 26.9°C 陰天多雲 -> 嘆熱奶茶
    return getModeMeta('cloudy');
  }

  /* ========================================================================
     可愛手繪香港天氣先生 SVG 繪製 (viewBox="0 0 180 175")
     ======================================================================== */
  function wmHead(exprHtml, opts) {
    var o = opts || {};
    var blushOpacity = o.blushOpacity || '0.72';
    var skinFill = o.skinFill || '#FFEAD8';
    return (
      '<g class="wm-head">' +
        // 可愛圓耳朵
        '<circle cx="57" cy="70" r="6.5" fill="' + skinFill + '" stroke="' + STROKE + '" stroke-width="3.2"/>' +
        '<circle cx="123" cy="70" r="6.5" fill="' + skinFill + '" stroke="' + STROKE + '" stroke-width="3.2"/>' +
        // 圓滾滾頭部
        '<ellipse cx="90" cy="68" rx="33" ry="30" fill="' + skinFill + '" stroke="' + STROKE + '" stroke-width="3.4"/>' +
        // 招牌小卷毛（戴帽時可隱藏）
        (o.hideHair ? '' :
          '<path d="M 84 39 C 82 26 95 23 99 31 C 102 36 94 39 92 38" fill="none" stroke="' + STROKE + '" stroke-width="3.4" stroke-linecap="round"/>' +
          '<path d="M 79 40 C 75 31 82 27 86 35" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>'
        ) +
        // 腮紅
        '<ellipse cx="69" cy="77" rx="6.8" ry="4" fill="#FFA2B5" opacity="' + blushOpacity + '"/>' +
        '<ellipse cx="111" cy="77" rx="6.8" ry="4" fill="#FFA2B5" opacity="' + blushOpacity + '"/>' +
        exprHtml +
      '</g>'
    );
  }

  function wmBasicLegs(xOffset) {
    var dx = xOffset || 0;
    return (
      '<g transform="translate(' + dx + ',0)">' +
        '<line x1="79" y1="138" x2="79" y2="152" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
        '<line x1="101" y1="138" x2="101" y2="152" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
        '<ellipse cx="76" cy="154" rx="8.5" ry="4.6" fill="#8C6C62" stroke="' + STROKE + '" stroke-width="2.8"/>' +
        '<ellipse cx="104" cy="154" rx="8.5" ry="4.6" fill="#8C6C62" stroke="' + STROKE + '" stroke-width="2.8"/>' +
      '</g>'
    );
  }

  function wmBowTie(yPos) {
    var y = yPos || 101;
    return (
      '<g transform="translate(90,' + y + ')">' +
        '<path d="M 0 0 L -11 -5.5 L -11 5.5 Z" fill="#FF7E92" stroke="' + STROKE + '" stroke-width="2.3" stroke-linejoin="round"/>' +
        '<path d="M 0 0 L 11 -5.5 L 11 5.5 Z" fill="#FF7E92" stroke="' + STROKE + '" stroke-width="2.3" stroke-linejoin="round"/>' +
        '<circle cx="0" cy="0" r="3.4" fill="#FFB2BF" stroke="' + STROKE + '" stroke-width="2.2"/>' +
      '</g>'
    );
  }

  function wmSweaterBody(shirtColor, bellyShade) {
    return (
      '<path d="M 66 105 C 66 96 77 95 90 95 C 103 95 114 96 114 105 L 117 134 C 117 141 106 143 90 143 C 74 143 63 141 63 134 Z" ' +
        'fill="' + shirtColor + '" stroke="' + STROKE + '" stroke-width="3.3" stroke-linejoin="round"/>' +
      '<path d="M 67 131 C 74 139 106 139 113 131 C 108 139 99 141 90 141 C 81 141 72 139 67 131 Z" fill="' + bellyShade + '" opacity="0.7"/>' +
      wmBowTie(101)
    );
  }

  function renderWeatherManSVG(stateKey) {
    var key = stateKey || 'sunny';
    var content = '';

    if (key === 'cold') {
      // 🥶 天氣凍：著厚羽絨＋紅條紋頸巾＋毛球冷帽＋抱臂騰騰震＋呼出白煙＋冰霜
      content =
        // 寒風小雪花背景
        '<g class="kw-twinkle" stroke="#7CC4F5" stroke-width="2.4" stroke-linecap="round">' +
          '<path d="M 26 42 L 26 56 M 19 49 L 33 49 M 21 44 L 31 54 M 31 44 L 21 54"/>' +
          '<path d="M 152 34 L 152 46 M 146 40 L 158 40"/>' +
          '<circle cx="34" cy="112" r="3.5" fill="#B6E2FF" stroke="none"/>' +
        '</g>' +
        // 震動線條（左右漫畫抖動紋）
        '<g class="wm-shiver-lines" fill="none" stroke="#85BFE8" stroke-width="2.6" stroke-linecap="round">' +
          '<path d="M 42 54 Q 37 64 42 74"/>' +
          '<path d="M 35 58 Q 31 64 35 70"/>' +
          '<path d="M 138 54 Q 143 64 138 74"/>' +
          '<path d="M 145 58 Q 149 64 145 70"/>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        // 整個人騰騰震！
        '<g class="wm-shiver">' +
          wmBasicLegs(0) +
          // 脹卜卜粉藍羽絨褸
          '<path d="M 60 105 C 60 95 75 93 90 93 C 105 93 120 95 120 105 L 122 136 C 122 143 108 145 90 145 C 72 145 58 143 58 136 Z" ' +
            'fill="#9BD3F7" stroke="' + STROKE + '" stroke-width="3.4" stroke-linejoin="round"/>' +
          '<path d="M 62 117 Q 90 121 118 117" fill="none" stroke="' + STROKE + '" stroke-width="2.1" opacity="0.45"/>' +
          '<path d="M 61 131 Q 90 135 119 131" fill="none" stroke="' + STROKE + '" stroke-width="2.1" opacity="0.45"/>' +
          // 雙手抱胸縮埋一團
          '<path d="M 62 108 C 52 116 58 128 74 125 L 86 122" fill="#9BD3F7" stroke="' + STROKE + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="M 118 108 C 128 116 122 128 106 125 L 94 122" fill="#9BD3F7" stroke="' + STROKE + '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="88" cy="122" r="5.5" fill="#FF92A5" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '<circle cx="94" cy="122" r="5.5" fill="#FF92A5" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 暖笠笠紅白厚頸巾
          '<rect x="65" y="92" width="50" height="14" rx="7" fill="#FF869A" stroke="' + STROKE + '" stroke-width="3"/>' +
          '<line x1="77" y1="93" x2="77" y2="105" stroke="#FFF4E6" stroke-width="3.5"/>' +
          '<line x1="90" y1="93" x2="90" y2="105" stroke="#FFF4E6" stroke-width="3.5"/>' +
          '<line x1="103" y1="93" x2="103" y2="105" stroke="#FFF4E6" stroke-width="3.5"/>' +
          '<path d="M 101 103 L 107 125 L 116 123 L 111 102 Z" fill="#FF869A" stroke="' + STROKE + '" stroke-width="2.8" stroke-linejoin="round"/>' +
          // 頭部（凍到牙骹震表情）
          wmHead(
            '<path d="M 74 66 L 81 70 L 74 74" fill="none" stroke="' + STROKE + '" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>' +
            '<path d="M 106 66 L 99 70 L 106 74" fill="none" stroke="' + STROKE + '" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>' +
            // 打牙骹波浪嘴
            '<path d="M 80 81 Q 83.5 77.5 87 81 Q 90 84.5 93 81 Q 96.5 77.5 100 81" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>',
            { hideHair: true, blushOpacity: '0.88' }
          ) +
          // 可愛毛球針織冷帽
          '<path d="M 59 56 C 60 32 75 24 90 24 C 105 24 120 32 121 56 Z" fill="#FF8FA3" stroke="' + STROKE + '" stroke-width="3.3" stroke-linejoin="round"/>' +
          '<rect x="55" y="49" width="70" height="12" rx="6" fill="#FFF7EB" stroke="' + STROKE + '" stroke-width="3.1"/>' +
          '<circle cx="90" cy="20" r="8.5" fill="#FFF7EB" stroke="' + STROKE + '" stroke-width="3.1"/>' +
        '</g>' +
        // 呼出白色寒氣雲
        '<g class="wm-breath">' +
          '<path d="M 108 84 C 115 78 126 78 130 84 C 138 82 145 87 143 94 C 141 100 131 101 124 98 C 117 100 110 95 108 84 Z" ' +
            'fill="#FFFFFF" stroke="#A6D5F7" stroke-width="2.3" opacity="0.92"/>' +
          '<circle cx="102" cy="87" r="2.8" fill="#FFFFFF" stroke="#A6D5F7" stroke-width="1.8"/>' +
        '</g>';

    } else if (key === 'chilly') {
      // 🧣 10–16°C 涼浸浸：暖焦糖針織冷衫＋格仔頸巾＋雙手捧住暖手熱朱古力（治癒唔打震！）
      content =
        // 柔和冬日小星點與微風線
        '<g class="kw-twinkle">' +
          '<circle cx="28" cy="46" r="3.6" fill="#FFD685"/>' +
          '<circle cx="152" cy="42" r="3.2" fill="#FFB8C6"/>' +
          '<path d="M 22 76 Q 34 72 44 76" fill="none" stroke="#B6D6EE" stroke-width="2.6" stroke-linecap="round"/>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          // 暖焦糖針織冷衫
          '<path d="M 64 105 C 64 95 76 94 90 94 C 104 94 116 95 116 105 L 118 136 C 118 143 107 144 90 144 C 73 144 62 143 62 136 Z" ' +
            'fill="#F5CBA7" stroke="' + STROKE + '" stroke-width="3.3" stroke-linejoin="round"/>' +
          // 針織直紋裝飾
          '<line x1="76" y1="108" x2="76" y2="140" stroke="#DFAC82" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="90" y1="108" x2="90" y2="141" stroke="#DFAC82" stroke-width="2.2" stroke-linecap="round"/>' +
          '<line x1="104" y1="108" x2="104" y2="140" stroke="#DFAC82" stroke-width="2.2" stroke-linecap="round"/>' +
          // 雙手暖笠笠捧住熱朱古力杯
          '<path d="M 65 110 C 57 120 66 128 77 125" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<path d="M 115 110 C 123 120 114 128 103 125" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<g transform="translate(76,113)">' +
            '<g class="wm-steam" fill="none" stroke="#C9B7AD" stroke-width="2.2" stroke-linecap="round">' +
              '<path d="M 10 -4 Q 7 -11 11 -16"/>' +
              '<path d="M 18 -3 Q 21 -10 17 -15"/>' +
            '</g>' +
            '<rect x="3" y="2" width="22" height="20" rx="6" fill="#FFF8EE" stroke="' + STROKE + '" stroke-width="2.7"/>' +
            '<path d="M 8 10 Q 14 15 20 10" fill="none" stroke="#FF92A5" stroke-width="2.3" stroke-linecap="round"/>' +
          '</g>' +
          '<circle cx="77" cy="125" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '<circle cx="103" cy="125" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 暖笠笠薄荷奶油格仔小頸巾
          '<rect x="66" y="92" width="48" height="13" rx="6.5" fill="#8CD4B8" stroke="' + STROKE + '" stroke-width="2.9"/>' +
          '<line x1="79" y1="93" x2="79" y2="104" stroke="#FFF7EB" stroke-width="3"/>' +
          '<line x1="93" y1="93" x2="93" y2="104" stroke="#FFF7EB" stroke-width="3"/>' +
          '<path d="M 101 102 L 106 119 L 114 117 L 109 101 Z" fill="#8CD4B8" stroke="' + STROKE + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          // 溫暖微笑表情
          wmHead(
            '<path d="M 73 68 Q 78 63 83 68" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 97 68 Q 102 63 107 68" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 84 77 Q 90 83 96 77" fill="none" stroke="' + STROKE + '" stroke-width="2.7" stroke-linecap="round"/>',
            { blushOpacity: '0.82' }
          ) +
        '</g>';

    } else if (key === 'warm') {
      // 🍦 27–30°C 偏熱初夏：清涼短袖衫＋微汗一滴＋開心食緊草莓薄荷雪條降溫！
      content =
        // 右上柔和夏陽
        '<g class="kw-spin-slow-hot" style="transform-origin:150px 30px;">' +
          '<line x1="150" y1="10" x2="150" y2="16" stroke="#FFBE5C" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="150" y1="44" x2="150" y2="50" stroke="#FFBE5C" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="130" y1="30" x2="136" y2="30" stroke="#FFBE5C" stroke-width="3.4" stroke-linecap="round"/>' +
          '<line x1="164" y1="30" x2="170" y2="30" stroke="#FFBE5C" stroke-width="3.4" stroke-linecap="round"/>' +
        '</g>' +
        '<circle cx="150" cy="30" r="12" fill="#FFE07D" stroke="' + STROKE + '" stroke-width="2.8"/>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        '<g class="wm-bounce">' +
          wmBasicLegs(0) +
          // 清涼粉藍波點短袖 T-shirt
          wmSweaterBody('#C8EBFF', '#A2D8FA') +
          '<circle cx="77" cy="120" r="3" fill="#FFFFFF" opacity="0.8"/>' +
          '<circle cx="96" cy="128" r="3" fill="#FFFFFF" opacity="0.8"/>' +
          '<circle cx="105" cy="116" r="2.6" fill="#FFFFFF" opacity="0.8"/>' +
          // 左手自然開心伸出
          '<path d="M 65 110 C 55 117 54 127 60 131" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="60" cy="132" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 頭部（食雪條幸福笑＋額角一滴微汗）
          wmHead(
            '<circle cx="79" cy="68" r="3.4" fill="' + STROKE + '"/>' +
            '<circle cx="77.8" cy="66.8" r="1.2" fill="#FFFFFF"/>' +
            '<path d="M 97 68 Q 102 63 107 68" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 83 77 Q 90 85 97 77 Z" fill="#FF8C9E" stroke="' + STROKE + '" stroke-width="2.3" stroke-linejoin="round"/>',
            { blushOpacity: '0.84' }
          ) +
          // 一滴清涼小汗珠
          '<path class="wm-sweat" d="M 62 54 C 59 59 59 63 62 63 C 65 63 65 59 62 54 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="1.8"/>' +
          // 右手舉住可愛草莓奶油雙色雪條！
          '<g class="wm-wave">' +
            '<path d="M 114 109 C 125 106 132 98 134 89" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
            '<rect x="132" y="81" width="5.5" height="17" rx="2.6" fill="#E5B98A" stroke="' + STROKE + '" stroke-width="2.1" transform="rotate(14 135 88)"/>' +
            '<g transform="rotate(14 139 68)">' +
              '<rect x="128" y="54" width="21" height="29" rx="10" fill="#FFA3B5" stroke="' + STROKE + '" stroke-width="2.7"/>' +
              '<path d="M 129 72 L 148 72 L 148 76 C 148 80 144 82 138.5 82 C 133 82 129 80 129 76 Z" fill="#FFF7DF"/>' +
              '<line x1="135" y1="60" x2="135" y2="69" stroke="#FFD6DF" stroke-width="2.3" stroke-linecap="round"/>' +
            '</g>' +
            '<circle cx="133" cy="91" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '</g>' +
        '</g>';

    } else if (key === 'hot') {
      // 🥵 天氣熱：太陽猛曬＋面紅紅滴大汗＋猛撥團扇
      content =
        // 左上熱情太陽公公
        '<g class="kw-spin-slow-hot">' +
          '<line x1="34" y1="8" x2="34" y2="16" stroke="#FFAA4C" stroke-width="3.8" stroke-linecap="round"/>' +
          '<line x1="34" y1="52" x2="34" y2="60" stroke="#FFAA4C" stroke-width="3.8" stroke-linecap="round"/>' +
          '<line x1="8" y1="34" x2="16" y2="34" stroke="#FFAA4C" stroke-width="3.8" stroke-linecap="round"/>' +
          '<line x1="52" y1="34" x2="60" y2="34" stroke="#FFAA4C" stroke-width="3.8" stroke-linecap="round"/>' +
          '<line x1="16" y1="16" x2="21" y2="21" stroke="#FFAA4C" stroke-width="3.5" stroke-linecap="round"/>' +
          '<line x1="47" y1="47" x2="52" y2="52" stroke="#FFAA4C" stroke-width="3.5" stroke-linecap="round"/>' +
          '<line x1="52" y1="16" x2="47" y2="21" stroke="#FFAA4C" stroke-width="3.5" stroke-linecap="round"/>' +
          '<line x1="21" y1="47" x2="16" y2="52" stroke="#FFAA4C" stroke-width="3.5" stroke-linecap="round"/>' +
        '</g>' +
        '<circle cx="34" cy="34" r="15" fill="#FFDD6B" stroke="' + STROKE + '" stroke-width="3"/>' +
        '<ellipse cx="90" cy="161" rx="36" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          wmSweaterBody('#FFF3C4', '#F5DFA0') +
          // 左手擦汗／攤開
          '<path d="M 65 107 C 51 116 49 128 57 132" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="57" cy="133" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.6"/>' +
          // 頭部（面紅＋吐舌喘氣）
          wmHead(
            '<ellipse cx="90" cy="54" rx="22" ry="8" fill="#FF8C8C" opacity="0.22"/>' +
            '<path d="M 73 68 Q 78 63 83 68" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 97 68 Q 102 63 107 68" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 83 78 Q 90 76 97 78 C 97 86 83 86 83 78 Z" fill="#FF8499" stroke="' + STROKE + '" stroke-width="2.5"/>' +
            '<path d="M 87 82 Q 90 90 93 82" fill="#FF9EB0" stroke="' + STROKE + '" stroke-width="2"/>',
            { blushOpacity: '0.95' }
          ) +
          // 猛滴大汗珠
          '<g class="wm-sweat">' +
            '<path d="M 116 50 C 112 57 112 62 116 62 C 120 62 120 57 116 50 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="2"/>' +
            '<path d="M 64 56 C 61 61 61 65 64 65 C 67 65 67 61 64 56 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="1.8"/>' +
          '</g>' +
          // 右手猛撥可愛團扇！
          '<g class="wm-fan">' +
            '<path d="M 114 109 C 126 112 132 104 137 96" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
            '<line x1="137" y1="97" x2="144" y2="85" stroke="#D9A16C" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="151" cy="74" r="18" fill="#FFB5C5" stroke="' + STROKE + '" stroke-width="3"/>' +
            '<circle cx="151" cy="74" r="11" fill="#FFF7EC" opacity="0.65"/>' +
            '<path d="M 146 74 Q 151 67 156 74" fill="none" stroke="#FF7E96" stroke-width="2.4" stroke-linecap="round"/>' +
            '<circle cx="137" cy="96" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.6"/>' +
            // 扇風動態弧線
            '<path d="M 124 62 Q 120 71 124 80" fill="none" stroke="#FF9FA8" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="4 4"/>' +
          '</g>' +
        '</g>';

    } else if (key === 'rain' || key === 'heavy-rain') {
      var isHeavy = key === 'heavy-rain';
      var coatColor = isHeavy ? '#FFE175' : '#CBE8FF';
      var coatShade = isHeavy ? '#F2C74B' : '#A6D4F8';
      var umbColor = isHeavy ? '#FF9EB0' : '#FFE07A';
      content =
        // 背景雨絲
        '<g class="kw-drop-a">' +
          '<path d="M 24 22 C 20 29 20 34 24 34 C 28 34 28 29 24 22 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.9"/>' +
          '<path d="M 154 28 C 150 35 150 40 154 40 C 158 40 158 35 154 28 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.9"/>' +
          (isHeavy ? '<path d="M 28 84 C 24 91 24 96 28 96 C 32 96 32 91 28 84 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.9"/>' : '') +
        '</g>' +
        '<g class="kw-drop-b">' +
          '<path d="M 140 84 C 136 91 136 96 140 96 C 144 96 144 91 140 84 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.9"/>' +
          '<path d="M 40 60 C 37 66 37 70 40 70 C 43 70 43 66 40 60 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.8"/>' +
          (isHeavy ? '<path d="M 162 112 C 158 119 158 124 162 124 C 166 124 166 119 162 112 Z" fill="#79C7F8" stroke="' + STROKE + '" stroke-width="1.9"/>' : '') +
        '</g>' +
        // 地上小水氹
        '<ellipse cx="90" cy="161" rx="' + (isHeavy ? '46' : '36') + '" ry="7" fill="' + (isHeavy ? '#9FD7FA' : '#8C7A72') + '" opacity="' + (isHeavy ? '0.55' : '0.16') + '"/>' +
        '<g class="wm-sway">' +
          // 可愛雨傘（微微搖曳）
          '<g class="wm-umbrella-sway">' +
            '<line x1="120" y1="36" x2="120" y2="118" stroke="' + STROKE + '" stroke-width="3.6" stroke-linecap="round"/>' +
            '<path d="M 120 118 C 120 124 112 124 112 119" fill="none" stroke="' + STROKE + '" stroke-width="3.3" stroke-linecap="round"/>' +
            '<path d="M 60 54 C 66 20 174 20 176 54 C 160 47 144 48 136 54 C 124 47 112 47 100 54 C 86 47 72 48 60 54 Z" ' +
              'fill="' + umbColor + '" stroke="' + STROKE + '" stroke-width="3.3" stroke-linejoin="round"/>' +
            '<line x1="120" y1="22" x2="120" y2="15" stroke="' + STROKE + '" stroke-width="3.4" stroke-linecap="round"/>' +
            // 遮面水花點點
            (isHeavy ? '<path d="M 96 20 L 92 14 M 146 21 L 151 15" stroke="#6BBBF7" stroke-width="2.5" stroke-linecap="round"/>' : '') +
          '</g>' +
          // 雨靴/腳
          '<line x1="79" y1="138" x2="79" y2="152" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<line x1="101" y1="138" x2="101" y2="152" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<ellipse cx="76" cy="154" rx="8.5" ry="4.8" fill="' + (isHeavy ? '#FF94A8' : '#8C6C62') + '" stroke="' + STROKE + '" stroke-width="2.8"/>' +
          '<ellipse cx="104" cy="154" rx="8.5" ry="4.8" fill="' + (isHeavy ? '#FF94A8' : '#8C6C62') + '" stroke="' + STROKE + '" stroke-width="2.8"/>' +
          // 身體
          wmSweaterBody(coatColor, coatShade) +
          // 雙手：右手撐傘、左手伸出試雨滴
          '<path d="M 111 112 L 120 112" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="120" cy="112" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '<path d="M 65 110 C 54 114 48 111 45 106" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="44" cy="105" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 頭部
          wmHead(
            '<circle cx="79" cy="68" r="3.4" fill="' + STROKE + '"/>' +
            '<circle cx="77.8" cy="66.8" r="1.2" fill="#FFFFFF"/>' +
            '<circle cx="101" cy="68" r="3.4" fill="' + STROKE + '"/>' +
            '<circle cx="99.8" cy="66.8" r="1.2" fill="#FFFFFF"/>' +
            (isHeavy
              ? '<ellipse cx="90" cy="79" rx="4" ry="4.4" fill="#FF92A5" stroke="' + STROKE + '" stroke-width="2.3"/>'
              : '<path d="M 84 77 Q 90 83 96 77" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>'),
            {}
          ) +
        '</g>';

    } else if (key === 'typhoon') {
      // 💨 打風 / 雷暴：成個人吹到斜晒＋把遮吹反＋領呔橫飛＋閃電
      content =
        // 呼嘯狂風線條
        '<g class="wm-wind-gust" fill="none" stroke="#89C2E8" stroke-width="3" stroke-linecap="round">' +
          '<path d="M 10 42 Q 36 38 56 42 Q 66 44 63 36"/>' +
          '<path d="M 8 106 Q 30 102 48 106"/>' +
          '<path d="M 18 134 Q 44 130 62 134"/>' +
        '</g>' +
        // 可愛小閃電
        '<path class="kw-bolt" d="M 148 14 L 136 35 L 146 35 L 140 54 L 160 30 L 149 30 Z" fill="#FFE066" stroke="' + STROKE + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<ellipse cx="94" cy="161" rx="38" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        // 整個人被風吹斜掙扎！
        '<g class="wm-wind-lean">' +
          wmBasicLegs(0) +
          wmSweaterBody('#C8DDF6', '#A7C5EB') +
          // 橫飛嘅紅頸巾
          '<path class="wm-flutter" d="M 96 100 Q 124 94 148 102 Q 134 112 104 108 Z" fill="#FF7E92" stroke="' + STROKE + '" stroke-width="2.6" stroke-linejoin="round"/>' +
          // 雙手死命捉實吹反咗嘅小雨傘
          '<line x1="114" y1="112" x2="146" y2="74" stroke="' + STROKE + '" stroke-width="3.6" stroke-linecap="round"/>' +
          '<path d="M 124 58 C 134 80 156 96 171 86 C 164 72 154 62 146 58 C 138 64 131 64 124 58 Z" ' +
            'fill="#FFE07A" stroke="' + STROKE + '" stroke-width="3" stroke-linejoin="round"/>' +
          '<path d="M 110 110 L 122 104" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<path d="M 68 112 Q 90 120 118 108" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="121" cy="105" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 驚慌大眼表情＋冷汗
          wmHead(
            '<circle cx="79" cy="68" r="4.5" fill="#FFFFFF" stroke="' + STROKE + '" stroke-width="2.4"/>' +
            '<circle cx="80.5" cy="68" r="2" fill="' + STROKE + '"/>' +
            '<circle cx="101" cy="68" r="4.5" fill="#FFFFFF" stroke="' + STROKE + '" stroke-width="2.4"/>' +
            '<circle cx="102.5" cy="68" r="2" fill="' + STROKE + '"/>' +
            '<ellipse cx="91" cy="80" rx="5.5" ry="4.2" fill="#FF92A5" stroke="' + STROKE + '" stroke-width="2.4"/>' +
            '<path d="M 64 52 C 60 58 60 63 64 63 C 68 63 68 58 64 52 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="2"/>',
            {}
          ) +
        '</g>';

    } else if (key === 'humid') {
      // 💧 香港回南天：周身掛滿晶瑩水珠＋拎毛巾抹額頭＋無奈嘆氣
      content =
        // 潮濕水氣底暈
        '<circle cx="90" cy="86" r="62" fill="#C9EBF8" opacity="0.42"/>' +
        // 飄浮水氣波浪線
        '<g class="wm-fog-drift" fill="none" stroke="#7BC2DF" stroke-width="3" stroke-linecap="round" opacity="0.72">' +
          '<path d="M 22 44 Q 28 34 22 24"/>' +
          '<path d="M 158 50 Q 164 40 158 30"/>' +
          '<path d="M 28 134 Q 34 124 28 114"/>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="36" ry="6.5" fill="#8CC4DF" opacity="0.28"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          wmSweaterBody('#DDF6ED', '#B7E7D8') +
          // 右手自然下垂無奈
          '<path d="M 114 110 C 122 120 122 130 117 134" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="117" cy="135" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 頭部（半瞇眼無奈回南天表情）
          wmHead(
            '<line x1="73" y1="68" x2="84" y2="68" stroke="' + STROKE + '" stroke-width="3" stroke-linecap="round"/>' +
            '<line x1="96" y1="68" x2="107" y2="68" stroke="' + STROKE + '" stroke-width="3" stroke-linecap="round"/>' +
            '<path d="M 85 80 Q 90 76.5 95 80" fill="none" stroke="' + STROKE + '" stroke-width="2.6" stroke-linecap="round"/>',
            { blushOpacity: '0.62' }
          ) +
          // 左手拎小毛巾抹汗！
          '<g class="wm-wipe">' +
            '<path d="M 65 108 C 52 98 54 74 66 64" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
            '<rect x="57" y="48" width="22" height="16" rx="5" fill="#FFFFFF" stroke="' + STROKE + '" stroke-width="2.6" transform="rotate(-14 68 56)"/>' +
            '<circle cx="67" cy="64" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '</g>' +
          // 周身掛住好多晶瑩水珠（經典回南天！）
          '<g class="wm-sweat">' +
            '<path d="M 128 52 C 123 60 123 66 128 66 C 133 66 133 60 128 52 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="2.1"/>' +
            '<path d="M 46 84 C 42 91 42 96 46 96 C 50 96 50 91 46 84 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="2"/>' +
            '<path d="M 138 104 C 134 111 134 116 138 116 C 142 116 142 111 138 104 Z" fill="#7CCCF9" stroke="' + STROKE + '" stroke-width="2"/>' +
            '<circle cx="116" cy="46" r="3.4" fill="#9EDBFF" stroke="' + STROKE + '" stroke-width="1.6"/>' +
          '</g>' +
        '</g>';

    } else if (key === 'fog') {
      // 🌫️ 起霧：攞放大鏡探頭周圍搵路＋軟綿綿霧氣絲帶
      content =
        '<g class="wm-fog-drift" opacity="0.82">' +
          '<path d="M 14 48 Q 52 38 92 48 Q 132 58 166 48" fill="none" stroke="#CBE0EE" stroke-width="9" stroke-linecap="round"/>' +
          '<path d="M 18 144 Q 60 135 104 144 Q 140 151 168 142" fill="none" stroke="#D9EAF5" stroke-width="8" stroke-linecap="round"/>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.14"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          wmSweaterBody('#E8EDF6', '#CDD8EB') +
          '<path d="M 65 110 C 56 118 57 128 63 132" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="63" cy="133" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          wmHead(
            '<circle cx="79" cy="68" r="3.3" fill="' + STROKE + '"/>' +
            '<circle cx="101" cy="68" r="4.6" fill="' + STROKE + '"/>' +
            '<circle cx="99.5" cy="66.5" r="1.5" fill="#FFFFFF"/>' +
            '<ellipse cx="90" cy="79" rx="3.4" ry="3.2" fill="none" stroke="' + STROKE + '" stroke-width="2.5"/>',
            {}
          ) +
          // 右手舉住可愛放大鏡探頭望！
          '<path d="M 114 109 C 128 104 134 92 128 84" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<line x1="118" y1="81" x2="132" y2="93" stroke="#C88B63" stroke-width="5.2" stroke-linecap="round"/>' +
          '<circle cx="106" cy="69" r="15" fill="#DFF5FF" fill-opacity="0.55" stroke="' + STROKE + '" stroke-width="3.2"/>' +
          '<path d="M 98 63 Q 103 58 110 61" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="128" cy="88" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
        '</g>';

    } else if (key === 'sunny') {
      // 😎 晴天好天氣：招牌戴黑超＋招積微笑＋開心揮手彈跳＋太陽＋音符
      content =
        // 右上角微笑太陽
        '<g class="kw-spin-slow-hot" style="transform-origin:148px 32px;">' +
          '<line x1="148" y1="8" x2="148" y2="15" stroke="#FFBE5C" stroke-width="3.6" stroke-linecap="round"/>' +
          '<line x1="148" y1="49" x2="148" y2="56" stroke="#FFBE5C" stroke-width="3.6" stroke-linecap="round"/>' +
          '<line x1="124" y1="32" x2="131" y2="32" stroke="#FFBE5C" stroke-width="3.6" stroke-linecap="round"/>' +
          '<line x1="165" y1="32" x2="172" y2="32" stroke="#FFBE5C" stroke-width="3.6" stroke-linecap="round"/>' +
          '<line x1="131" y1="15" x2="136" y2="20" stroke="#FFBE5C" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="160" y1="44" x2="165" y2="49" stroke="#FFBE5C" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="165" y1="15" x2="160" y2="20" stroke="#FFBE5C" stroke-width="3.2" stroke-linecap="round"/>' +
          '<line x1="136" y1="44" x2="131" y2="49" stroke="#FFBE5C" stroke-width="3.2" stroke-linecap="round"/>' +
        '</g>' +
        '<circle cx="148" cy="32" r="14" fill="#FFE07D" stroke="' + STROKE + '" stroke-width="2.9"/>' +
        // 閃亮音符與星點
        '<g class="kw-twinkle">' +
          '<path d="M 32 46 L 32 28 L 44 25 L 44 41" fill="none" stroke="#FF8FA3" stroke-width="2.9" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<circle cx="28.5" cy="46.5" r="4" fill="#FF8FA3"/>' +
          '<circle cx="40.5" cy="41.5" r="4" fill="#FF8FA3"/>' +
          '<circle cx="24" cy="76" r="3.4" fill="#FFD166"/>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        // 開心輕快彈跳！
        '<g class="wm-bounce">' +
          wmBasicLegs(0) +
          wmSweaterBody('#FFF5D4', '#F5E1A8') +
          // 左手叉腰超有自信
          '<path d="M 65 109 C 52 115 53 128 65 130" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          // 右手高舉開朗揮手！
          '<g class="wm-wave">' +
            '<path d="M 114 108 C 127 101 136 88 138 75" fill="none" stroke="' + STROKE + '" stroke-width="4.4" stroke-linecap="round"/>' +
            '<circle cx="139" cy="72" r="5.8" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.6"/>' +
          '</g>' +
          // 頭部＋招牌型仔黑超（太陽眼鏡）＋招積開心大笑
          wmHead(
            // 黑超鏡框
            '<rect x="64" y="59" width="23" height="14.5" rx="6" fill="#4C3B36" stroke="' + STROKE + '" stroke-width="2.6"/>' +
            '<rect x="93" y="59" width="23" height="14.5" rx="6" fill="#4C3B36" stroke="' + STROKE + '" stroke-width="2.6"/>' +
            '<line x1="87" y1="65" x2="93" y2="65" stroke="' + STROKE + '" stroke-width="2.8"/>' +
            '<line x1="59" y1="64" x2="64" y2="64" stroke="' + STROKE + '" stroke-width="2.6"/>' +
            '<line x1="116" y1="64" x2="121" y2="64" stroke="' + STROKE + '" stroke-width="2.6"/>' +
            // 黑超反光斜線
            '<line x1="69" y1="69" x2="76" y2="62" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" opacity="0.72"/>' +
            '<line x1="98" y1="69" x2="105" y2="62" stroke="#FFFFFF" stroke-width="2.3" stroke-linecap="round" opacity="0.72"/>' +
            // 開心大笑嘴
            '<path d="M 81 78 Q 90 88 99 78 Z" fill="#FF8C9E" stroke="' + STROKE + '" stroke-width="2.4" stroke-linejoin="round"/>',
            {}
          ) +
        '</g>';

    } else if (key === 'night') {
      // 🌙 夜晚平靜：戴星星睡帽＋抱住奶油小月亮咕𠱸＋飄 Zzz
      content =
        // 彎彎小月亮與星星
        '<g class="kw-twinkle">' +
          '<path d="M 32 22 L 34.5 28 L 40.5 30.5 L 34.5 33 L 32 39 L 29.5 33 L 23.5 30.5 L 29.5 28 Z" fill="#FFE68F"/>' +
          '<circle cx="150" cy="40" r="3.4" fill="#FFE68F"/>' +
          '<circle cx="24" cy="64" r="2.8" fill="#C9E3FF"/>' +
        '</g>' +
        // 飄浮 Zzz
        '<g class="wm-zzz" fill="#A59BE8" font-family="Fredoka, sans-serif" font-weight="700">' +
          '<text x="128" y="54" font-size="15">z</text>' +
          '<text x="140" y="40" font-size="19">Z</text>' +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          // 粉藍星點睡衣
          wmSweaterBody('#C9D2F8', '#AEB9EA') +
          // 抱住奶油色月亮小枕頭
          '<path d="M 103 106 C 85 104 74 115 76 128 C 78 139 92 145 107 140 C 115 137 120 131 121 124 C 110 127 101 123 99 115 C 98 111 100 108 103 106 Z" ' +
            'fill="#FFE999" stroke="' + STROKE + '" stroke-width="2.9" stroke-linejoin="round"/>' +
          '<path d="M 65 110 C 66 122 74 127 83 125" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="84" cy="125" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          '<path d="M 114 110 C 118 120 114 127 105 126" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="104" cy="126" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 頭部（安詳睡眼微笑）
          wmHead(
            '<path d="M 73 69 Q 78 73.5 83 69" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 97 69 Q 102 73.5 107 69" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
            '<path d="M 85 78 Q 90 82 95 78" fill="none" stroke="' + STROKE + '" stroke-width="2.5" stroke-linecap="round"/>',
            { hideHair: true }
          ) +
          // 可愛粉藍彎彎睡帽＋尾端毛波波
          '<path d="M 58 55 C 62 28 84 20 104 28 C 122 35 135 45 144 59 C 130 56 121 55 118 55 Z" ' +
            'fill="#8E9CE6" stroke="' + STROKE + '" stroke-width="3.2" stroke-linejoin="round"/>' +
          '<rect x="55" y="48" width="68" height="11" rx="5.5" fill="#FFF7EB" stroke="' + STROKE + '" stroke-width="3"/>' +
          '<circle cx="146" cy="61" r="7.5" fill="#FFE999" stroke="' + STROKE + '" stroke-width="2.8"/>' +
        '</g>';

    } else {
      // ☁️ 陰天多雲：悠閒捧住熱騰騰港式奶茶＋頭頂微笑軟綿雲
      content =
        // 左上軟綿小雲朵
        '<g class="kw-float" transform="translate(8,6) scale(0.36)">' +
          fluffyCloudPath('#FFFDF9', '#DFEEFB', 7) +
        '</g>' +
        '<ellipse cx="90" cy="161" rx="34" ry="6.5" fill="#8C7A72" opacity="0.16"/>' +
        '<g class="wm-sway">' +
          wmBasicLegs(0) +
          wmSweaterBody('#D9F3E7', '#B6E5D0') +
          // 左手自然放鬆
          '<path d="M 65 110 C 56 119 57 129 63 133" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<circle cx="63" cy="134" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
          // 頭部（溫柔滿足笑容）
          wmHead(
            '<path d="M 73 68 Q 78 63 83 68" fill="none" stroke="' + STROKE + '" stroke-width="2.9" stroke-linecap="round"/>' +
            '<path d="M 97 68 Q 102 63 107 68" fill="none" stroke="' + STROKE + '" stroke-width="2.9" stroke-linecap="round"/>' +
            '<path d="M 84 77 Q 90 83 96 77" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>',
            {}
          ) +
          // 右手捧住熱騰騰港式奶茶杯！
          '<path d="M 114 109 C 125 114 131 114 134 109" fill="none" stroke="' + STROKE + '" stroke-width="4.2" stroke-linecap="round"/>' +
          '<g transform="translate(128,90)">' +
            // 熱氣飄升
            '<g class="wm-steam" fill="none" stroke="#C5B4AA" stroke-width="2.3" stroke-linecap="round">' +
              '<path d="M 9 -4 Q 6 -11 10 -17"/>' +
              '<path d="M 17 -3 Q 20 -10 16 -16"/>' +
            '</g>' +
            // 奶茶杯＋杯耳
            '<path d="M 24 8 C 31 8 31 20 24 20" fill="none" stroke="' + STROKE + '" stroke-width="2.8"/>' +
            '<path d="M 2 4 L 24 4 L 21 25 C 20 28 6 28 5 25 Z" fill="#FFF8EE" stroke="' + STROKE + '" stroke-width="2.8" stroke-linejoin="round"/>' +
            '<ellipse cx="13" cy="5" rx="10" ry="3.2" fill="#D4956A" stroke="' + STROKE + '" stroke-width="2"/>' +
            '<circle cx="13" cy="16" r="3.4" fill="#FFA6B8" opacity="0.75"/>' +
          '</g>' +
          '<circle cx="131" cy="109" r="5" fill="#FFEAD8" stroke="' + STROKE + '" stroke-width="2.5"/>' +
        '</g>';
    }

    var meta = getModeMeta(key);
    return '<svg class="kw-svg wm-svg" viewBox="0 0 180 175" role="img" aria-label="香港天氣先生：' + meta.title + '">' + content + '</svg>';
  }

  /* ========================================================================
     可愛迷你天氣圖示（用於 7 日預報條與夜間小月亮）
     ======================================================================== */
  function faceHappy(cx, cy, scale) {
    var s = scale || 1;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
        '<ellipse cx="-16" cy="5" rx="6.2" ry="3.8" fill="#FFA6B8" opacity="0.72"/>' +
        '<ellipse cx="16" cy="5" rx="6.2" ry="3.8" fill="#FFA6B8" opacity="0.72"/>' +
        '<circle cx="-10" cy="-1.5" r="3.4" fill="' + STROKE + '"/>' +
        '<circle cx="-11.1" cy="-2.7" r="1.2" fill="#FFFFFF"/>' +
        '<circle cx="10" cy="-1.5" r="3.4" fill="' + STROKE + '"/>' +
        '<circle cx="8.9" cy="-2.7" r="1.2" fill="#FFFFFF"/>' +
        '<path d="M -5 3.5 Q 0 8.5 5 3.5" fill="none" stroke="' + STROKE + '" stroke-width="2.7" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function faceSmileArc(cx, cy, scale) {
    var s = scale || 1;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
        '<ellipse cx="-17" cy="5" rx="6.5" ry="4" fill="#FFA6B8" opacity="0.72"/>' +
        '<ellipse cx="17" cy="5" rx="6.5" ry="4" fill="#FFA6B8" opacity="0.72"/>' +
        '<path d="M -14 -1 Q -10 -6 -6 -1" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M 6 -1 Q 10 -6 14 -1" fill="none" stroke="' + STROKE + '" stroke-width="2.8" stroke-linecap="round"/>' +
        '<path d="M -4.5 3.5 Q 0 8.5 4.5 3.5" fill="none" stroke="' + STROKE + '" stroke-width="2.7" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function faceSleepy(cx, cy, scale) {
    var s = scale || 1;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
        '<ellipse cx="-16" cy="4.5" rx="5.8" ry="3.5" fill="#FFA6B8" opacity="0.65"/>' +
        '<ellipse cx="16" cy="4.5" rx="5.8" ry="3.5" fill="#FFA6B8" opacity="0.65"/>' +
        '<path d="M -13.5 -1 Q -9.5 2.5 -5.5 -1" fill="none" stroke="' + STROKE + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M 5.5 -1 Q 9.5 2.5 13.5 -1" fill="none" stroke="' + STROKE + '" stroke-width="2.6" stroke-linecap="round"/>' +
        '<path d="M -3.5 4.2 Q 0 6.8 3.5 4.2" fill="none" stroke="' + STROKE + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function faceBraveRain(cx, cy, scale) {
    var s = scale || 1;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
        '<ellipse cx="-15" cy="5" rx="5.6" ry="3.4" fill="#FFA6B8" opacity="0.68"/>' +
        '<ellipse cx="15" cy="5" rx="5.6" ry="3.4" fill="#FFA6B8" opacity="0.68"/>' +
        '<circle cx="-9.5" cy="-1.5" r="3.2" fill="' + STROKE + '"/>' +
        '<circle cx="-10.5" cy="-2.6" r="1.1" fill="#FFFFFF"/>' +
        '<circle cx="9.5" cy="-1.5" r="3.2" fill="' + STROKE + '"/>' +
        '<circle cx="8.5" cy="-2.6" r="1.1" fill="#FFFFFF"/>' +
        '<ellipse cx="0" cy="5" rx="3.2" ry="3.6" fill="#FF92A5" stroke="' + STROKE + '" stroke-width="2.1"/>' +
      '</g>'
    );
  }

  function faceThunder(cx, cy, scale) {
    var s = scale || 1;
    return (
      '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
        '<ellipse cx="-16" cy="5" rx="5.5" ry="3.2" fill="#FFA6B8" opacity="0.68"/>' +
        '<ellipse cx="16" cy="5" rx="5.5" ry="3.2" fill="#FFA6B8" opacity="0.68"/>' +
        '<path d="M -13 -4 L -7 -1 L -13 2" fill="none" stroke="' + STROKE + '" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M 13 -4 L 7 -1 L 13 2" fill="none" stroke="' + STROKE + '" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M -5 5 Q -2.5 2.5 0 5 Q 2.5 7.5 5 5" fill="none" stroke="' + STROKE + '" stroke-width="2.4" stroke-linecap="round"/>' +
      '</g>'
    );
  }

  function fluffyCloudPath(fill, shade, strokeWidth) {
    var sw = strokeWidth || 3.4;
    return (
      '<path d="M 38 98 C 23 98 14 88 14 75 C 14 63 23 54 34 53 C 37 36 52 25 69 25 C 86 25 99 35 103 50 C 116 51 126 61 126 74 C 126 88 115 98 100 98 Z" ' +
        'fill="' + fill + '" stroke="' + STROKE + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"/>' +
      '<path d="M 24 85 C 32 93 48 94 70 94 C 92 94 108 93 116 85 C 110 92 98 95 70 95 C 42 95 30 92 24 85 Z" fill="' + shade + '" opacity="0.75"/>' +
      '<path d="M 46 39 C 52 33 61 31 69 32" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.8"/>'
    );
  }

  function renderWeatherSVG(code, isDay, isMini) {
    var info = getWeatherInfo(code, isDay);
    var mini = Boolean(isMini);
    var sw = mini ? 4.4 : 3.4;
    var body = '';

    if (info.key === 'clear-day') {
      var rays = '';
      for (var i = 0; i < 10; i++) {
        var angle = i * 36;
        rays += '<rect x="65.5" y="10" width="9" height="19" rx="4.5" fill="#FFBE6B" stroke="' + STROKE + '" stroke-width="' + sw + '" transform="rotate(' + angle + ' 70 70)"/>';
      }
      body =
        '<circle cx="70" cy="70" r="54" fill="#FFF1BD" opacity="0.5"/>' +
        '<g class="kw-spin-slow">' + rays + '</g>' +
        '<g class="kw-float">' +
          '<circle cx="70" cy="70" r="34" fill="#FFE07D" stroke="' + STROKE + '" stroke-width="' + sw + '"/>' +
          '<path d="M 48 56 C 52 46 61 42 70 42" fill="none" stroke="#FFF9DE" stroke-width="4.5" stroke-linecap="round"/>' +
          faceSmileArc(70, 72, mini ? 0.96 : 1.04) +
        '</g>';
    } else if (info.key === 'clear-night') {
      body =
        '<circle cx="70" cy="70" r="50" fill="#DDD8FF" opacity="0.32"/>' +
        '<g class="kw-twinkle">' +
          '<path d="M 103 26 L 106 33 L 113 36 L 106 39 L 103 46 L 100 39 L 93 36 L 100 33 Z" fill="#FFE68F" stroke="' + STROKE + '" stroke-width="2" stroke-linejoin="round"/>' +
          '<circle cx="114" cy="78" r="3.6" fill="#FFE68F"/>' +
        '</g>' +
        '<g class="kw-float">' +
          '<path d="M 86 28 C 56 26 33 48 33 76 C 33 103 55 121 82 118 C 97 116 110 106 115 94 C 95 99 77 87 74 68 C 71 51 77 37 86 28 Z" ' +
            'fill="#FFE999" stroke="' + STROKE + '" stroke-width="' + sw + '" stroke-linejoin="round" stroke-linecap="round"/>' +
          '<g transform="translate(61,84)">' +
            '<ellipse cx="-9" cy="6" rx="5" ry="3" fill="#FFA6B8" opacity="0.7"/>' +
            '<ellipse cx="14" cy="6" rx="5" ry="3" fill="#FFA6B8" opacity="0.7"/>' +
            '<path d="M -9 0 Q -5.5 3.5 -2 0" fill="none" stroke="' + STROKE + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path d="M 6 0 Q 9.5 3.5 13 0" fill="none" stroke="' + STROKE + '" stroke-width="2.6" stroke-linecap="round"/>' +
            '<path d="M 0 5 Q 2.5 8 5 5" fill="none" stroke="' + STROKE + '" stroke-width="2.4" stroke-linecap="round"/>' +
          '</g>' +
        '</g>';
    } else if (info.key === 'partly-day') {
      var pRays = '';
      for (var j = 0; j < 8; j++) {
        var ang = j * 45 + 22.5;
        pRays += '<rect x="86" y="12" width="7.2" height="14" rx="3.6" fill="#FFBE6B" stroke="' + STROKE + '" stroke-width="' + (sw - 0.3) + '" transform="rotate(' + ang + ' 89.6 52)"/>';
      }
      body =
        '<g class="kw-spin-slow-sun">' + pRays + '</g>' +
        '<circle cx="90" cy="52" r="24" fill="#FFE07D" stroke="' + STROKE + '" stroke-width="' + sw + '"/>' +
        '<g class="kw-float" transform="translate(-4, 14) scale(0.92)">' +
          fluffyCloudPath('#FFFDF9', '#DFEEFB', sw) +
          faceHappy(70, 74, 0.96) +
        '</g>';
    } else if (info.key === 'partly-night') {
      body =
        '<path d="M 96 18 C 76 18 62 33 63 52 C 64 70 79 81 96 78 C 106 76 114 70 117 62 C 104 65 93 57 91 45 C 89 34 91 25 96 18 Z" ' +
          'fill="#FFE999" stroke="' + STROKE + '" stroke-width="' + sw + '" stroke-linejoin="round"/>' +
        '<g class="kw-float" transform="translate(-5, 18) scale(0.91)">' +
          fluffyCloudPath('#F4F6FF', '#D5DCF7', sw) +
          faceSleepy(70, 74, 0.96) +
        '</g>';
    } else if (info.key === 'cloudy') {
      body =
        '<g class="kw-float-alt" transform="translate(22, -4) scale(0.68)">' +
          fluffyCloudPath('#E7F2FC', '#CDE2F5', sw + 0.6) +
        '</g>' +
        '<g class="kw-float" transform="translate(-5, 16) scale(0.94)">' +
          fluffyCloudPath('#FFFDF9', '#DCEBF8', sw) +
          faceHappy(70, 74, 0.96) +
        '</g>';
    } else if (info.key === 'fog') {
      body =
        '<g class="kw-float" transform="translate(0, -4) scale(0.92)">' +
          fluffyCloudPath('#F7FAFC', '#DDE8F2', sw) +
          faceSleepy(70, 72, 0.96) +
        '</g>' +
        '<g class="kw-drift">' +
          '<path d="M 24 102 Q 46 95 70 102 Q 94 109 116 102" fill="none" stroke="#B4CDE0" stroke-width="6.5" stroke-linecap="round"/>' +
          '<path d="M 32 117 Q 54 111 76 117 Q 96 123 112 117" fill="none" stroke="#CCE0EE" stroke-width="5.8" stroke-linecap="round"/>' +
        '</g>';
    } else if (info.key === 'drizzle' || info.key === 'rain' || info.key === 'heavy-rain') {
      var cloudFill = info.key === 'heavy-rain' ? '#DCE9F6' : '#EDF6FD';
      var cloudShade = info.key === 'heavy-rain' ? '#C1D8EE' : '#D2E7F7';
      var drops = '';
      var dropCoords = info.key === 'drizzle'
        ? [[44, 102], [70, 108], [96, 102]]
        : (info.key === 'rain'
          ? [[38, 100], [60, 110], [82, 100], [102, 110]]
          : [[32, 98], [51, 110], [70, 99], [89, 111], [108, 99]]);
      for (var d = 0; d < dropCoords.length; d++) {
        var dx = dropCoords[d][0];
        var dy = dropCoords[d][1];
        var cls = d % 2 === 0 ? 'kw-drop-a' : 'kw-drop-b';
        drops +=
          '<path class="' + cls + '" d="M ' + dx + ' ' + dy + ' C ' + (dx - 6) + ' ' + (dy + 10) + ' ' + (dx - 6) + ' ' + (dy + 17) + ' ' + dx + ' ' + (dy + 17) + ' C ' + (dx + 6) + ' ' + (dy + 17) + ' ' + (dx + 6) + ' ' + (dy + 10) + ' ' + dx + ' ' + dy + ' Z" ' +
          'fill="#7CC8F8" stroke="' + STROKE + '" stroke-width="' + (mini ? 3 : 2.3) + '" stroke-linejoin="round"/>';
      }
      body =
        '<g class="kw-float" transform="translate(0, -10) scale(0.92)">' +
          fluffyCloudPath(cloudFill, cloudShade, sw) +
          (info.key === 'drizzle' ? faceHappy(70, 73, 0.94) : faceBraveRain(70, 73, 0.94)) +
        '</g>' +
        drops;
    } else if (info.key === 'snow') {
      var flakes =
        '<g class="kw-drop-a" stroke="' + STROKE + '" stroke-width="1.5">' +
          '<circle cx="42" cy="108" r="5.5" fill="#FFFFFF"/>' +
          '<circle cx="96" cy="105" r="5" fill="#E8F6FF"/>' +
        '</g>' +
        '<g class="kw-drop-b" stroke="' + STROKE + '" stroke-width="1.5">' +
          '<circle cx="70" cy="116" r="6" fill="#FFFFFF"/>' +
          '<circle cx="56" cy="124" r="3.5" fill="#DFF2FF"/>' +
          '<circle cx="84" cy="123" r="3.8" fill="#FFFFFF"/>' +
        '</g>';
      body =
        '<g class="kw-float" transform="translate(0, -10) scale(0.92)">' +
          fluffyCloudPath('#F9FCFF', '#DCEEFF', sw) +
          faceSmileArc(70, 70, 0.94) +
          '<path d="M 48 92 Q 70 100 92 92" fill="none" stroke="#FF9DB0" stroke-width="7.5" stroke-linecap="round"/>' +
        '</g>' +
        flakes;
    } else if (info.key === 'thunder') {
      body =
        '<g class="kw-float" transform="translate(0, -10) scale(0.92)">' +
          fluffyCloudPath('#DDD8EE', '#C4BCE2', sw) +
          faceThunder(70, 72, 0.95) +
        '</g>' +
        '<path class="kw-bolt" d="M 74 84 L 58 108 L 70 108 L 63 130 L 86 101 L 73 101 Z" ' +
          'fill="#FFE066" stroke="' + STROKE + '" stroke-width="' + (mini ? 3.4 : 2.8) + '" stroke-linejoin="round" stroke-linecap="round"/>' +
        '<path class="kw-drop-a" d="M 39 100 C 34 108 34 114 39 114 C 44 114 44 108 39 100 Z" fill="#7CC8F8" stroke="' + STROKE + '" stroke-width="2.2"/>' +
        '<path class="kw-drop-b" d="M 101 100 C 96 108 96 114 101 114 C 106 114 106 108 101 100 Z" fill="#7CC8F8" stroke="' + STROKE + '" stroke-width="2.2"/>';
    }

    return '<svg class="kw-svg' + (mini ? ' kw-svg-mini' : ' kw-svg-hero') + '" viewBox="0 0 140 140" role="img" aria-label="' + info.label + '">' + body + '</svg>';
  }

  function renderNightMoonSVG() {
    return (
      '<svg class="night-moon-svg" viewBox="0 0 80 80" aria-hidden="true">' +
        '<path d="M 48 16 C 30 16 18 30 18 46 C 18 62 32 72 48 69 C 56 67 63 62 66 55 C 54 58 43 51 41 39 C 39 29 42 21 48 16 Z" ' +
          'fill="currentColor" opacity="0.65"/>' +
        '<circle cx="60" cy="24" r="2.4" fill="currentColor" opacity="0.5"/>' +
        '<circle cx="66" cy="36" r="1.6" fill="currentColor" opacity="0.38"/>' +
      '</svg>'
    );
  }

  global.KawaiiWeather = {
    WEATHER_MAN_MODES: WEATHER_MAN_MODES,
    getWeatherInfo: getWeatherInfo,
    getWeatherManState: getWeatherManState,
    renderWeatherManSVG: renderWeatherManSVG,
    renderWeatherSVG: renderWeatherSVG,
    renderNightMoonSVG: renderNightMoonSVG
  };
})(window);
