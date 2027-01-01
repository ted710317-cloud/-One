/**
 * 康軒國語三上・六關冒險選關地圖 ＋ 第 1 關《淡水小鎮》（6～8 分鐘 / 15～20 題 / 元素靈石與合體版）
 */
(() => {
  const Art = window.TamsuiArt;
  const W = Art.W;
  const H = Art.H;
  const STORAGE_KEY = 'chinese_3a_pvz_progress_v1';

  const PLANT_DEFS = [
    { id: 'sunflower', name: '太陽花英雄', cost: 50, cd: 4, role: '產陽光', hp: 135 },
    { id: 'pea', name: '豌豆砲手', cost: 100, cd: 3, role: '單線連射', hp: 135 },
    { id: 'egg', name: '鐵甲堅果', cost: 50, cd: 9, role: '高防盾牌', hp: 520 },
    { id: 'ice', name: '寒冰射手', cost: 150, cd: 5.5, role: '冰凍減速', hp: 145 },
    { id: 'orange', name: '雙星爆爆', cost: 150, cd: 14, role: '範圍爆破', hp: 999 }
  ];

  const ENEMY_TYPES = {
    mist: { name: '霧氣小殭屍', hp: 190, speed: 34, dps: 18 },
    hat: { name: '燈塔先鋒', hp: 370, speed: 30, dps: 22 },
    pot: { name: '渡船鐵桶', hp: 620, speed: 26, dps: 26 },
    brute: { name: '巨力水手', hp: 1020, speed: 22, dps: 30 },
    captain: { name: '渡船船長', hp: 6500, reviveHp: 5500, speed: 19, dps: 95 }
  };

  const STAGE_PROFILES = {
    tutorial: {
      stageId: 'tutorial',
      stageNum: 0,
      lessonCode: '第 0 關',
      title: '戰前新手訓練營',
      subtitle: '炮塔・靈石・升級實戰教學',
      fortName: '紅毛城訓練場',
      theme: 'tamsui',
      introBadge: '🎓 第 0 關・第一次玩必學新手訓練',
      introTitle: '🎯 跟著 8 步驟一步一步學：架炮塔、拿靈石、累積 5 顆變身超級賽亞人！',
      introDesc: '只要 <b>1～2 分鐘</b>！帶你親自練習「<b>5 種砲塔作用</b>」、「<b>4 選 1 答題拿靈石</b>」、「<b>3 顆巨化</b>」與「<b>不限屬性累積 5 顆靈石覺醒⚡超級賽亞人</b>」，學完就能挑戰第 7 課！',
      introStartBtn: '🎓 開始新手教學！',
      notesBtn: '📖 看砲塔與靈石圖鑑',
      notesTitle: '📖 第 0 關《新手訓練營》砲塔與靈石圖鑑',
      rescueIcon: '⛴️',
      rescueName: '淡水渡輪',
      bossIcon: '🏴‍☠️',
      bossName: '訓練木人偶',
      enemyNames: {
        mist: '訓練小殭屍',
        hat: '訓練先鋒兵',
        pot: '訓練鐵桶怪',
        brute: '訓練巨力兵',
        captain: '訓練總隊長'
      },
      loseTip: '別擔心，訓練營可以隨時重來練習，熟悉操作再去挑戰第 7 課喔！'
    },
    lesson7: {
      stageId: 'lesson7',
      stageNum: 1,
      lessonCode: '第 7 課',
      title: '淡水小鎮',
      subtitle: '紅毛城保衛戰',
      fortName: '紅毛城',
      theme: 'tamsui',
      introBadge: '🏫 第 1 關・康軒國語三上第七課',
      introTitle: '🌅 《淡水小鎮》8×5 大地圖保衛戰',
      introDesc: '擴大為 <b>5 排 × 8 欄（40 格）</b>！共有 <b>120 隻循序漸進怪物潮</b>＋<b>右側上／中／下隨機路線登陸</b>的復活 Boss，同一砲塔累積 <b>3 顆靈石巨化</b>、累積滿 <b>5 顆靈石（可重複！）</b>即可覺醒 <b>⚡超級賽亞人</b>！',
      introStartBtn: '🚀 開始第一關！',
      notesBtn: '📖 先看第 7 課筆記',
      notesTitle: '📖 第七課《淡水小鎮》重點與合體秘笈',
      rescueIcon: '⛴️',
      rescueName: '淡水渡輪',
      bossIcon: '🏴‍☠️',
      bossName: '渡船船長',
      enemyNames: {
        mist: '霧氣小殭屍',
        hat: '燈塔先鋒',
        pot: '渡船鐵桶',
        brute: '巨力水手',
        captain: '渡船船長'
      },
      loseTip: '記得把「🪨土靈石」給堅果反傷，或用「💧水＋⚡雷」感電清場喔！'
    },
    lesson8: {
      stageId: 'lesson8',
      stageNum: 2,
      lessonCode: '第 8 課',
      title: '安平古堡參觀記',
      subtitle: '熱蘭遮城保衛戰',
      fortName: '安平古堡',
      theme: 'anping',
      introBadge: '🏫 第 2 關・康軒國語三上第八課',
      introTitle: '🏯 《安平古堡參觀記》8×5 大地圖保衛戰',
      introDesc: '守衛臺南 <b>安平古堡</b>！迎戰 <b>120 隻</b> 荷蘭水手、火槍兵、重盾炮手、東印度衛兵與 <b>右側上／中／下隨機路線登陸・4 格狂暴復活「荷蘭艦隊船長」</b>！邊答閱讀理解與句型題、邊讓砲塔巨化並覺醒超級賽亞人退敵！',
      introStartBtn: '🚀 開始第二關！',
      notesBtn: '📖 先看第 8 課筆記',
      notesTitle: '📖 第八課《安平古堡參觀記》重點與合體秘笈',
      rescueIcon: '💣',
      rescueName: '鄭成功古火炮',
      bossIcon: '⚓',
      bossName: '荷蘭艦隊船長',
      enemyNames: {
        mist: '荷蘭小水手',
        hat: '荷蘭火槍兵',
        pot: '荷蘭重盾炮手',
        brute: '荷蘭東印度重甲衛兵',
        captain: '荷蘭艦隊船長'
      },
      loseTip: '荷蘭軍團護甲很厚，記得多放「🪨土靈石」反傷或用「💧水＋⚡雷」感電清場，最後還有古火炮保底救援喔！'
    },
    lesson9: {
      stageId: 'lesson9',
      stageNum: 3,
      lessonCode: '第 9 課',
      title: '馬太鞍的巴拉告',
      subtitle: '濕地魚屋生態戰',
      fortName: '馬太鞍巴拉告魚屋',
      theme: 'mataian',
      introBadge: '🏫 第 3 關・康軒國語三上第九課',
      introTitle: '🐟 《馬太鞍的巴拉告》8×5 濕地保衛戰',
      introDesc: '守護花蓮 <b>馬太鞍溼地巴拉告魚屋</b>！擊退 <b>120 隻</b> 白鷺鷥、水蛇王、鐵甲螯蟹、泥澤大野豬與 <b>右側上／中／下隨機路線登陸・4 格狂暴復活「巨型蒼鷺王」</b>，每排還有「🛶 阿美族竹筏」保底救援！',
      introStartBtn: '🚀 開始第三關！',
      notesBtn: '📖 先看第 9 課筆記',
      notesTitle: '📖 第九課《馬太鞍的巴拉告》重點與合體秘笈',
      rescueIcon: '🛶',
      rescueName: '阿美族竹筏',
      bossIcon: '🦅',
      bossName: '巨型蒼鷺王',
      enemyNames: {
        mist: '貪吃白鷺鷥',
        hat: '濕地水蛇王',
        pot: '鐵甲大螯蟹',
        brute: '泥澤大野豬',
        captain: '巨型蒼鷺王'
      },
      loseTip: '濕地螯蟹與蒼鷺王很耐打！記得用「💧水＋⚡雷」感電麻痺，並給射手疊滿 3 系靈石變大清場喔！'
    },
    lesson10: {
      stageId: 'lesson10',
      stageNum: 4,
      lessonCode: '第 10 課',
      title: '狐狸的故事',
      subtitle: '寓言森林智謀戰',
      fortName: '寓言葡萄森林',
      theme: 'foxforest',
      introBadge: '🏫 第 4 關・康軒國語三上第十課',
      introTitle: '🦊 《狐狸的故事》8×5 森林保衛戰',
      introDesc: '守衛《伊索寓言》葡萄園！迎戰 <b>120 隻</b> 頑皮小狐狸、狡猾大烏鴉、葡萄木桶狐狸、巨牙大灰狼與 <b>右側上／中／下隨機路線登陸・4 格狂暴復活「千計九尾狐大王」</b>，萬一失守還有「🍇 滾動葡萄車」衝鋒救援！',
      introStartBtn: '🚀 開始第四關！',
      notesBtn: '📖 先看第 10 課筆記',
      notesTitle: '📖 第十課《狐狸的故事》重點與合體秘笈',
      rescueIcon: '🍇',
      rescueName: '滾動葡萄車',
      bossIcon: '🦊',
      bossName: '千計九尾狐大王',
      enemyNames: {
        mist: '頑皮小狐狸',
        hat: '狡猾大烏鴉',
        pot: '葡萄桶狐狸兄',
        brute: '巨牙大灰狼',
        captain: '千計九尾狐大王'
      },
      loseTip: '狐狸軍團速度很快！記得種「❄️ 寒冰射手」＋「🌪️ 風靈石」吹退減速，還有「🪨 土靈石」對付大灰狼與九尾狐喔！'
    },
    lesson11: {
      stageId: 'lesson11',
      stageNum: 5,
      lessonCode: '第 11 課',
      title: '巨人的花園',
      subtitle: '四季雷鳴攻防戰',
      fortName: '巨人的花園',
      theme: 'giantforest',
      introBadge: '🏫 第 5 關・康軒國語三上第十一課',
      introTitle: '🌳 《巨人的花園》8×5 四季庭園保衛戰',
      introDesc: '守護<b>巨人的春天花園</b>！擊退 <b>120 隻</b> 冰霜雪球怪、寒風冰錐精靈、高牆石磚守衛、冰封枯樹巨人與 <b>右側上／中／下隨機路線登陸・4 格狂暴復活「嚴冬冰雹魔王」</b>，各排還有「🌸 春風花球車」救援退敵！',
      introStartBtn: '🚀 開始第五關！',
      notesBtn: '📖 先看第 11 課筆記',
      notesTitle: '📖 第十一課《巨人的花園》重點與合體秘笈',
      rescueIcon: '🌸',
      rescueName: '春風花球車',
      bossIcon: '❄️',
      bossName: '嚴冬冰雹魔王',
      enemyNames: {
        mist: '冰霜雪球怪',
        hat: '寒風冰錐精靈',
        pot: '高牆石磚守衛',
        brute: '冰封枯樹巨人',
        captain: '嚴冬冰雹魔王'
      },
      loseTip: '石磚守衛與冰雹魔王護甲超厚！用「🪨 土靈石」丟破甲巨石並配「💧水＋⚡雷」感電麻痺吧！'
    },
    lesson12: {
      stageId: 'lesson12',
      stageNum: 6,
      lessonCode: '第 12 課',
      title: '模仿貓',
      subtitle: '巧計模仿大對決',
      fortName: '晨曦動物農場',
      theme: 'catfarm',
      introBadge: '🏫 第 6 關・康軒國語三上第十二課',
      introTitle: '🐱 《模仿貓》8×5 動物才藝農場戰',
      introDesc: '守衛熱鬧的<b>晨曦動物農場</b>！迎戰 <b>120 隻</b> 學步小鴨、紅冠大公雞、池塘大白鵝、巨牙啃果松鼠王與 <b>右側上／中／下隨機路線登陸・4 格狂暴復活「百變幻影模仿貓大王」</b>，失守時還有「🧶 彩虹毛線球車」衝鋒救援！',
      introStartBtn: '🚀 開始第六關！',
      notesBtn: '📖 先看第 12 課筆記',
      notesTitle: '📖 第十二課《模仿貓》重點與合體秘笈',
      rescueIcon: '🧶',
      rescueName: '彩虹毛線球車',
      bossIcon: '🎭',
      bossName: '百變模仿貓大王',
      enemyNames: {
        mist: '學步小鴨模仿者',
        hat: '紅冠大公雞',
        pot: '池塘大白鵝隊長',
        brute: '巨牙啃果松鼠王',
        captain: '百變模仿貓大王'
      },
      loseTip: '大公雞跑得很快，記得前排種「❄️ 寒冰射手」或配「🌪️ 風靈石」吹退，並湊齊 3 系靈石巨化清場喔！'
    },
    final_review: {
      stageId: 'final_review',
      stageNum: 7,
      lessonCode: '總複習',
      title: '國語三上無限試煉',
      subtitle: '10 波終極試煉・雙輪三魔王決戰',
      fortName: '奇幻大立體書',
      theme: 'tamsui',
      introBadge: '📖 最終隱藏試煉・康軒國語三上第 7～12 課全冊總複習',
      introTitle: '👑 《國語三上十波終極試煉》六課大匯流決戰',
      introDesc: '第 7～12 課全破解鎖！共 <b>10 波終極試煉</b>：保留高難度怪物血量與速度成長，每波輪播<b>前 6 課風景與混合救援車</b>，第 4～9 波出現<b>雙魔王壓境</b>；最終<b>第 10 波分為兩輪，每輪同時登場 3 位不同魔王</b>（合計六課魔王全數出戰），守完兩輪即正式全破！',
      introStartBtn: '👑 開啟 10 波終極試煉！',
      notesBtn: '📖 檢視第 7～12 課總筆記',
      notesTitle: '📖 康軒三上國語（第 7～12 課）全冊總複習精華',
      rescueIcon: '✨',
      rescueName: '六課聯合救援車',
      bossIcon: '👑',
      bossName: '六課大魔王聯軍',
      enemyNames: { mist: '混編小怪', hat: '混編先鋒', pot: '混編重甲', brute: '混編巨獸', captain: '聯軍魔王' },
      loseTip: '第 4～9 波血量與速度大幅提升，第 10 波更有兩輪三魔王同時壓境！記得多湊幾排超級賽亞人與 3 顆巨化砲塔＋「💧水＋⚡雷」感電控場，一路守到第 10 波第 2 輪！'
    }
  };

  const GRAND_MAX_WAVE = 10;
  const GRAND_REQUIRED_STAGES = ['lesson7', 'lesson8', 'lesson9', 'lesson10', 'lesson11', 'lesson12'];
  const GRAND_RESCUE_UNITS = ['bg_junk', 'cannon', 'palakaw_raft', 'grape_cart', 'spring_cart', 'yarn_cart'];

  function getFirstLessonStage() {
    return window.CAMPAIGN_STAGES.find((s) => s.id === 'lesson7') || window.CAMPAIGN_STAGES[0];
  }
  let currentStage = getFirstLessonStage();
  function isTutorialStage() {
    return currentStage && currentStage.id === 'tutorial';
  }
  function isGrandReviewStage() {
    return !!(currentStage && currentStage.isGrandReview);
  }
  function isGrandReviewUnlocked(prog) {
    if (window.QuizBackend && window.QuizBackend.isTestMode()) return true;
    const p = prog || loadProgress();
    return GRAND_REQUIRED_STAGES.every((id) => (p[id]?.stars || 0) >= 1);
  }
  function getGrandUnlockSummary(prog) {
    const p = prog || loadProgress();
    let clearedCount = 0;
    const lines = GRAND_REQUIRED_STAGES.map((id) => {
      const st = window.CAMPAIGN_STAGES.find((s) => s.id === id);
      const stars = p[id]?.stars || 0;
      if (stars >= 1) clearedCount += 1;
      const mark = stars >= 1 ? `✅ ${'⭐'.repeat(stars)}` : '⬜ 尚未獲星';
      return `${mark}　${st?.lessonCode || id}《${st?.title || ''}》`;
    });
    return { clearedCount, total: GRAND_REQUIRED_STAGES.length, lines };
  }
  function getStageProfile() {
    return STAGE_PROFILES[currentStage?.id] || STAGE_PROFILES.lesson7;
  }
  function getActiveLessonData() {
    if (currentStage && currentStage.id === 'tutorial' && window.TUTORIAL_DATA) return window.TUTORIAL_DATA;
    if (currentStage && currentStage.isGrandReview) {
      const datasets = [
        { id: 'lesson7', code: '第 7 課', title: '淡水小鎮', data: window.LESSON7_DATA },
        { id: 'lesson8', code: '第 8 課', title: '安平古堡參觀記', data: window.LESSON8_DATA },
        { id: 'lesson9', code: '第 9 課', title: '馬太鞍的巴拉告', data: window.LESSON9_DATA },
        { id: 'lesson10', code: '第 10 課', title: '狐狸的故事', data: window.LESSON10_DATA },
        { id: 'lesson11', code: '第 11 課', title: '巨人的花園', data: window.LESSON11_DATA },
        { id: 'lesson12', code: '第 12 課', title: '模仿貓', data: window.LESSON12_DATA }
      ];
      const questions = [];
      const notes = [];
      datasets.forEach((ds) => {
        if (!ds.data) return;
        (ds.data.questions || []).forEach((q) => {
          questions.push({ ...q, _stageId: ds.id, _lessonCode: ds.code, _lessonTitle: ds.title });
        });
        (ds.data.notes || []).forEach((n) => {
          notes.push({ title: `【${ds.code}《${ds.title}》】${n.title}`, items: n.items });
        });
      });
      return { notes, questions };
    }
    if (currentStage && currentStage.id === 'lesson12' && window.LESSON12_DATA) return window.LESSON12_DATA;
    if (currentStage && currentStage.id === 'lesson11' && window.LESSON11_DATA) return window.LESSON11_DATA;
    if (currentStage && currentStage.id === 'lesson10' && window.LESSON10_DATA) return window.LESSON10_DATA;
    if (currentStage && currentStage.id === 'lesson9' && window.LESSON9_DATA) return window.LESSON9_DATA;
    return (currentStage && currentStage.id === 'lesson8' && window.LESSON8_DATA)
      ? window.LESSON8_DATA
      : window.LESSON7_DATA;
  }

  // 每波速度倍率採循序漸進（8 欄長跑道：0.95x 暖身 -> 1.35x 漸強 -> 1.75x 決戰）
  const WAVE_SPEED_MULT = { 1: 0.95, 2: 1.35, 3: 1.75 };

  // 8×5 大戰場：3 波共 120 隻（前鬆後緊：第1波 12 隻每排單隻暖身 -> 第2波 36 隻漸進增加 -> 第3波 72 隻密集狂潮＋隨機 4 格復活 Boss）
  const WAVE_SCRIPT = [
    // ===== 第 1 波（8s ~ 72s，12 隻，速度 0.95x，每排一次先只來 1 隻小怪，完全不出鐵桶／巨漢！） =====
    { time: 8, row: 2, type: 'mist', wave: 1, banner: '🌱 第 1 波暖身開始！每排先來 1 隻小怪，安心種太陽花與豌豆吧！' },
    { time: 15, row: 1, type: 'mist', wave: 1 },
    { time: 22, row: 3, type: 'mist', wave: 1 },
    { time: 29, row: 0, type: 'mist', wave: 1 },
    { time: 36, row: 4, type: 'mist', wave: 1 },
    { time: 42, row: 2, type: 'mist', wave: 1 },
    { time: 48, row: 1, type: 'mist', wave: 1 },
    { time: 53, row: 3, type: 'mist', wave: 1 },
    { time: 58, row: 0, type: 'mist', wave: 1 },
    { time: 63, row: 4, type: 'mist', wave: 1 },
    { time: 68, row: 2, type: 'hat', wave: 1 },
    { time: 72, row: 1, type: 'hat', wave: 1 },

    // ===== 第 2 波（78s ~ 152s，36 隻，速度 1.35x，多線漸進升溫＋出現鐵桶與 4 隻巨漢） =====
    { time: 78, row: 1, type: 'mist', wave: 2, banner: '⚠️ 第 2 波！出怪漸進加速 1.35 倍，記得裝上靈石並升級三系巨化！' },
    { time: 80, row: 3, type: 'hat', wave: 2 },
    { time: 82, row: 0, type: 'mist', wave: 2 },
    { time: 85, row: 4, type: 'hat', wave: 2 },
    { time: 87, row: 2, type: 'pot', wave: 2 },
    { time: 89, row: 1, type: 'hat', wave: 2 },
    { time: 91, row: 3, type: 'pot', wave: 2 },
    { time: 94, row: 2, type: 'brute', wave: 2 },
    { time: 96, row: 0, type: 'hat', wave: 2 },
    { time: 98, row: 4, type: 'mist', wave: 2 },
    { time: 100, row: 1, type: 'pot', wave: 2 },
    { time: 102, row: 3, type: 'hat', wave: 2 },
    { time: 105, row: 0, type: 'pot', wave: 2 },
    { time: 107, row: 2, type: 'hat', wave: 2 },
    { time: 109, row: 4, type: 'pot', wave: 2 },
    { time: 111, row: 3, type: 'brute', wave: 2 },
    { time: 113, row: 1, type: 'hat', wave: 2 },
    { time: 115, row: 0, type: 'mist', wave: 2 },
    { time: 117, row: 2, type: 'pot', wave: 2 },
    { time: 119, row: 4, type: 'hat', wave: 2 },
    { time: 121, row: 1, type: 'brute', wave: 2 },
    { time: 123, row: 3, type: 'pot', wave: 2 },
    { time: 125, row: 0, type: 'hat', wave: 2 },
    { time: 127, row: 2, type: 'pot', wave: 2 },
    { time: 129, row: 4, type: 'hat', wave: 2 },
    { time: 131, row: 1, type: 'pot', wave: 2 },
    { time: 133, row: 3, type: 'hat', wave: 2 },
    { time: 135, row: 2, type: 'brute', wave: 2 },
    { time: 137, row: 0, type: 'pot', wave: 2 },
    { time: 139, row: 4, type: 'pot', wave: 2 },
    { time: 141, row: 1, type: 'hat', wave: 2 },
    { time: 143, row: 3, type: 'pot', wave: 2 },
    { time: 145, row: 2, type: 'hat', wave: 2 },
    { time: 147, row: 0, type: 'hat', wave: 2 },
    { time: 150, row: 4, type: 'pot', wave: 2 },
    { time: 152, row: 1, type: 'hat', wave: 2 },

    // ===== 第 3 波（158s ~ 256s，72 隻，速度 1.75x，後期超密集狂潮＋隨機空降 4 格復活 Boss） =====
    { time: 158, row: 0, type: 'pot', wave: 3, banner: '🔥 第 3 波密集總攻開始！用超級賽亞人元氣彈與龜派氣功掃蕩大軍吧！' },
    { time: 159, row: 2, type: 'hat', wave: 3 },
    { time: 160, row: 4, type: 'mist', wave: 3 },
    { time: 162, row: 1, type: 'pot', wave: 3 },
    { time: 163, row: 3, type: 'hat', wave: 3 },
    { time: 164, row: 2, type: 'brute', wave: 3 },
    { time: 166, row: 0, type: 'pot', wave: 3 },
    { time: 167, row: 4, type: 'hat', wave: 3 },
    { time: 168, row: 1, type: 'mist', wave: 3 },
    { time: 170, row: 3, type: 'pot', wave: 3 },
    { time: 171, row: 2, type: 'hat', wave: 3 },
    { time: 172, row: 0, type: 'brute', wave: 3 },
    { time: 173, row: 4, type: 'pot', wave: 3 },
    { time: 174, row: 1, type: 'hat', wave: 3 },
    { time: 176, row: 3, type: 'pot', wave: 3 },
    { time: 177, row: 2, type: 'mist', wave: 3 },
    { time: 178, row: 4, type: 'brute', wave: 3 },
    { time: 179, row: 0, type: 'pot', wave: 3 },
    { time: 181, row: 1, type: 'hat', wave: 3 },
    { time: 182, row: 3, type: 'pot', wave: 3 },
    { time: 183, row: 2, type: 'hat', wave: 3 },
    { time: 184, row: 1, type: 'brute', wave: 3 },
    { time: 186, row: 0, type: 'pot', wave: 3 },
    { time: 187, row: 4, type: 'mist', wave: 3 },
    { time: 188, row: 2, type: 'pot', wave: 3 },
    { time: 189, row: 3, type: 'hat', wave: 3 },
    { time: 190, row: 3, type: 'brute', wave: 3 },
    { time: 192, row: 1, type: 'pot', wave: 3 },
    { time: 193, row: 0, type: 'hat', wave: 3 },
    { time: 194, row: 4, type: 'pot', wave: 3 },
    { time: 195, row: 2, type: 'hat', wave: 3 },
    { time: 197, row: 0, type: 'brute', wave: 3 },
    { time: 198, row: 3, type: 'pot', wave: 3 },
    { time: 199, row: 1, type: 'mist', wave: 3 },
    { time: 200, row: 4, type: 'pot', wave: 3 },
    { time: 202, row: 2, type: 'hat', wave: 3 },
    { time: 203, row: 0, type: 'pot', wave: 3 },
    { time: 204, row: 1, type: 'hat', wave: 3 },
    { time: 205, row: 3, type: 'pot', wave: 3 },
    { time: 212, row: 2, type: 'captain', wave: 3, banner: '🏴‍☠️ Boss 隨機空降突襲！' },
    { time: 213, row: 1, type: 'hat', wave: 3 },
    { time: 214, row: 0, type: 'pot', wave: 3 },
    { time: 215, row: 2, type: 'mist', wave: 3 },
    { time: 216, row: 4, type: 'brute', wave: 3 },
    { time: 217, row: 3, type: 'hat', wave: 3 },
    { time: 218, row: 1, type: 'pot', wave: 3 },
    { time: 219, row: 0, type: 'pot', wave: 3 },
    { time: 220, row: 2, type: 'hat', wave: 3 },
    { time: 221, row: 3, type: 'brute', wave: 3 },
    { time: 222, row: 4, type: 'pot', wave: 3 },
    { time: 223, row: 1, type: 'hat', wave: 3 },
    { time: 224, row: 2, type: 'mist', wave: 3 },
    { time: 225, row: 0, type: 'pot', wave: 3 },
    { time: 226, row: 1, type: 'brute', wave: 3 },
    { time: 227, row: 3, type: 'hat', wave: 3 },
    { time: 228, row: 4, type: 'pot', wave: 3 },
    { time: 229, row: 2, type: 'pot', wave: 3 },
    { time: 230, row: 0, type: 'hat', wave: 3 },
    { time: 232, row: 3, type: 'brute', wave: 3 },
    { time: 233, row: 1, type: 'pot', wave: 3 },
    { time: 234, row: 4, type: 'hat', wave: 3 },
    { time: 236, row: 2, type: 'pot', wave: 3 },
    { time: 237, row: 0, type: 'mist', wave: 3 },
    { time: 239, row: 4, type: 'brute', wave: 3 },
    { time: 241, row: 1, type: 'pot', wave: 3 },
    { time: 243, row: 3, type: 'hat', wave: 3 },
    { time: 245, row: 2, type: 'pot', wave: 3 },
    { time: 247, row: 0, type: 'brute', wave: 3 },
    { time: 249, row: 4, type: 'hat', wave: 3 },
    { time: 251, row: 1, type: 'pot', wave: 3 },
    { time: 253, row: 3, type: 'hat', wave: 3 },
    { time: 256, row: 2, type: 'pot', wave: 3 }
  ];

  // 3 個自然節點 × 2 題 = 保底 6 題（加上主動補陽光與急救題，合計 15~20 題）
  const CHECKPOINTS = [
    { id: 'cp1', time: 75, title: '🛡️ 第 2 波補給測驗', count: 2 },
    { id: 'cp2', time: 155, title: '✨ 第 3 波元素共鳴與賽亞覺醒測驗', count: 2 },
    { id: 'cp3', time: 207, title: '🔥 Boss 決戰總動員測驗', count: 2 }
  ];

  // Views & DOM
  const worldMapView = document.getElementById('worldMapView');
  const battleView = document.getElementById('battleView');
  const mapScrollViewport = document.getElementById('mapScrollViewport');
  const mapBoard = document.getElementById('mapBoard');
  const mapPanRange = document.getElementById('mapPanRange');
  const mapStatsPill = document.getElementById('mapStatsPill');
  const preloadStatusText = document.getElementById('preloadStatusText');

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const stageFrame = document.getElementById('stageFrame');
  const stageScrollViewport = document.getElementById('stageScrollViewport');
  const battlePanRange = document.getElementById('battlePanRange');
  const alertPanLeftEl = document.getElementById('alertPanLeft');
  const alertPanRightEl = document.getElementById('alertPanRight');
  const btnMapViewMode = document.getElementById('btnMapViewMode');
  const btnBattleViewMode = document.getElementById('btnBattleViewMode');
  const sunCountEl = document.getElementById('sunCount');
  const seedCardsEl = document.getElementById('seedCards');
  const stoneSlotsEl = document.getElementById('stoneSlots');
  const btnQuizSun = document.getElementById('btnQuizSun');
  const btnShovel = document.getElementById('btnShovel');
  const btnPause = document.getElementById('btnPause');
  const btnSpeed = document.getElementById('btnSpeed');
  const btnSound = document.getElementById('btnSound');
  const btnMapSound = document.getElementById('btnMapSound');
  const btnNotes = document.getElementById('btnNotes');
  const btnStartGame = document.getElementById('btnStartGame');
  const hudHintEl = document.getElementById('hudHint');
  const heroTierPillEl = document.getElementById('heroTierPill');
  const reviewCounterPillEl = document.getElementById('reviewCounterPill');
  const waveLabelEl = document.getElementById('waveLabel');
  const waveBarFillEl = document.getElementById('waveBarFill');
  const waveBannerEl = document.getElementById('waveBanner');
  const bossBarWrap = document.getElementById('bossBarWrap');
  const bossBarName = document.getElementById('bossBarName');
  const bossBarFill = document.getElementById('bossBarFill');

  const introModal = document.getElementById('introModal');
  const quizModal = document.getElementById('quizModal');
  const notesModal = document.getElementById('notesModal');
  const comingModal = document.getElementById('comingModal');
  const resultModal = document.getElementById('resultModal');

  let state = null;
  let lastFrame = 0;
  let quizPool = [];
  let quizIndex = 0;

  function getProgressStorageKey() {
    if (window.QuizBackend && !window.QuizBackend.isTestMode()) {
      const st = window.QuizBackend.getCurrentStudent();
      if (st && st.className && st.seat) {
        return `${STORAGE_KEY}::${st.className}::${st.seat}`;
      }
    }
    return STORAGE_KEY;
  }

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(getProgressStorageKey()) || '{}');
    } catch {
      return {};
    }
  }

  function saveProgressMap(data) {
    try {
      localStorage.setItem(getProgressStorageKey(), JSON.stringify(data || {}));
    } catch {
      // ignore storage errors
    }
  }

  function saveStageProgress(stageId, stars, bestAcc) {
    const data = loadProgress();
    const prev = data[stageId] || { stars: 0, bestAcc: 0 };
    data[stageId] = {
      stars: Math.max(prev.stars, stars),
      bestAcc: Math.max(prev.bestAcc, bestAcc),
      cleared: true
    };
    saveProgressMap(data);
  }

  function applyCloudProgress(cloudProg) {
    if (!cloudProg || typeof cloudProg !== 'object') return false;
    const localProg = loadProgress();
    let changed = false;
    Object.entries(cloudProg).forEach(([stageId, cEntry]) => {
      if (!cEntry || typeof cEntry !== 'object') return;
      const prev = localProg[stageId] || { stars: 0, bestAcc: 0 };
      const mergedStars = Math.max(prev.stars || 0, Number(cEntry.stars) || 0);
      const mergedAcc = Math.max(prev.bestAcc || 0, Number(cEntry.bestAcc) || 0);
      const mergedCleared = !!(prev.cleared || cEntry.cleared);
      const mergedDefeated = Math.max(prev.bestDefeated || 0, Number(cEntry.bestDefeated) || 0);
      const mergedWave = Math.max(
        prev.bestWave || 0,
        (stageId === 'final_review' && mergedCleared) ? GRAND_MAX_WAVE : 0,
        Number(cEntry.bestWave) || 0
      );
      const nextEntry = { stars: mergedStars, bestAcc: mergedAcc };
      if (stageId === 'final_review' || mergedCleared) {
        if (mergedWave > 0) nextEntry.bestWave = mergedWave;
        if (mergedDefeated > 0) nextEntry.bestDefeated = mergedDefeated;
        if (mergedCleared) nextEntry.cleared = true;
      }
      if (
        mergedStars !== (prev.stars || 0) ||
        mergedAcc !== (prev.bestAcc || 0) ||
        mergedCleared !== !!prev.cleared ||
        mergedDefeated !== (prev.bestDefeated || 0) ||
        mergedWave !== (prev.bestWave || 0)
      ) {
        changed = true;
      }
      localProg[stageId] = nextEntry;
    });
    if (changed) saveProgressMap(localProg);
    return changed;
  }

  // ===== 2.5D World Map & Teacher Zhen Walking Hero =====
  const HERO_START = { x: 11, y: 74 };
  const heroZhenEl = document.getElementById('mapHeroZhen');
  const heroZhenImgEl = document.getElementById('heroZhenImg');
  const heroZhenTagEl = document.getElementById('heroZhenTag');
  ['./assets/zhen_hd_front.png', './assets/zhen_hd_side_right.png', './assets/zhen_hd_back.png'].forEach((src) => {
    const pre = new Image();
    pre.src = src;
  });
  let heroState = { x: HERO_START.x, y: HERO_START.y, curIdx: -1, walkTimer: null };

  function placeHeroZhen(xPct, yPct, dir = 1, label = '🚩 朕老師出發！', walking = false) {
    if (!heroZhenEl) return;
    const dx = Math.abs(xPct - heroState.x);
    const dy = yPct - heroState.y;
    let targetSprite = './assets/zhen_hd_front.png';
    let appliedDir = 1;
    if (walking) {
      if (dy < -10 && dx < 8) {
        targetSprite = './assets/zhen_hd_back.png';
      } else {
        targetSprite = './assets/zhen_hd_side_right.png';
        appliedDir = dir;
      }
    }
    if (heroZhenImgEl && heroZhenImgEl.getAttribute('src') !== targetSprite) {
      heroZhenImgEl.setAttribute('src', targetSprite);
    }
    heroZhenEl.style.setProperty('--hero-dir', String(appliedDir));
    heroZhenEl.style.left = `${xPct}%`;
    heroZhenEl.style.top = `${yPct}%`;
    heroZhenEl.classList.toggle('is-walking', walking);
    if (heroZhenTagEl && label) heroZhenTagEl.textContent = label;
    heroState.x = xPct;
    heroState.y = yPct;
    if (isPortraitZoomActive() && mapScrollViewport) {
      const maxScroll = Math.max(0, mapScrollViewport.scrollWidth - mapScrollViewport.clientWidth);
      if (maxScroll > 0) {
        const targetX = (xPct / 100) * mapScrollViewport.scrollWidth - mapScrollViewport.clientWidth * 0.42;
        mapScrollViewport.scrollTo({ left: Math.max(0, Math.min(maxScroll, targetX)), behavior: 'smooth' });
      }
    }
  }

  function walkZhenToStage(targetIdx, st) {
    if (heroState.walkTimer) {
      clearTimeout(heroState.walkTimer);
      heroState.walkTimer = null;
    }

    const stages = window.CAMPAIGN_STAGES;
    const waypoints = [];
    let c = heroState.curIdx;
    while (c !== targetIdx) {
      c += targetIdx > c ? 1 : -1;
      const node = stages[c];
      waypoints.push({
        idx: c,
        x: Math.max(5, node.xPct - 4),
        y: Math.min(82, node.yPct + 5)
      });
    }
    if (waypoints.length === 0) {
      openStageAction(st);
      return;
    }

    const stepNext = () => {
      const wp = waypoints.shift();
      if (!wp) {
        placeHeroZhen(heroState.x, heroState.y, 1, `✨ 抵達 ${st.landmarkName}`, false);
        heroState.walkTimer = setTimeout(() => openStageAction(st), 170);
        return;
      }
      const dir = wp.x >= heroState.x ? 1 : -1;
      heroState.curIdx = wp.idx;
      placeHeroZhen(wp.x, wp.y, dir, `🚶 前往${st.landmarkName}…`, true);
      heroState.walkTimer = setTimeout(stepNext, 340);
    };
    stepNext();
  }

  function openStageAction(st) {
    const prog = loadProgress();
    const unlocked = st.isGrandReview ? isGrandReviewUnlocked(prog) : st.unlocked;
    if (unlocked) {
      enterStage(st);
      return;
    }
    const previewWrap = document.getElementById('comingPreviewWrap');
    if (previewWrap) {
      previewWrap.innerHTML = st.landmarkImg
        ? `<img src="${st.landmarkImg}" alt="${st.landmarkName}">`
        : '';
    }
    if (st.isGrandReview) {
      const sum = getGrandUnlockSummary(prog);
      document.getElementById('comingBadge').textContent = `📖 總複習解鎖進度（${sum.clearedCount} / ${sum.total} 課達標）`;
      document.getElementById('comingTitle').textContent = `${st.icon} 《${st.title}》`;
      document.getElementById('comingDesc').innerHTML =
        `<b>🔒 解鎖條件：</b>需先通關「<b>第 7～12 課</b>」（每關至少獲得 <b>1 顆⭐</b>）才會開啟奇幻大立體書！<br>` +
        `<div style="margin:10px 0;padding:10px 12px;border-radius:12px;background:#fffbeb;border:1.5px solid #fcd34d;line-height:1.7;font-size:13.5px;">${sum.lines.join('<br>')}</div>` +
        `💡 老師或想搶先測試，也可點擊地圖上方「<b>🧪 測試模式</b>」立即體驗無限試煉！`;
    } else {
      document.getElementById('comingBadge').textContent = `第 ${st.stageNum} 關・${st.lessonCode}（籌備中）`;
      document.getElementById('comingTitle').textContent = `${st.icon} 《${st.title}》— ${st.subtitle}`;
      document.getElementById('comingDesc').innerHTML =
        `地標圖示：<b>${st.landmarkName}</b><br>` +
        `本關主打機制：<b>${st.unlockElement}</b><br><br>` +
        `目前老師已開放第 0 關新手訓練營，以及 <b>第 1～6 關（第 7～12 課）</b>，歡迎立即前往挑戰！`;
    }
    comingModal.classList.add('open');
  }

  function renderWorldMap() {
    mapBoard.querySelectorAll('.stage-node').forEach((n) => n.remove());
    const prog = loadProgress();
    let totalStars = 0;

    window.CAMPAIGN_STAGES.forEach((st, idx) => {
      const stProg = prog[st.id] || { stars: 0 };
      if (!st.isGrandReview && !st.isTutorial) totalStars += stProg.stars;
      const unlocked = st.isGrandReview ? isGrandReviewUnlocked(prog) : st.unlocked;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `stage-node ${unlocked ? '' : 'locked'} ${st.isGrandReview ? 'grand-book' : ''} ${st.isTutorial ? 'tutorial-node' : ''}`;
      btn.style.left = `${st.xPct}%`;
      btn.style.top = `${st.yPct}%`;

      let starStr;
      if (st.isGrandReview) {
        const sum = getGrandUnlockSummary(prog);
        if (unlocked) {
          const bestW = stProg.cleared ? '👑已全破' : (stProg.bestWave ? `最高第${stProg.bestWave}波` : '點擊開戰');
          starStr = stProg.stars > 0 ? `${'⭐'.repeat(stProg.stars)}・${bestW}` : bestW;
        } else {
          starStr = `需7～12課≥1⭐(${sum.clearedCount}/6)`;
        }
      } else {
        starStr = unlocked
          ? (st.isTutorial
            ? (stProg.stars > 0 ? '✅ 已完訓' : '新手必玩')
            : (stProg.stars > 0 ? '⭐'.repeat(stProg.stars) : '點擊開戰'))
          : '🔒 籌備中';
      }
      const stagePillText = st.isGrandReview ? '📖 總複習・無限關' : (st.isTutorial ? '🎓 新手教學' : `第 ${st.stageNum} 關`);

      btn.innerHTML = `
        <div class="node-visual">
          <span class="node-stage-pill">${stagePillText}</span>
          ${unlocked ? '' : '<span class="node-lock-pin" title="尚未開啟">🔒</span>'}
          <div class="node-pedestal"></div>
          <img class="node-landmark" src="${st.landmarkImg}" alt="${st.landmarkName}">
        </div>
        <div class="node-card">
          <div class="node-card-title">${st.lessonCode}《${st.title}》</div>
          <div class="node-card-sub">${starStr}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        window.gameAudio.playSelect();
        walkZhenToStage(idx, st);
      });
      mapBoard.appendChild(btn);
    });

    placeHeroZhen(HERO_START.x, HERO_START.y, 1, '🚩 朕老師出發！', false);
    heroState.curIdx = -1;
    mapStatsPill.textContent = `⭐ 已收集星星：${totalStars} / 18`;
  }

  function applyStageChrome() {
    const prof = getStageProfile();
    const tagEl = document.getElementById('battleLessonTag');
    const titleEl = document.getElementById('battleTitleText');
    const introBadge = document.getElementById('introBadgePill');
    const introTitle = document.getElementById('introTitle');
    const introDesc = document.getElementById('introDesc');
    const introRescueTitle = document.getElementById('introRescueTitle');
    const introRescueDesc = document.getElementById('introRescueDesc');
    const introNotesBtn = document.getElementById('btnIntroNotes');

    if (tagEl) tagEl.textContent = `第 ${prof.stageNum} 關・${prof.lessonCode}`;
    if (titleEl) titleEl.textContent = `${prof.title}：${prof.subtitle}`;
    if (introBadge) introBadge.textContent = prof.introBadge;
    if (introTitle) introTitle.textContent = prof.introTitle;
    if (introDesc) introDesc.innerHTML = prof.introDesc;
    if (introRescueTitle) introRescueTitle.textContent = `3. 🌟 15 題狂熱＋${prof.rescueName}防線`;
    if (introRescueDesc) {
      introRescueDesc.textContent = `答對 15 題啟動全體狂熱覺醒！每排有 1 座${prof.rescueName}保底，萬一被突破還有 1 次「急救復活」機會！`;
    }
    if (introNotesBtn) introNotesBtn.textContent = prof.notesBtn;
    if (btnQuizSun) btnQuizSun.title = `回答${prof.lessonCode}《${prof.title}》題目，獲得陽光與元素靈石`;
    if (Art.isReady()) btnStartGame.textContent = prof.introStartBtn;
    renderNotes();
  }

  function enterStage(st) {
    currentStage = st || getFirstLessonStage();
    worldMapView.classList.add('view-hidden');
    battleView.classList.remove('view-hidden');
    applyStageChrome();
    initState();
    resizeCanvas();
    panBattleToRatio(0, false);
    introModal.classList.add('open');
  }

  function returnToWorldMap() {
    if (heroState.walkTimer) {
      clearTimeout(heroState.walkTimer);
      heroState.walkTimer = null;
    }
    if (state) {
      state.running = false;
      state.pausedByModal = true;
    }
    hideWaveBanner();
    clearTutorialSpotlights();
    document.getElementById('tutorialCoach')?.classList.remove('open');
    introModal.classList.remove('open');
    quizModal.classList.remove('open');
    notesModal.classList.remove('open');
    comingModal.classList.remove('open');
    resultModal.classList.remove('open');
    battleView.classList.add('view-hidden');
    worldMapView.classList.remove('view-hidden');
    renderWorldMap();
  }

  document.getElementById('btnBackToMap').addEventListener('click', returnToWorldMap);
  document.getElementById('btnResultMap').addEventListener('click', returnToWorldMap);
  document.getElementById('btnCloseComing').addEventListener('click', () => comingModal.classList.remove('open'));
  document.getElementById('btnComingOk').addEventListener('click', () => {
    comingModal.classList.remove('open');
    enterStage(getFirstLessonStage());
  });

  // ===== Battle State Init =====
  function initState() {
    const isTut = isTutorialStage();
    const isGrand = isGrandReviewStage();
    const ferries = [0, 1, 2, 3, 4].map((r) => {
      const fy = Art.rowFootY(r);
      const sp = Art.rowSpanAtY(fy);
      const unitKey = isGrand
        ? GRAND_RESCUE_UNITS[(r + Math.floor(Math.random() * GRAND_RESCUE_UNITS.length)) % GRAND_RESCUE_UNITS.length]
        : null;
      return { row: r, x: sp.left - 34, footY: fy, active: false, used: false, unitKey };
    });

    state = {
      sessionId: `S_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      running: false,
      pausedByUser: false,
      pausedByModal: true,
      speed: 1,
      time: 0,
      battleTime: 0,
      sun: isTut ? 400 : (isGrand ? 300 : 250),
      selectedCard: null,
      selectedStoneIdx: null,
      shovelMode: false,
      hoverCell: null,
      cooldowns: { sunflower: 0, pea: 0, egg: 0, ice: 0, orange: 0 },
      stones: [],
      plants: [],
      enemies: [],
      bullets: [],
      arcs: [],
      spiritBombs: [],
      spiritExplosions: [],
      kameBeams: [],
      screenShake: 0,
      sunOrbs: [],
      particles: [],
      floats: [],
      ferries,
      spawnIndex: 0,
      triggeredCheckpoints: {},
      skySunTimer: 12,
      currentWave: 1,
      defeatedCount: 0,
      quizAsked: 0,
      quizCorrect: 0,
      streak: 0,
      heroTier: 1,
      feverActive: false,
      rescueUsed: false,
      quizQueue: [],
      rescueMode: false,
      rescuePassCount: 0,
      wrongLog: [],
      tutorialStep: isTut ? 1 : 0,
      tutorialTargetPlantId: null,
      tutorialCherryUsed: false,
      tutorialWaveSpawned: false,
      endlessWaveSpawned: 0,
      endlessWaveTarget: 12,
      endlessWaveBossSpawned: 0,
      endlessWaveBossTarget: 1,
      endlessSpawnTimer: 6.5,
      endlessBossTimer: 0,
      endlessUsedBossTopRows: [],
      endlessWaveThemesDone: [],
      finalWaveRound: 1,
      finalBossPlan: [],
      pendingGrandWaveAnnounce: isGrand ? 1 : 0,
      pendingGrandWaveRound: 1,
      ended: false
    };
    hideWaveBanner();
    shuffleQuizPool();
    renderSeedCards();
    renderStoneSlots();
    renderTutorialCoach();
    updateUI();
  }

  function shuffleQuizPool() {
    const src = getActiveLessonData();
    quizPool = [...(src?.questions || [])];
    for (let i = quizPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [quizPool[i], quizPool[j]] = [quizPool[j], quizPool[i]];
    }
    quizIndex = 0;
  }

  function nextQuestion() {
    if (quizIndex >= quizPool.length) shuffleQuizPool();
    return quizPool[quizIndex++];
  }

  // ===== Portrait Zoom Mode Controller (1A: Anti-Misclick Scrubber + Map Scroll) =====
  let portraitPref = 'auto'; // 'auto' | 'on' | 'off'
  function isPortraitZoomActive() {
    if (portraitPref === 'on') return true;
    if (portraitPref === 'off') return false;
    return window.innerWidth <= 760 && window.innerHeight > window.innerWidth;
  }

  function applyPortraitZoomLayout() {
    const active = isPortraitZoomActive();
    document.body.classList.toggle('portrait-zoom-mode', active);
    const label = active ? '🖥️ 全景模式' : '📱 直式放大';
    if (btnMapViewMode) {
      btnMapViewMode.textContent = label;
      btnMapViewMode.classList.toggle('active', active);
    }
    if (btnBattleViewMode) {
      btnBattleViewMode.textContent = label;
      btnBattleViewMode.classList.toggle('active', active);
    }
    resizeCanvas();
    syncPanSliders();
  }

  function togglePortraitZoomMode() {
    window.gameAudio.playSelect();
    const cur = isPortraitZoomActive();
    portraitPref = cur ? 'off' : 'on';
    applyPortraitZoomLayout();
    if (!cur && isPortraitZoomActive()) {
      panMapToRatio(0);
      panBattleToRatio(0);
    }
  }
  btnMapViewMode?.addEventListener('click', togglePortraitZoomMode);
  btnBattleViewMode?.addEventListener('click', togglePortraitZoomMode);

  function panMapToRatio(ratio) {
    if (!mapScrollViewport) return;
    const maxScroll = Math.max(0, mapScrollViewport.scrollWidth - mapScrollViewport.clientWidth);
    mapScrollViewport.scrollTo({ left: Math.round(maxScroll * ratio), behavior: 'smooth' });
  }

  function panBattleToRatio(ratio, smooth = true) {
    if (!stageScrollViewport) return;
    const maxScroll = Math.max(0, stageScrollViewport.scrollWidth - stageScrollViewport.clientWidth);
    const left = Math.round(maxScroll * ratio);
    if (smooth) stageScrollViewport.scrollTo({ left, behavior: 'smooth' });
    else stageScrollViewport.scrollLeft = left;
  }

  function syncPanSliders() {
    if (mapScrollViewport && mapPanRange) {
      const mMax = Math.max(1, mapScrollViewport.scrollWidth - mapScrollViewport.clientWidth);
      mapPanRange.value = String(Math.round((mapScrollViewport.scrollLeft / mMax) * 1000));
    }
    if (stageScrollViewport && battlePanRange) {
      const bMax = Math.max(1, stageScrollViewport.scrollWidth - stageScrollViewport.clientWidth);
      battlePanRange.value = String(Math.round((stageScrollViewport.scrollLeft / bMax) * 1000));
    }
  }

  mapPanRange?.addEventListener('input', () => {
    if (!mapScrollViewport) return;
    const maxScroll = Math.max(0, mapScrollViewport.scrollWidth - mapScrollViewport.clientWidth);
    mapScrollViewport.scrollLeft = (Number(mapPanRange.value) / 1000) * maxScroll;
  });
  mapScrollViewport?.addEventListener('scroll', syncPanSliders);
  document.getElementById('btnMapPanLeft')?.addEventListener('click', () => { window.gameAudio.playSelect(); panMapToRatio(0); });
  document.getElementById('btnMapPanMid')?.addEventListener('click', () => { window.gameAudio.playSelect(); panMapToRatio(0.45); });
  document.getElementById('btnMapPanRight')?.addEventListener('click', () => { window.gameAudio.playSelect(); panMapToRatio(1); });

  battlePanRange?.addEventListener('input', () => {
    if (!stageScrollViewport) return;
    const maxScroll = Math.max(0, stageScrollViewport.scrollWidth - stageScrollViewport.clientWidth);
    stageScrollViewport.scrollLeft = (Number(battlePanRange.value) / 1000) * maxScroll;
  });
  stageScrollViewport?.addEventListener('scroll', syncPanSliders);
  document.getElementById('btnBattlePanLeft')?.addEventListener('click', () => { window.gameAudio.playSelect(); panBattleToRatio(0); });
  document.getElementById('btnBattlePanMid')?.addEventListener('click', () => { window.gameAudio.playSelect(); panBattleToRatio(0.48); });
  document.getElementById('btnBattlePanRight')?.addEventListener('click', () => { window.gameAudio.playSelect(); panBattleToRatio(1); });

  // 手機直式模式：支援滑鼠直接拖曳地圖橫移（觸控裝置則由原生 touch-action: pan-x 流暢慣性橫移）
  function attachMouseDragPan(viewport) {
    if (!viewport) return;
    let drag = null;
    viewport.addEventListener('pointerdown', (e) => {
      if (!isPortraitZoomActive() || e.pointerType !== 'mouse' || e.button !== 0) return;
      drag = { id: e.pointerId, startX: e.clientX, startScroll: viewport.scrollLeft, moved: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.startX;
      if (!drag.moved && Math.abs(dx) >= 6) {
        drag.moved = true;
        viewport.classList.add('is-dragging');
      }
      if (drag.moved) {
        viewport.scrollLeft = drag.startScroll - dx;
      }
    });
    const endDrag = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        viewport.dataset.suppressClickUntil = String(Date.now() + 260);
      }
      viewport.classList.remove('is-dragging');
      drag = null;
    };
    window.addEventListener('pointerup', endDrag);
    window.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('click', (e) => {
      const until = Number(viewport.dataset.suppressClickUntil || 0);
      if (Date.now() < until) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
    viewport.addEventListener('dragstart', (e) => {
      if (isPortraitZoomActive()) e.preventDefault();
    });
  }
  attachMouseDragPan(mapScrollViewport);
  attachMouseDragPan(stageScrollViewport);

  // ===== Canvas HiDPI Resize =====
  function resizeCanvas() {
    const vp = stageScrollViewport || stageFrame;
    const rect = vp.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const targetRatio = W / H;
    let cw;
    let ch;
    if (isPortraitZoomActive()) {
      // 手機直式放大模式：高度優先撐滿視窗，寬度等比放大（搭配底部大捲軸與三段定位鈕）
      ch = rect.height;
      cw = Math.max(rect.width * 1.85, ch * targetRatio);
      ch = cw / targetRatio;
      if (ch > rect.height) {
        ch = rect.height;
        cw = ch * targetRatio;
      }
    } else {
      cw = rect.width;
      ch = rect.width / targetRatio;
      if (ch > rect.height) {
        ch = rect.height;
        cw = ch * targetRatio;
      }
    }
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.style.width = `${Math.floor(cw)}px`;
    canvas.style.height = `${Math.floor(ch)}px`;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    syncPanSliders();
  }
  window.addEventListener('resize', applyPortraitZoomLayout);

  // ===== Seed Cards & Stone Slots =====
  function renderSeedCards() {
    seedCardsEl.innerHTML = '';
    PLANT_DEFS.forEach((def) => {
      const card = document.createElement('button');
      card.className = 'seed-card';
      card.type = 'button';
      card.dataset.id = def.id;
      card.innerHTML = `
        <div class="seed-card-top">
          <canvas class="seed-thumb" width="84" height="84" data-thumb="${def.id}"></canvas>
          <div class="seed-meta">
            <span class="seed-name">${def.name}</span>
            <span class="seed-role">${def.role}</span>
          </div>
        </div>
        <div class="seed-card-bottom">
          <span>☀️${def.cost}</span>
          <span>${state.heroTier >= 3 ? '👑傳說' : state.heroTier >= 2 ? '🔥覺醒' : '⭐守衛'}</span>
        </div>
        <div class="cooldown-mask" id="cd-${def.id}"></div>
      `;
      card.addEventListener('click', () => selectCard(def.id));
      seedCardsEl.appendChild(card);
    });
    refreshSeedPortraits();
  }

  function refreshSeedPortraits() {
    seedCardsEl.querySelectorAll('canvas[data-thumb]').forEach((cv) => {
      Art.drawSeedPortrait(cv, cv.dataset.thumb);
    });
  }

  function renderStoneSlots() {
    stoneSlotsEl.innerHTML = '';
    for (let i = 0; i < 6; i++) {
      const elemId = state.stones[i];
      const slot = document.createElement('button');
      slot.type = 'button';
      if (elemId) {
        const ed = window.ELEMENT_DEFS[elemId];
        slot.className = `stone-slot filled ${state.selectedStoneIdx === i ? 'selected' : ''}`;
        slot.style.background = ed.bg;
        slot.title = `${ed.name}：${ed.detail}`;
        slot.innerHTML = `<span class="stone-slot-icon">${ed.icon}</span><span class="stone-slot-name">${ed.name.replace('靈石', '')}</span>`;
        slot.addEventListener('click', () => selectStone(i));
      } else {
        slot.className = 'stone-slot';
        slot.innerHTML = '<span style="font-size:12px;opacity:0.45;">空</span>';
      }
      stoneSlotsEl.appendChild(slot);
      if (elemId && isTutorialStage() && (state.tutorialStep === 5 || state.tutorialStep === 6 || state.tutorialStep === 7) && state.selectedStoneIdx === null) {
        slot.classList.add('tut-spotlight');
      } else if (elemId && isTutorialStage() && state.tutorialStep !== 5 && state.tutorialStep !== 6 && state.tutorialStep !== 7) {
        slot.classList.add('tut-locked');
      }
    }
  }

  function selectStone(idx) {
    if (!state.running || state.ended || !state.stones[idx]) return;
    window.gameAudio.playSelect();
    state.selectedCard = null;
    state.shovelMode = false;
    state.selectedStoneIdx = state.selectedStoneIdx === idx ? null : idx;
    if (state.selectedStoneIdx !== null) {
      const ed = window.ELEMENT_DEFS[state.stones[idx]];
      hudHintEl.textContent = `💎 已選「${ed.name}」！點植物裝上（不限元素可重複）：累積 3 顆巨化 ➔ 累積滿 5 顆變身超級賽亞人！`;
    } else {
      hudHintEl.textContent = '💡 點選靈石附魔植物；累積 3 顆巨化 ➔ 不限元素累積滿 5 顆即覺醒超級賽亞人！';
    }
    renderStoneSlots();
    updateUI();
  }

  function selectCard(id) {
    if (!state.running || state.ended) return;
    const def = PLANT_DEFS.find((p) => p.id === id);
    if (!def) return;
    if (state.cooldowns[id] > 0 || state.sun < def.cost) {
      window.gameAudio.playWrong();
      hudHintEl.textContent = state.sun < def.cost
        ? `☀️ 陽光不夠種「${def.name}」囉！點「答題拿靈石」即可賺 +100☀️＋靈石！`
        : `⏳ 「${def.name}」還在冷卻中，稍等一下下喔！`;
      return;
    }
    window.gameAudio.playSelect();
    state.shovelMode = false;
    state.selectedStoneIdx = null;
    state.selectedCard = state.selectedCard === id ? null : id;
    hudHintEl.textContent = state.selectedCard
      ? `🌱 請點草地空格種下「${def.name}」（或點對應植物同格合體）！`
      : '💡 點選靈石附魔植物；「太陽花＋豌豆」或「堅果＋雙星」可同格合體！';
    renderStoneSlots();
    updateUI();
  }

  btnShovel.addEventListener('click', () => {
    if (!state.running || state.ended) return;
    window.gameAudio.playSelect();
    state.selectedCard = null;
    state.selectedStoneIdx = null;
    state.shovelMode = !state.shovelMode;
    hudHintEl.textContent = state.shovelMode
      ? '🪴 鏟除模式：點擊草地上不需要的植物即可移除'
      : '💡 點選靈石附魔植物；「太陽花＋豌豆」或「堅果＋雙星」可同格合體！';
    renderStoneSlots();
    updateUI();
  });

  function updateUI() {
    sunCountEl.textContent = state.sun;
    btnShovel.classList.toggle('selected', state.shovelMode);

    PLANT_DEFS.forEach((def) => {
      const card = seedCardsEl.querySelector(`[data-id="${def.id}"]`);
      if (!card) return;
      const cdLeft = state.cooldowns[def.id] || 0;
      const mask = document.getElementById(`cd-${def.id}`);
      if (mask) mask.style.height = `${Math.min(100, (cdLeft / def.cd) * 100)}%`;
      const isDisabled = state.sun < def.cost || cdLeft > 0;
      card.classList.toggle('disabled', isDisabled);
      card.classList.toggle('selected', state.selectedCard === def.id);
    });

    if (isTutorialStage()) {
      const step = state.tutorialStep || 1;
      let targetCardId = null;
      if (step === 1) targetCardId = 'pea';
      else if (step === 2) targetCardId = 'sunflower';
      else if (step === 3) targetCardId = 'egg';
      else if (step === 8) {
        const hasIce = state.plants.some((p) => p.type === 'ice');
        if (!hasIce) targetCardId = 'ice';
        else if (!state.tutorialCherryUsed) targetCardId = 'orange';
      }

      seedCardsEl.querySelectorAll('.seed-card').forEach((c) => {
        const cid = c.dataset.id;
        c.classList.remove('tut-spotlight', 'tut-locked');
        if (targetCardId) {
          if (cid === targetCardId) {
            if (state.selectedCard !== targetCardId) c.classList.add('tut-spotlight');
          } else {
            c.classList.add('tut-locked');
          }
        } else {
          c.classList.add('tut-locked');
        }
      });

      if (btnQuizSun) {
        btnQuizSun.classList.toggle('tut-spotlight', step === 4);
        btnQuizSun.classList.toggle('tut-locked', step !== 4);
      }
      if (btnShovel) {
        btnShovel.classList.add('tut-locked');
      }

      const stepPct = Math.round((step / 8) * 100);
      waveBarFillEl.style.width = `${Math.min(100, stepPct)}%`;
      waveLabelEl.textContent = `教學 ${step} / 8 步`;
      reviewCounterPillEl.textContent = `🎓 練習題數：${state.quizAsked} 題`;
    } else if (isGrandReviewStage()) {
      seedCardsEl.querySelectorAll('.seed-card').forEach((c) => c.classList.remove('tut-spotlight', 'tut-locked'));
      btnQuizSun?.classList.remove('tut-spotlight', 'tut-locked');
      btnShovel?.classList.remove('tut-locked');
      const target = Math.max(1, state.endlessWaveTarget || 0);
      const pct = state.currentWave === GRAND_MAX_WAVE && state.finalWaveRound === 2
        ? Math.min(100, Math.round(((3 - state.enemies.filter((e) => e.isBoss).length) / 3) * 100))
        : Math.min(100, Math.round(((state.endlessWaveSpawned || 0) / target) * 100));
      const cycleProf = STAGE_PROFILES[GRAND_REQUIRED_STAGES[(state.currentWave - 1) % GRAND_REQUIRED_STAGES.length]];
      waveBarFillEl.style.width = `${pct}%`;
      if (state.currentWave >= GRAND_MAX_WAVE) {
        const roundTag = state.finalWaveRound === 2 ? '最終第 2 輪' : '第 1 輪';
        waveLabelEl.textContent = `👑 第 10/${GRAND_MAX_WAVE} 波（${roundTag}・${cycleProf?.fortName || ''}）・擊退 ${state.defeatedCount} 隻`;
      } else {
        waveLabelEl.textContent = `🚩 第 ${state.currentWave}/${GRAND_MAX_WAVE} 波（${cycleProf?.fortName || ''}）・擊退 ${state.defeatedCount} 隻`;
      }
      reviewCounterPillEl.textContent = `📖 總複習刷題：${state.quizAsked} 題`;
    } else {
      seedCardsEl.querySelectorAll('.seed-card').forEach((c) => c.classList.remove('tut-spotlight', 'tut-locked'));
      btnQuizSun?.classList.remove('tut-spotlight', 'tut-locked');
      btnShovel?.classList.remove('tut-locked');
      const total = WAVE_SCRIPT.length;
      const progress = ((state.spawnIndex + state.defeatedCount) / (total * 2)) * 100;
      waveBarFillEl.style.width = `${Math.min(100, Math.round(progress))}%`;
      waveLabelEl.textContent = `第 ${state.currentWave} / 3 波・擊退 ${state.defeatedCount}/${total} 隻`;
      reviewCounterPillEl.textContent = `📚 複習進度：${state.quizAsked} / 18 題`;
    }

    if (heroTierPillEl) {
      heroTierPillEl.classList.toggle('lv3', state.heroTier >= 3 || state.feverActive);
      if (state.feverActive) {
        heroTierPillEl.textContent = '🌟 15題狂熱覺醒！全體超強進化！';
      } else if (state.heroTier === 1) {
        heroTierPillEl.textContent = `⭐ Lv.1 守衛・再對 ${Math.max(1, 2 - state.quizCorrect)} 題覺醒`;
      } else if (state.heroTier === 2) {
        heroTierPillEl.textContent = `🔥 Lv.2 英雄覺醒・再對 ${Math.max(1, 4 - state.quizCorrect)} 題雙發`;
      } else {
        heroTierPillEl.textContent = `👑 Lv.3 傳說雙發・答對 ${state.quizCorrect}/15 題開狂熱`;
      }
    }

    const bosses = state.enemies.filter((e) => e.type === 'captain');
    const prof = getStageProfile();
    if (bosses.length > 0) {
      bossBarWrap.classList.add('show');
      const totalHp = bosses.reduce((s, b) => s + Math.max(0, b.hp), 0);
      const totalMaxHp = bosses.reduce((s, b) => s + Math.max(1, b.maxHp), 0);
      if (bosses.length >= 3) {
        const rTxt = state.finalWaveRound === 2 ? '第 2 輪' : '第 1 輪';
        bossBarName.textContent = `👑🔥🔥 第 ${state.currentWave} 波・${rTxt}三魔王合擊（剩 ${bosses.length} 隻）：${bosses.map((b) => (b.bossIcon || prof.bossIcon) + b.name).join(' ＋ ')}`;
      } else if (bosses.length === 2) {
        bossBarName.textContent = `👑🔥 雙魔王同時壓境：${bosses.map((b) => b.name).join(' ＋ ')}`;
      } else {
        const b0 = bosses[0];
        const bIcon = b0.bossIcon || prof.bossIcon;
        bossBarName.textContent = b0.revivedOnce
          ? `💀 ${b0.name}（已復活・第 2 階段）`
          : `${bIcon} ${b0.name} Boss（第 1 階段）`;
      }
      bossBarFill.style.width = `${Math.max(0, (totalHp / totalMaxHp) * 100)}%`;
    } else {
      bossBarWrap.classList.remove('show');
    }

    if (isPortraitZoomActive() && state.enemies) {
      const dangerLeft = state.enemies.some((e) => e.x < 430);
      const dangerRight = state.enemies.some((e) => e.x > 740);
      alertPanLeftEl?.classList.toggle('show', dangerLeft);
      alertPanRightEl?.classList.toggle('show', dangerRight);
    } else {
      alertPanLeftEl?.classList.remove('show');
      alertPanRightEl?.classList.remove('show');
    }
  }

  // ===== Fusion Helper =====
  function getFusionResult(existingType, incomingType) {
    if ((existingType === 'sunflower' && incomingType === 'pea') || (existingType === 'pea' && incomingType === 'sunflower')) {
      return { id: 'sun_pea', name: '陽光機槍花', hp: 230 };
    }
    if ((existingType === 'egg' && incomingType === 'orange') || (existingType === 'orange' && incomingType === 'egg')) {
      return { id: 'wall_bomb', name: '爆裂重甲堅果', hp: 720 };
    }
    return null;
  }

  // ===== Pointer Events on Perspective Canvas =====
  function toCanvasCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * W,
      y: ((clientY - rect.top) / rect.height) * H
    };
  }

  let canvasTap = null;

  canvas.addEventListener('pointerdown', (e) => {
    if (e.button && e.button !== 0) return;
    canvasTap = {
      id: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startScrollLeft: stageScrollViewport ? stageScrollViewport.scrollLeft : 0,
      moved: false,
      pointerType: e.pointerType
    };
  });

  canvas.addEventListener('pointermove', (e) => {
    if (canvasTap && e.pointerId === canvasTap.id) {
      if (Math.hypot(e.clientX - canvasTap.startX, e.clientY - canvasTap.startY) > 10) {
        canvasTap.moved = true;
      }
    }
    if (!state || (canvasTap && canvasTap.pointerType === 'touch')) return;
    const { x, y } = toCanvasCoords(e.clientX, e.clientY);
    state.hoverCell = Art.findCell(x, y);
  });

  canvas.addEventListener('pointerleave', () => {
    if (state) state.hoverCell = null;
  });

  canvas.addEventListener('pointercancel', (e) => {
    if (canvasTap && e.pointerId === canvasTap.id) canvasTap = null;
    if (state) state.hoverCell = null;
  });

  window.addEventListener('pointerup', (e) => {
    if (!canvasTap || e.pointerId !== canvasTap.id) return;
    const tap = canvasTap;
    canvasTap = null;
    if (e.target !== canvas) return;
    const scrollDelta = stageScrollViewport
      ? Math.abs(stageScrollViewport.scrollLeft - tap.startScrollLeft)
      : 0;
    const dist = Math.hypot(e.clientX - tap.startX, e.clientY - tap.startY);
    if (tap.moved || dist > 10 || scrollDelta > 8) {
      if (state) state.hoverCell = null;
      return;
    }
    handleCanvasTap(e.clientX, e.clientY);
  });

  function handleCanvasTap(clientX, clientY) {
    if (!state || !state.running || state.pausedByModal || state.pausedByUser || state.ended) return;
    const { x, y } = toCanvasCoords(clientX, clientY);

    // 1. 收集陽光球（若未持卡/靈石/鏟子則直接攔截；若正在種植/合體/附魔則順手撿起並繼續操作格子）
    for (let i = state.sunOrbs.length - 1; i >= 0; i--) {
      const orb = state.sunOrbs[i];
      if (Math.hypot(x - orb.x, y - orb.y) <= 42) {
        collectSun(i);
        if (!state.selectedCard && state.selectedStoneIdx === null && !state.shovelMode) return;
      }
    }

    const cell = Art.findCell(x, y);
    if (!cell) return;

    const existingIdx = state.plants.findIndex((p) => p.row === cell.r && p.col === cell.c);
    const existing = existingIdx !== -1 ? state.plants[existingIdx] : null;

    // 2. 元素靈石附魔（不限元素、可重複累積：第 3 顆巨化 1.38x，累積第 5 顆覺醒⚡超級賽亞人！）
    if (state.selectedStoneIdx !== null) {
      if (!existing || existing.type === 'orange') {
        window.gameAudio.playWrong();
        hudHintEl.textContent = '💎 請點擊草地上已經種好的植物（如太陽花、射手或堅果）進行附魔！';
        return;
      }
      if (!existing.elements) existing.elements = [];
      const elem = state.stones[state.selectedStoneIdx];

      if (existing.saiyan || existing.elements.length >= 5) {
        window.gameAudio.playWrong();
        addFloatText(existing.x, existing.footY - 88, '⚡ 已達超級賽亞人巔峰!', '#fde047');
        hudHintEl.textContent = '⚡ 這位夥伴已集滿 5 顆靈石成為【超級賽亞人】，請把靈石裝給其他隊友！';
        return;
      }

      state.stones.splice(state.selectedStoneIdx, 1);
      state.selectedStoneIdx = null;
      existing.elements.push(elem);
      existing.element = existing.elements[0] || null;
      const cnt = existing.elements.length;
      const repeatCount = existing.elements.filter((id) => id === elem).length;
      const masteryNote = repeatCount >= 2 ? `（同系 ${repeatCount} 疊・專精威力 +${(repeatCount - 1) * 15}%！）` : '';

      if (elem === 'earth' && existing.type === 'egg') {
        existing.maxHp += 180;
        existing.hp = Math.min(existing.maxHp, existing.hp + 200);
      }

      if (cnt === 1) {
        existing.elemLv = 1;
        window.gameAudio.playElement(elem);
        addParticles(existing.x, existing.footY - 36, window.ELEMENT_DEFS[elem].color, 18);
        addFloatText(existing.x, existing.footY - 72, `${window.ELEMENT_DEFS[elem].icon} 附魔發光! (1/5)`, window.ELEMENT_DEFS[elem].color);
        hudHintEl.textContent = `✨ 成功裝上「${window.ELEMENT_DEFS[elem].name}」（1/5）！不限種類可重複：滿 3 顆巨化、滿 5 顆變身超級賽亞人！`;
      } else if (cnt === 2) {
        existing.elemLv = 2;
        window.gameAudio.playElement(elem);
        addParticles(existing.x, existing.footY - 38, window.ELEMENT_DEFS[elem].color, 20);
        addFloatText(existing.x, existing.footY - 78, `✨ 雙重附魔! (2/5)${repeatCount >= 2 ? ' +15%' : ''}`, '#38bdf8');
        hudHintEl.textContent = `🌟 已累積 2/5 顆靈石${masteryNote}！再裝任意 1 顆靈石立即巨化變大！`;
      } else if (cnt === 3) {
        existing.elemLv = 3;
        const hpMult = existing.type === 'egg' ? 2.2 : 1.8;
        existing.maxHp = Math.round(existing.maxHp * hpMult);
        existing.hp = existing.maxHp;
        existing.animScaleX = 1.38;
        existing.animScaleY = 0.72;
        window.gameAudio.playElement(elem);
        window.gameAudio.playFusion();
        window.gameAudio.playVictory();
        addParticles(existing.x, existing.footY - 46, '#fde047', 34);
        addFloatText(existing.x, existing.footY - 94, `👑 巨化升級 1.38 倍! (3/5)`, '#fde047');
        hudHintEl.textContent = `👑 【3 顆靈石巨化升級】變大 1.38 倍＋三彈齊發${masteryNote}！再累積任意 2 顆靈石就覺醒⚡超級賽亞人！`;
      } else if (cnt === 4) {
        existing.elemLv = 3;
        existing.maxHp = Math.round(existing.maxHp * 1.15);
        existing.hp = Math.min(existing.maxHp, existing.hp + Math.round(existing.maxHp * 0.25));
        window.gameAudio.playElement(elem);
        addParticles(existing.x, existing.footY - 48, '#fde047', 26);
        addFloatText(existing.x, existing.footY - 96, `⚡ 賽亞蓄氣 4/5! 差 1 顆!`, '#fde047');
        hudHintEl.textContent = `⚡ 賽亞蓄氣 4 / 5${masteryNote}！再裝上任意 1 顆靈石立刻變身⚡超級賽亞人！`;
      } else {
        existing.elemLv = 3;
        existing.saiyan = true;
        const sHpMult = existing.type === 'egg' ? 2.1 : 1.65;
        existing.maxHp = Math.round(existing.maxHp * sHpMult);
        existing.hp = existing.maxHp;
        existing.animScaleX = 1.54;
        existing.animScaleY = 0.68;
        existing.ultTimer = (existing.type === 'pea' || existing.type === 'ice') ? (isTutorialStage() ? 0.55 : 1.6) : 0;
        state.screenShake = Math.max(state.screenShake || 0, 10);
        window.gameAudio.playElement(elem);
        window.gameAudio.playFusion();
        window.gameAudio.playVictory();
        window.gameAudio.playShock();
        addParticles(existing.x, existing.footY - 54, '#fde047', 42);
        addParticles(existing.x, existing.footY - 54, '#38bdf8', 24);
        const ultName = existing.type === 'ice'
          ? '⚡ 龜派氣功'
          : (existing.type === 'sunflower'
            ? '☀️ 太陽神＋加速光環'
            : (existing.type === 'egg' ? '🛡️ 黃金震波神盾' : '🔥 元氣彈'));
        addFloatText(existing.x, existing.footY - 102, `⚡👑 超級賽亞人變身!! ${ultName}`, '#fde047');
        hudHintEl.textContent = `⚡ 究極覺醒！已集滿 5 顆靈石變身【超級賽亞人】，解放必殺技「${ultName}」！`;
      }

      renderStoneSlots();
      updateUI();
      checkTutorialProgress();
      return;
    }

    // 3. 鏟除模式
    if (state.shovelMode) {
      if (existingIdx !== -1) {
        const removed = state.plants.splice(existingIdx, 1)[0];
        window.gameAudio.playShovel();
        addParticles(removed.x, removed.footY - 36, '#86efac', 8);
        state.shovelMode = false;
        hudHintEl.textContent = '✅ 已移除植物，可以種新的植物夥伴囉！';
        updateUI();
      }
      return;
    }

    // 4. 種植或雙植物同格合體
    if (state.selectedCard) {
      const def = PLANT_DEFS.find((p) => p.id === state.selectedCard);
      if (!def || state.sun < def.cost || state.cooldowns[def.id] > 0) return;

      if (existing) {
        const fusion = !existing.fusion ? getFusionResult(existing.type, def.id) : null;
        if (!fusion) {
          window.gameAudio.playWrong();
          hudHintEl.textContent = '⚠️ 這格已有植物！（提示：「太陽花＋豌豆」或「堅果＋雙星」才能同格合體喔）';
          return;
        }
        state.sun -= def.cost;
        state.cooldowns[def.id] = def.cd;
        existing.fusion = fusion.id;
        existing.type = fusion.id === 'sun_pea' ? 'pea' : 'egg';
        existing.hp = fusion.hp;
        existing.maxHp = fusion.hp;
        existing.sunTimer = 7;
        existing.animScaleX = 1.32;
        existing.animScaleY = 0.72;
        window.gameAudio.playFusion();
        addParticles(existing.x, existing.footY - 40, '#f472b6', 22);
        addFloatText(existing.x, existing.footY - 78, `✨ 合體！${fusion.name}`, '#f472b6');
        state.selectedCard = null;
        hudHintEl.textContent = `🌟 超帥合體成功！「${fusion.name}」正式登場！`;
        updateUI();
        return;
      }

      state.sun -= def.cost;
      state.cooldowns[def.id] = isTutorialStage() ? 0.5 : def.cd;
      const anchor = Art.cellAnchor(cell.r, cell.c);

      state.plants.push({
        id: Math.random(),
        type: def.id,
        fusion: null,
        element: null,
        elements: [],
        saiyanElements: [],
        saiyan: false,
        elemLv: 0,
        row: cell.r,
        col: cell.c,
        x: anchor.x,
        footY: anchor.y,
        hp: def.hp,
        maxHp: def.hp,
        timer: def.id === 'sunflower' ? 5.5 : 0.6,
        sunTimer: isTutorialStage() ? 4 : 8,
        ultTimer: 0,
        spiritCharging: false,
        spiritCharge: 0,
        kameCharging: false,
        kameCharge: 0,
        glowTimer: 0,
        shootAnim: 0,
        fuseProgress: 0,
        animScaleX: 1.25,
        animScaleY: 0.78
      });

      if (isTutorialStage() && def.id === 'orange') {
        state.tutorialCherryUsed = true;
      }

      window.gameAudio.playPlant();
      addParticles(anchor.x, anchor.y - 12, '#bbf7d0', 10);
      state.selectedCard = null;
      hudHintEl.textContent = `🌟 成功種下「${def.name}」！記得答題拿靈石強化它喔！`;
      updateUI();
      checkTutorialProgress();
    }
  }

  function collectSun(index) {
    const orb = state.sunOrbs.splice(index, 1)[0];
    const sunVal = orb.val || 25;
    state.sun += sunVal;
    window.gameAudio.playSun();
    addFloatText(orb.x, orb.y - 10, `+${sunVal}☀️`, '#fde047');
    addParticles(orb.x, orb.y, '#fef08a', 8);
    updateUI();
  }

  // ===== Quiz Queue & Elemental Stone Reward System =====
  function triggerQuizSequence(count, labelPrefix, isRescue = false) {
    if (!state || state.ended) return;
    if (!isTutorialStage() && window.QuizBackend && !window.QuizBackend.isReadyToPlay()) {
      state.pausedByModal = true;
      requireStudentAuth(() => triggerQuizSequence(count, labelPrefix, isRescue));
      return;
    }
    state.pausedByModal = true;
    state.rescueMode = isRescue;
    if (isRescue) state.rescuePassCount = 0;
    state.quizQueue = [];
    for (let i = 1; i <= count; i++) {
      state.quizQueue.push({
        label: count > 1 ? `${labelPrefix}（第 ${i}/${count} 題）` : labelPrefix
      });
    }
    showNextQueuedQuiz();
  }

  function showNextQueuedQuiz() {
    const item = state.quizQueue.shift();
    if (!item) {
      quizModal.classList.remove('open');
      state.pausedByModal = false;
      return;
    }

    const q = nextQuestion();
    state.currentQuestionShownAt = Date.now();
    const catEl = document.getElementById('quizCategory');
    const streakEl = document.getElementById('quizStreak');
    const qEl = document.getElementById('quizQuestion');
    const optsEl = document.getElementById('quizOptions');
    const fbEl = document.getElementById('quizFeedback');
    const pickerBox = document.getElementById('stonePickerBox');
    const contBtn = document.getElementById('btnQuizContinue');

    const bonus = Math.min(30, state.streak * 10);
    const reward = 100 + bonus;
    const lessonTag = (isGrandReviewStage() && q._lessonCode) ? `【${q._lessonCode}《${q._lessonTitle}》】` : '';
    catEl.textContent = `${item.label}・${lessonTag}${q.category}`;
    streakEl.textContent = state.rescueMode
      ? '💖 急救復活戰（2 題答對 1 題即復活！）'
      : `連對 ${state.streak} 題・+${reward}☀️＋靈石`;
    qEl.textContent = q.prompt;

    fbEl.className = 'quiz-feedback';
    fbEl.textContent = '';
    pickerBox.classList.remove('show');
    contBtn.style.display = 'none';

    const labels = ['A', 'B', 'C', 'D'];
    const isTutQuiz = isTutorialStage();
    optsEl.innerHTML = '';
    q.options.forEach((optText, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-opt-btn';
      if (isTutQuiz) {
        btn.classList.add(idx === q.answer ? 'tut-answer-glow' : 'tut-answer-dim');
      }
      btn.innerHTML = `<span class="opt-tag">${labels[idx]}</span><span>${optText}</span>${isTutQuiz && idx === q.answer ? '<span class="tut-ans-tag">👈 點這個答案！</span>' : ''}`;
      btn.addEventListener('click', () => handleAnswer(q, idx, reward, optsEl, fbEl, pickerBox, contBtn));
      optsEl.appendChild(btn);
    });

    quizModal.classList.add('open');
  }

  function handleAnswer(q, chosenIdx, reward, optsEl, fbEl, pickerBox, contBtn) {
    const isRight = chosenIdx === q.answer;
    if (isTutorialStage() && !isRight) {
      window.gameAudio.playSelect();
      fbEl.className = 'quiz-feedback show is-ok';
      fbEl.innerHTML = '<strong>💡 教學小提醒：這是熟練規則的練習題，請點擊發綠光寫著「👈 點這個答案！」的選項喔！</strong>';
      return;
    }

    const buttons = Array.from(optsEl.querySelectorAll('.quiz-opt-btn'));
    buttons.forEach((b, i) => {
      b.disabled = true;
      b.classList.remove('tut-answer-glow', 'tut-answer-dim');
      if (i === q.answer) b.classList.add('correct');
      else if (i === chosenIdx) b.classList.add('wrong');
    });

    state.quizAsked += 1;
    const timeSpentSec = state.currentQuestionShownAt
      ? Math.max(0.5, Math.round((Date.now() - state.currentQuestionShownAt) / 100) / 10)
      : 0;

    const prof = getStageProfile();
    if (!isTutorialStage() && window.QuizBackend) {
      window.QuizBackend.logAnswer({
        sessionId: state.sessionId,
        stageId: q._stageId || prof.stageId,
        lessonCode: q._lessonCode || prof.lessonCode,
        questionId: q.id,
        category: q.category,
        prompt: q.prompt,
        chosenIndex: chosenIdx,
        chosenText: q.options[chosenIdx] || '',
        correctText: q.options[q.answer] || '',
        isCorrect: isRight,
        timeSpentSec
      });
    }

    if (isRight) {
      state.quizCorrect += 1;
      state.streak += 1;
      state.sun += reward;
      if (state.rescueMode) state.rescuePassCount += 1;

      const prevTier = state.heroTier;
      if (state.quizCorrect >= 4) state.heroTier = 3;
      else if (state.quizCorrect >= 2) state.heroTier = 2;

      let evoMsg = '';
      if (state.heroTier > prevTier) {
        window.gameAudio.playVictory();
        renderSeedCards();
        evoMsg = state.heroTier === 2
          ? '<br>🔥 <b>【Lv.2 英雄覺醒】解鎖！</b>全體植物換上披風戰甲，攻速與威力提升！'
          : '<br>👑 <b>【Lv.3 傳說進化】解鎖！</b>全體植物戴上黃金皇冠，射手發射雙連發砲彈！';
      } else {
        window.gameAudio.playCorrect();
      }

      if (!state.feverActive && state.quizCorrect >= 15) {
        state.feverActive = true;
        window.gameAudio.playFusion();
        evoMsg += '<br>🌟 <b>【15 題達成！全體英雄狂熱覺醒】</b>全場植物進入黃金狂熱模式，攻速與傷害再 +20%！';
      }

      fbEl.className = 'quiz-feedback show is-ok';
      fbEl.innerHTML = `<strong>🎉 答對了！獲得 +${reward}☀️ 陽光！</strong>${evoMsg}<br>${q.explanation}`;

      if (state.stones.length < 6 && !state.rescueMode) {
        showStoneChoices(pickerBox, contBtn);
      } else {
        contBtn.style.display = 'inline-flex';
      }
    } else {
      state.streak = 0;
      const consolation = 20;
      state.sun += consolation;
      state.wrongLog.push({
        prompt: q.prompt,
        correctText: q.options[q.answer],
        explanation: q.explanation
      });
      window.gameAudio.playWrong();
      fbEl.className = 'quiz-feedback show is-err';
      fbEl.innerHTML = `<strong>💡 差一點點！正確答案是「${q.options[q.answer]}」</strong>（送你加油陽光 +${consolation}☀️）<br>${q.explanation}`;
      contBtn.style.display = 'inline-flex';
    }

    updateUI();
  }

  function showStoneChoices(pickerBox, contBtn) {
    const orderedIds = ['water', 'lightning', 'earth', 'wind'].filter((id) => window.ELEMENT_DEFS[id]);
    const choicesEl = document.getElementById('stoneChoices');
    choicesEl.innerHTML = '';

    orderedIds.forEach((eid, idx) => {
      const ed = window.ELEMENT_DEFS[eid];
      const btn = document.createElement('button');
      btn.type = 'button';
      const isTutHighlight = isTutorialStage() && idx === 0;
      btn.className = `stone-choice-btn ${isTutHighlight ? 'tut-spotlight' : ''}`;
      btn.innerHTML = `
        <span class="stone-choice-head">${ed.icon} ${ed.name}${isTutHighlight ? '（👇 點這顆！）' : ''}</span>
        <span class="stone-choice-desc">${ed.detail}</span>
      `;
      btn.addEventListener('click', () => {
        state.stones.push(eid);
        window.gameAudio.playElement(eid);
        renderStoneSlots();
        pickerBox.classList.remove('show');
        hudHintEl.textContent = `💎 獲得「${ed.name}」！點擊上方靈石槽再點草地植物即可附魔！`;
        if (state.quizQueue.length > 0) {
          showNextQueuedQuiz();
        } else {
          finishQuizTurn();
        }
      });
      choicesEl.appendChild(btn);
    });

    pickerBox.classList.add('show');
    contBtn.style.display = 'none';
  }

  document.getElementById('btnQuizContinue').addEventListener('click', () => {
    if (state.quizQueue.length > 0) {
      showNextQueuedQuiz();
      return;
    }
    quizModal.classList.remove('open');

    if (isTutorialStage() && state.tutorialStep === 4 && state.stones.length === 0) {
      state.stones.push('water');
      renderStoneSlots();
      hudHintEl.textContent = '🎁 訓練小幫手先送你 1 顆「💧水靈石」來體驗元素攻擊喔！';
    }

    if (state.rescueMode) {
      state.rescueMode = false;
      if (state.rescuePassCount >= 1) {
        // 復活防線：重啟所有渡輪並擊退前方逼近的敵人
        window.gameAudio.playFusion();
        state.ferries.forEach((f) => {
          const sp = Art.rowSpanAtY(f.footY);
          f.x = sp.left - 34;
          f.used = false;
          f.active = false;
        });
        state.enemies.forEach((e) => {
          const sp = Art.rowSpanAtY(e.footY);
          if (e.x < sp.left + sp.width * 0.45) {
            e.x = sp.left + sp.width * 0.55;
            e.stunTimer = 1.6;
          }
        });
        if (state.rescuePassCount >= 2 && state.stones.length < 6) {
          state.sun += 100;
          state.stones.push('lightning');
          renderStoneSlots();
        }
        const prof = getStageProfile();
        hudHintEl.textContent = `💖 急救成功！${prof.rescueName}重啟並推退了防線前的敵人！`;
        state.pausedByModal = false;
      } else {
        endGame(false);
      }
      updateUI();
      return;
    }

    finishQuizTurn();
  });

  // ===== Interactive 8-Step Tutorial System =====
  const tutorialCoachEl = document.getElementById('tutorialCoach');
  const tutStepPillEl = document.getElementById('tutStepPill');
  const tutCoachTitleEl = document.getElementById('tutCoachTitle');
  const tutCoachDescEl = document.getElementById('tutCoachDesc');
  const tutRefGridEl = document.getElementById('tutRefGrid');
  const tutCoachActionsEl = document.getElementById('tutCoachActions');
  const btnTutNextEl = document.getElementById('btnTutNext');
  const btnTutToggleEl = document.getElementById('btnTutToggle');
  const btnTutorialNextStageEl = document.getElementById('btnTutorialNextStage');

  function clearTutorialSpotlights() {
    seedCardsEl?.querySelectorAll('.tut-spotlight, .tut-locked').forEach((el) => el.classList.remove('tut-spotlight', 'tut-locked'));
    stoneSlotsEl?.querySelectorAll('.tut-spotlight, .tut-locked').forEach((el) => el.classList.remove('tut-spotlight', 'tut-locked'));
    btnQuizSun?.classList.remove('tut-spotlight', 'tut-locked');
    btnShovel?.classList.remove('tut-locked');
  }

  function spawnTutorialZombie(row, type, hp = 260, speedMult = 0.55) {
    const def = ENEMY_TYPES[type] || ENEMY_TYPES.mist;
    const fy = Art.rowFootY(row);
    const sp = Art.rowSpanAtY(fy);
    state.enemies.push({
      id: Math.random(),
      seed: Math.random() * 10,
      type,
      theme: 'tamsui',
      name: STAGE_PROFILES.tutorial.enemyNames[type] || def.name,
      isBoss: false,
      row,
      rows: [row],
      x: sp.right + 30,
      footY: fy,
      hp,
      maxHp: hp,
      speed: def.speed * speedMult,
      dps: Math.max(10, Math.round(def.dps * 0.5)),
      revivedOnce: false,
      reviveAnim: 0,
      slowTimer: 0,
      wetTimer: 0,
      stunTimer: 0,
      hitFlash: 0
    });
  }

  function ensureTutorialUpgradeStones() {
    if (!state) return;
    let target = state.plants.find((p) => p.id === state.tutorialTargetPlantId)
      || state.plants.find((p) => p.type === 'pea' && (p.elements?.length || 0) < 3)
      || state.plants.find((p) => p.type !== 'orange' && (p.elements?.length || 0) < 3);
    if (!target) return;
    state.tutorialTargetPlantId = target.id;
    const have = target.elements || [];
    const needCount = Math.max(0, 3 - have.length);
    const pool = ['lightning', 'water', 'earth', 'wind'].filter((id) => !have.includes(id));
    const fallbackPool = ['lightning', 'water', 'earth', 'wind'];
    let idx = 0;
    while (state.stones.length < needCount && state.stones.length < 6) {
      state.stones.push(pool[idx] || fallbackPool[idx % fallbackPool.length]);
      idx += 1;
    }
    renderStoneSlots();
  }

  function ensureTutorialSaiyanStones() {
    if (!state) return;
    let target = state.plants.find((p) => p.id === state.tutorialTargetPlantId && !p.saiyan)
      || state.plants.find((p) => p.type === 'pea' && !p.saiyan)
      || state.plants.find((p) => p.type !== 'orange' && !p.saiyan);
    if (!target) return;
    state.tutorialTargetPlantId = target.id;
    const haveCount = target.elements?.length || 0;
    const needMore = Math.max(0, 5 - haveCount);
    const starter = target.elements?.[0] || 'lightning';
    const sample = [starter, 'water', 'earth', 'wind'];
    let idx = 0;
    while (state.stones.length < needMore && state.stones.length < 6) {
      state.stones.push(sample[idx % sample.length]);
      idx += 1;
    }
    renderStoneSlots();
  }

  function renderTutorialCoach() {
    if (!tutorialCoachEl) return;
    if (!state || !isTutorialStage()) {
      tutorialCoachEl.classList.remove('open');
      clearTutorialSpotlights();
      return;
    }

    tutorialCoachEl.classList.add('open');
    const step = state.tutorialStep || 1;
    tutStepPillEl.textContent = `🎓 新手引導・步驟 ${step} / 8`;
    tutRefGridEl.innerHTML = '';
    tutCoachActionsEl.classList.add('hidden');

    if (step === 1) {
      tutCoachTitleEl.textContent = '認識並架設「🫛 豌豆砲手」';
      tutCoachDescEl.innerHTML = '請先點擊上方發亮的 <b>「🫛 豌豆砲手 (100☀️)」</b>，再點草地 <b>閃爍黃框（第 3 排第 2 格）</b> 種下它！（作用：單線連射攻擊主力，裝備靈石後可打出炫酷元素砲彈！）';
    } else if (step === 2) {
      tutCoachTitleEl.textContent = '架設經濟來源：「🌻 太陽花英雄」';
      tutCoachDescEl.innerHTML = '太棒了！接下來點擊上方發亮的 <b>「🌻 太陽花英雄 (50☀️)」</b>，種在豌豆砲手後方 <b>（第 3 排第 1 格）</b>！（作用：定時掉落☀️陽光球，幫你賺更多建造能量！）';
    } else if (step === 3) {
      tutCoachTitleEl.textContent = '架設前排盾牌：「🥔 鐵甲堅果」';
      tutCoachDescEl.innerHTML = '接著點擊上方發亮的 <b>「🥔 鐵甲堅果 (50☀️)」</b>，種在前排 <b>（第 3 排第 5 格）</b>！（作用：超高血量盾牌，擋在最前面保護後方射手！）';
    } else if (step === 4) {
      tutCoachTitleEl.textContent = '如何取得「元素靈石」？（4 選 1 自由挑！）';
      tutCoachDescEl.innerHTML = '除了每波自動出題，平常點擊左上角發亮的橘色 <b>「✍️ 答題拿靈石」</b>，答對國語題就能賺 <b>+100☀️</b> 並從 <b>4 種靈石自由挑 1 顆</b>！練習題已將正確答案發亮，快來試試看！';
    } else if (step === 5) {
      tutCoachTitleEl.textContent = '認識 4 種靈石特殊攻擊 ＆ 裝上第 1 顆靈石！';
      tutCoachDescEl.innerHTML = '下面 4 種靈石各有特殊攻擊！請先點上方靈石槽 <b>發亮的靈石</b>，再點草地上藍框發亮的 <b>「🫛 豌豆砲手」</b> 裝上去看看！';
      const elemCards = [
        ['💧 水靈石', '噴出穿透水柱＋讓敵人「濕潤減速」（搭⚡雷雙倍傷害！）'],
        ['⚡ 雷靈石', '射出連鎖閃電！打中濕潤敵人<b>雙倍傷害＋麻痺定身</b>！'],
        ['🪨 土靈石', '丟出<b>破甲巨石</b>（對重甲／Boss +65%），裝堅果還會反傷！'],
        ['🌪️ 風靈石', '射出<b>龍捲風吹退</b>敵人，並讓相鄰格植物攻速 +25%！']
      ];
      tutRefGridEl.innerHTML = elemCards.map(([t, d]) => `<div class="tut-ref-item"><strong>${t}</strong>${d}</div>`).join('');
    } else if (step === 6) {
      const target = state.plants.find((p) => p.id === state.tutorialTargetPlantId);
      const count = target?.elements?.length || 1;
      tutCoachTitleEl.textContent = `先累積 3 顆靈石（可重複）➔ 巨化變大！（目前 ${count} / 3）`;
      tutCoachDescEl.innerHTML = '再送你 <b>2 顆靈石</b>！不管任何屬性（就算跟前面重複也沒關係），同一座砲塔累積滿 <b>3 顆靈石</b> 就會變大 <b>1.38 倍</b>並三彈齊發！快點上方發亮靈石裝到 <b>藍框豌豆砲手</b> 上吧！';
    } else if (step === 7) {
      const target = state.plants.find((p) => p.id === state.tutorialTargetPlantId);
      const count = target?.elements?.length || 3;
      const left = Math.max(1, 5 - count);
      tutCoachTitleEl.textContent = `⚡ 累積滿 5 顆任意靈石 ➔ 超級賽亞人變身！（目前 ${count} / 5）`;
      tutCoachDescEl.innerHTML = `好簡單！不管什麼屬性、重複也沒關係，只要把靈石再裝上 <b>${left} 顆</b>湊滿 <b>5 顆靈石</b>，巨化豌豆就會覺醒變身「<b>⚡ 超級賽亞人＋🔥 元氣彈</b>」！快點上方發亮靈石裝到 <b>金框豌豆</b> 上吧！`;
    } else if (step === 8) {
      const hasIce = state.plants.some((p) => p.type === 'ice');
      if (!hasIce) {
        tutCoachTitleEl.textContent = '最後一課：試試「❄️ 寒冰射手」與「🍒 雙星爆爆」！';
        tutCoachDescEl.innerHTML = '超級賽亞碗豆已經會蓄力拋出「<b>🔥 元氣彈</b>」囉！現在贈送 <b>+200☀️</b>，請點上方發亮的 <b>「❄️ 寒冰射手 (150☀️)」</b> 種在第 2 排！（💡 實戰中寒冰變身超級賽亞人會發出全排「<b>⚡ 龜派氣功</b>」喔！）';
      } else if (!state.tutorialCherryUsed) {
        tutCoachTitleEl.textContent = '再試一招：「🍒 雙星爆爆」範圍炸彈！';
        tutCoachDescEl.innerHTML = '最後再點上方發亮的 <b>「🍒 雙星爆爆 (150☀️)」</b>，直接放到敵人腳邊引爆清場！（一放即爆，炸飛周圍一整群敵人！）';
      } else {
        tutCoachTitleEl.textContent = '👑 超級賽亞人＋5 大砲塔全部學會囉！';
        tutCoachDescEl.innerHTML = '太棒了！看著超級賽亞碗豆丟出「<b>🔥 元氣彈</b>」並與隊友一起消滅最後訓練怪，就能畢業挑戰第 7 課《淡水小鎮》囉！（實戰每關共有 <b>120 隻密集怪物潮</b> 等你挑戰！）';
      }
    }
    renderStoneSlots();
    updateUI();
  }

  function setTutorialStep(nextStep) {
    if (!state || !isTutorialStage()) return;
    state.tutorialStep = nextStep;
    tutorialCoachEl?.classList.remove('collapsed');
    if (nextStep === 6) ensureTutorialUpgradeStones();
    if (nextStep === 7) ensureTutorialSaiyanStones();
    if (nextStep === 8 && !state.tutorialWaveSpawned) {
      state.tutorialWaveSpawned = true;
      state.sun = Math.max(state.sun, 340);
      const tPlant = state.plants.find((p) => p.id === state.tutorialTargetPlantId);
      const mainRow = tPlant ? tPlant.row : 2;
      const altRow = mainRow === 2 ? 1 : 2;
      spawnTutorialZombie(altRow, 'mist', 460, 0.45);
      spawnTutorialZombie(altRow, 'hat', 720, 0.42);
      spawnTutorialZombie(mainRow, 'hat', 520, 0.45);
      spawnTutorialZombie(mainRow, 'pot', 780, 0.42);
      spawnTutorialZombie(mainRow, 'brute', 980, 0.40);
      showWaveBanner('⚡ 超級賽亞人覺醒！快看「🔥 元氣彈」集氣大爆發！');
    }
    if (isPortraitZoomActive()) {
      if (nextStep <= 2 || nextStep === 5 || nextStep === 6 || nextStep === 7) panBattleToRatio(0);
      else if (nextStep === 3 || nextStep === 8) panBattleToRatio(0.42);
    }
    renderTutorialCoach();
  }

  function checkTutorialProgress() {
    if (!state || !isTutorialStage() || state.ended) return;
    const step = state.tutorialStep;
    if (step === 1) {
      const pea = state.plants.find((p) => p.type === 'pea');
      if (pea) {
        state.tutorialTargetPlantId = pea.id;
        window.gameAudio.playCorrect();
        setTutorialStep(2);
      }
    } else if (step === 2) {
      const sf = state.plants.find((p) => p.type === 'sunflower');
      if (sf) {
        state.sunOrbs.push({
          id: Math.random(),
          x: sf.x + 16,
          y: sf.footY - 58,
          targetY: sf.footY - 14,
          val: 25,
          life: 14
        });
        window.gameAudio.playCorrect();
        setTutorialStep(3);
      }
    } else if (step === 3) {
      const egg = state.plants.find((p) => p.type === 'egg');
      const pea = state.plants.find((p) => p.id === state.tutorialTargetPlantId) || state.plants.find((p) => p.type === 'pea');
      if (egg) {
        window.gameAudio.playCorrect();
        spawnTutorialZombie(pea ? pea.row : egg.row, 'mist', 260, 0.45);
        setTutorialStep(4);
      }
    } else if (step === 4) {
      if (state.stones.length > 0 && state.quizAsked >= 1) {
        window.gameAudio.playCorrect();
        setTutorialStep(5);
      }
    } else if (step === 5) {
      const enchanted = state.plants.find((p) => (p.elements?.length || 0) >= 1 && p.type === 'pea')
        || state.plants.find((p) => (p.elements?.length || 0) >= 1);
      if (enchanted) {
        state.tutorialTargetPlantId = enchanted.id;
        window.gameAudio.playCorrect();
        spawnTutorialZombie(enchanted.row, 'mist', 280, 0.5);
        spawnTutorialZombie(enchanted.row, 'hat', 400, 0.45);
        setTutorialStep(6);
      }
    } else if (step === 6) {
      const giant = state.plants.find((p) => (p.elements?.length || 0) >= 3);
      if (giant) {
        state.tutorialTargetPlantId = giant.id;
        window.gameAudio.playCorrect();
        setTutorialStep(7);
      } else {
        ensureTutorialUpgradeStones();
        renderTutorialCoach();
      }
    } else if (step === 7) {
      const saiyan = state.plants.find((p) => p.saiyan);
      if (saiyan) {
        state.tutorialTargetPlantId = saiyan.id;
        saiyan.ultTimer = Math.min(saiyan.ultTimer || 0.5, 0.5);
        setTutorialStep(8);
      } else {
        ensureTutorialSaiyanStones();
        renderTutorialCoach();
      }
    } else if (step === 8) {
      renderTutorialCoach();
    }
  }

  btnTutNextEl?.addEventListener('click', () => {
    if (!state || !isTutorialStage()) return;
    window.gameAudio.playSelect();
    if (state.tutorialStep === 1) setTutorialStep(2);
  });

  btnTutToggleEl?.addEventListener('click', () => {
    if (!tutorialCoachEl) return;
    const collapsed = tutorialCoachEl.classList.toggle('collapsed');
    btnTutToggleEl.textContent = collapsed ? '🔼' : '🔽';
  });

  btnTutorialNextStageEl?.addEventListener('click', () => {
    window.gameAudio.playSelect();
    resultModal.classList.remove('open');
    enterStage(getFirstLessonStage());
  });

  btnQuizSun.addEventListener('click', () => {
    if (!state || !state.running || state.ended) return;
    window.gameAudio.playSelect();
    triggerQuizSequence(1, '✍️ 主動奪靈石');
  });

  // ===== Notes & Controls =====
  function renderNotes() {
    const prof = getStageProfile();
    const data = getActiveLessonData();
    const titleEl = document.getElementById('notesModalTitle');
    if (titleEl) titleEl.textContent = prof.notesTitle;
    const body = document.getElementById('notesBody');
    body.innerHTML = (data?.notes || []).map((sec) => `
      <div class="notes-section">
        <h3>${sec.title}</h3>
        <ul>${sec.items.map((it) => `<li>${it}</li>`).join('')}</ul>
      </div>
    `).join('');
  }

  btnNotes.addEventListener('click', () => {
    state.pausedByModal = true;
    notesModal.classList.add('open');
  });
  document.getElementById('btnIntroNotes').addEventListener('click', () => notesModal.classList.add('open'));
  document.getElementById('btnCloseNotes').addEventListener('click', () => {
    notesModal.classList.remove('open');
    if (state && state.running && !introModal.classList.contains('open') && !quizModal.classList.contains('open')) {
      state.pausedByModal = false;
    }
  });

  btnSpeed.addEventListener('click', () => {
    state.speed = state.speed === 1 ? 1.5 : 1;
    btnSpeed.textContent = `⏩ ${state.speed}x`;
    btnSpeed.classList.toggle('active', state.speed > 1);
  });

  function toggleSound() {
    window.gameAudio.enabled = !window.gameAudio.enabled;
    btnSound.textContent = window.gameAudio.enabled ? '🔊' : '🔇';
    btnMapSound.textContent = window.gameAudio.enabled ? '🔊 音效' : '🔇 靜音';
  }
  btnSound.addEventListener('click', toggleSound);
  btnMapSound.addEventListener('click', toggleSound);

  document.getElementById('btnCloseLandscapeTip')?.addEventListener('click', () => {
    document.getElementById('landscapeTip')?.classList.add('dismissed');
  });

  btnPause.addEventListener('click', () => {
    if (!state || !state.running || state.ended) return;
    state.pausedByUser = !state.pausedByUser;
    btnPause.textContent = state.pausedByUser ? '▶️' : '⏸️';
    btnPause.classList.toggle('active', state.pausedByUser);
  });

  // ===== 學生班級・座號・密碼登入驗證 =====
  const studentLoginModal = document.getElementById('studentLoginModal');
  const studentLoginForm = document.getElementById('studentLoginForm');
  const loginClassEl = document.getElementById('loginClass');
  const loginSeatEl = document.getElementById('loginSeat');
  const loginPwdEl = document.getElementById('loginPwd');
  const loginFeedbackEl = document.getElementById('loginFeedback');
  const btnLoginSubmit = document.getElementById('btnLoginSubmit');
  const mapStudentBadgeEl = document.getElementById('mapStudentBadge');
  const battleStudentBadgeEl = document.getElementById('battleStudentBadge');
  const btnStudentLoginOpen = document.getElementById('btnStudentLoginOpen');
  const btnTestModeOpen = document.getElementById('btnTestModeOpen');
  const btnEnterTestMode = document.getElementById('btnEnterTestMode');
  let pendingLoginCallback = null;

  function updateStudentBadges() {
    const isTest = window.QuizBackend ? window.QuizBackend.isTestMode() : false;
    const st = window.QuizBackend ? window.QuizBackend.getCurrentStudent() : null;
    const label = isTest
      ? '🧪 測試模式（不記錄）'
      : (st ? `🎓 ${st.className}班 ${st.seat}號` : '👤 尚未登入');

    [mapStudentBadgeEl, battleStudentBadgeEl].forEach((el) => {
      if (!el) return;
      el.textContent = label;
      el.classList.toggle('logged-in', !!st && !isTest);
      el.classList.toggle('test-mode', isTest);
    });
    if (btnStudentLoginOpen) {
      btnStudentLoginOpen.textContent = st ? '🔄 切換學生' : '🔑 學生登入';
    }
    if (btnTestModeOpen) {
      btnTestModeOpen.classList.toggle('active', isTest);
      btnTestModeOpen.textContent = isTest ? '🧪 測試模式中' : '🧪 測試模式';
    }
  }

  function openStudentLoginModal(onSuccess = null) {
    pendingLoginCallback = onSuccess;
    const cur = window.QuizBackend ? window.QuizBackend.getCurrentStudent() : null;
    if (cur) {
      loginClassEl.value = cur.className;
      loginSeatEl.value = cur.seat;
    } else if (window.QuizBackend) {
      const lastCls = window.QuizBackend.getLastClassName();
      if (lastCls && !loginClassEl.value) loginClassEl.value = lastCls;
    }
    loginPwdEl.value = '';
    loginFeedbackEl.className = 'login-feedback';
    loginFeedbackEl.textContent = '';
    studentLoginModal.classList.add('open');
    setTimeout(() => (loginClassEl.value ? loginSeatEl : loginClassEl).focus(), 60);
  }

  function requireStudentAuth(onSuccess) {
    if (window.QuizBackend && window.QuizBackend.isReadyToPlay()) {
      onSuccess();
      return;
    }
    openStudentLoginModal(onSuccess);
  }

  document.getElementById('btnCloseLogin')?.addEventListener('click', () => {
    studentLoginModal.classList.remove('open');
    pendingLoginCallback = null;
  });

  btnStudentLoginOpen?.addEventListener('click', () => {
    window.gameAudio.playSelect();
    openStudentLoginModal(null);
  });

  function activateTestMode(runPendingCallback = false) {
    if (!window.QuizBackend) return;
    window.QuizBackend.setTestMode(true);
    updateStudentBadges();
    renderWorldMap();
    studentLoginModal.classList.remove('open');
    if (runPendingCallback) {
      const cb = pendingLoginCallback;
      pendingLoginCallback = null;
      if (cb) cb();
    }
  }

  btnTestModeOpen?.addEventListener('click', () => {
    window.gameAudio.playSelect();
    if (window.QuizBackend && window.QuizBackend.isTestMode()) {
      window.QuizBackend.setTestMode(false);
      updateStudentBadges();
      renderWorldMap();
      if (preloadStatusText) preloadStatusText.textContent = '✅ 已退出測試模式，開戰前需輸入班級座號密碼（可隨時再點測試模式）';
    } else {
      activateTestMode(false);
      if (preloadStatusText) preloadStatusText.textContent = '🧪 已開啟「測試模式」：可直接試玩第 0～12 課與總複習，不會寫入後臺紀錄！';
    }
  });

  btnEnterTestMode?.addEventListener('click', () => {
    window.gameAudio.playSelect();
    activateTestMode(true);
  });

  studentLoginForm?.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (!window.QuizBackend) return;
    const cls = loginClassEl.value.trim();
    const seat = loginSeatEl.value.trim();
    const pwd = loginPwdEl.value;

    btnLoginSubmit.disabled = true;
    btnLoginSubmit.textContent = '⏳ 驗證身分中…';
    loginFeedbackEl.className = 'login-feedback';

    try {
      const res = await window.QuizBackend.authenticateStudent(cls, seat, pwd);
      if (res && res.status === 'success') {
        window.gameAudio.playCorrect();
        if (res.progress) applyCloudProgress(res.progress);
        updateStudentBadges();
        renderWorldMap();
        const syncedStages = res.progress ? Object.keys(res.progress).length : 0;
        loginFeedbackEl.className = 'login-feedback show is-ok';
        loginFeedbackEl.textContent = syncedStages > 0
          ? `✅ ${res.message || '登入成功！'}（已恢復 ${syncedStages} 關雲端通關進度）`
          : `✅ ${res.message || '登入成功！'}`;
        setTimeout(() => {
          studentLoginModal.classList.remove('open');
          const cb = pendingLoginCallback;
          pendingLoginCallback = null;
          if (cb) cb();
        }, 380);
      } else {
        window.gameAudio.playWrong();
        loginFeedbackEl.className = 'login-feedback show is-err';
        loginFeedbackEl.textContent = `❌ ${(res && res.message) || '登入失敗，請檢查輸入內容！'}`;
      }
    } catch (err) {
      window.gameAudio.playWrong();
      loginFeedbackEl.className = 'login-feedback show is-err';
      loginFeedbackEl.textContent = `⚠️ 雲端連線失敗：${err.message || err}`;
    } finally {
      btnLoginSubmit.disabled = false;
      btnLoginSubmit.textContent = '✅ 登入並開始答題';
    }
  });

  btnStartGame.addEventListener('click', () => {
    if (!Art.isReady() || !state) return;
    window.gameAudio.playSelect();
    if (isTutorialStage()) {
      introModal.classList.remove('open');
      state.running = true;
      state.pausedByModal = false;
      renderTutorialCoach();
      return;
    }
    requireStudentAuth(() => {
      introModal.classList.remove('open');
      state.running = true;
      // 序幕備戰 2 題保底！
      triggerQuizSequence(2, '🎒 開局備戰領軍糧');
    });
  });

  document.getElementById('btnReplay').addEventListener('click', () => {
    if (isTutorialStage()) {
      resultModal.classList.remove('open');
      initState();
      state.running = true;
      state.pausedByModal = false;
      renderTutorialCoach();
      return;
    }
    requireStudentAuth(() => {
      resultModal.classList.remove('open');
      initState();
      state.running = true;
      triggerQuizSequence(2, '🎒 開局備戰領軍糧');
    });
  });

  // ===== Battle Update Loop =====
  function spawnEnemy(item) {
    const def = ENEMY_TYPES[item.type];
    const baseProf = getStageProfile();
    const prof = (item.themeStageId && STAGE_PROFILES[item.themeStageId]) ? STAGE_PROFILES[item.themeStageId] : baseProf;
    const isBoss = item.type === 'captain';

    let spawnRow = item.row;
    let rows = [spawnRow];
    let fy = Art.rowFootY(spawnRow);
    let sp = Art.rowSpanAtY(fy);
    let spawnX = sp.right + 36;
    let bossSpotText = '';

    if (isBoss) {
      // 魔王依然從地圖右側邊緣進場，隨機從上／中／下（4 組相鄰雙排：1~2, 2~3, 3~4, 4~5 排）擇一路線現身；三魔王模式可指定分路避免重疊
      const candidateTopRows = [0, 1, 2, 3].filter((r) => r !== item.avoidTopRow);
      const topRow = (typeof item.forcedTopRow === 'number' && item.forcedTopRow >= 0 && item.forcedTopRow <= 3)
        ? item.forcedTopRow
        : candidateTopRows[Math.floor(Math.random() * candidateTopRows.length)];
      const botRow = topRow + 1;
      rows = [topRow, botRow];
      spawnRow = botRow;
      fy = Art.rowFootY(botRow) - 10;
      sp = Art.rowSpanAtY(fy);
      spawnX = sp.right + 86;
      const laneLabels = [
        '上路・第 1～2 排',
        '中上路・第 2～3 排',
        '中下路・第 3～4 排',
        '下路・第 4～5 排'
      ];
      bossSpotText = laneLabels[topRow] || `第 ${topRow + 1}～${botRow + 1} 排`;
      item._chosenTopRow = topRow;
    }

    const waveMult = item.speedMultOverride || (WAVE_SPEED_MULT[item.wave] || 1);
    const hpMult = item.hpMult || 1;
    const scaledHp = Math.round(def.hp * hpMult);
    state.enemies.push({
      id: Math.random(),
      seed: Math.random() * 10,
      type: item.type,
      theme: prof.theme,
      bossIcon: prof.bossIcon,
      name: prof.enemyNames[item.type] || def.name,
      isBoss,
      hpMult,
      row: spawnRow,
      rows,
      x: spawnX,
      footY: fy,
      hp: scaledHp,
      maxHp: scaledHp,
      speed: def.speed * waveMult * (0.94 + spawnRow * 0.03),
      dps: def.dps,
      revivedOnce: false,
      reviveAnim: isBoss ? 1.4 : 0,
      arriveDelay: 0,
      slowTimer: 0,
      wetTimer: 0,
      stunTimer: 0,
      hitFlash: 0
    });

    if (isBoss) {
      window.gameAudio.playWave();
      window.gameAudio.playShock();
      addParticles(spawnX, fy - 70, '#ef4444', 32);
      addParticles(spawnX, fy - 70, '#fde047', 22);
      addFloatText(spawnX, fy - 135, `⚠️ ${prof.bossName}・右側${bossSpotText}！`, '#fde047');
    }

    return bossSpotText;
  }

  let waveBannerTimer = null;

  function hideWaveBanner() {
    if (waveBannerTimer) {
      clearTimeout(waveBannerTimer);
      waveBannerTimer = null;
    }
    if (waveBannerEl) {
      waveBannerEl.classList.remove('show', 'wave-title-grand');
      delete waveBannerEl.dataset.grandWave;
    }
  }

  function showWaveBanner(msg) {
    hideWaveBanner();
    waveBannerEl.textContent = msg;
    waveBannerEl.classList.add('show');
    window.gameAudio.playWave();
    waveBannerTimer = setTimeout(() => {
      waveBannerEl.classList.remove('show');
      waveBannerTimer = null;
    }, 2800);
  }

  function showGrandWaveTitle(waveNum, roundNum = 1) {
    hideWaveBanner();
    const w = Math.max(1, Math.min(GRAND_MAX_WAVE, Number(waveNum) || 1));
    const r = Number(roundNum) || 1;
    const cycleProf = STAGE_PROFILES[GRAND_REQUIRED_STAGES[(w - 1) % GRAND_REQUIRED_STAGES.length]];
    const enemyTarget = w === 1 ? 16 : (w === 2 ? 22 : (w === 3 ? 28 : Math.min(54, 24 + w * 4)));
    const cleared = w - 1;

    let kicker = '♾️ 十波試煉開戰・全力守護奇幻大立體書！';
    let mainTitle = `🚩 第 ${w} / ${GRAND_MAX_WAVE} 波即將開戰！`;
    let subParts = [
      `場景輪轉【${cycleProf ? cycleProf.fortName : '紅毛城'}】`,
      `敵軍 ${enemyTarget} 隻`,
      w >= 4 ? '👑 雙魔王登場' : '👹 隨機魔王登場'
    ];

    if (w === GRAND_MAX_WAVE && r === 1) {
      kicker = '🏆 太神了！已成功連守前 9 波，正式邁向大結局！';
      mainTitle = '⚔️ 最終第 10 波（第 1 輪）開戰！';
      subParts = [
        `場景【${cycleProf ? cycleProf.fortName : ''}】`,
        `敵軍 ${enemyTarget} 隻 ＋ 👑 三大魔王同時登場！（守完兩輪即破關）`
      ];
    } else if (w === GRAND_MAX_WAVE && r === 2) {
      kicker = '🔥 第 1 輪三魔王擊退！勝利就在眼前，最後守住就全破！';
      mainTitle = '👑 第 10 波（最終第 2 輪）大決戰！';
      subParts = [
        '六大課剩餘 3 位魔王同時壓境（上／中／下三路齊發）',
        '全部擊敗即全破慶祝！'
      ];
    } else if (w === 3) {
      kicker = '🏆 太棒了！已守住前 2 波・本波達標即可保底 ⭐！';
    } else if (w === 6) {
      kicker = '🏆 超強！已連守 5 波・撐過本波先拿 ⭐⭐ 榮譽！';
    } else if (w > 1) {
      kicker = `🏆 太棒了！已成功守住前 ${cleared} 波・距離第 10 波破關更近一步！`;
    }
    if (w >= 3 && w % 2 === 1 && !(w === GRAND_MAX_WAVE && r === 2)) {
      subParts.push('✨ 已修復 1 條防線');
    }

    waveBannerEl.dataset.grandWave = String(w);
    waveBannerEl.dataset.grandRound = String(r);
    waveBannerEl.innerHTML = `
      <div class="wave-title-kicker">${kicker}</div>
      <div class="wave-title-main">${mainTitle}</div>
      <div class="wave-title-sub">${subParts.join(' ・ ')}</div>
    `;
    waveBannerEl.classList.add('wave-title-grand', 'show');
    window.gameAudio.playWave();
    waveBannerTimer = setTimeout(() => {
      waveBannerEl.classList.remove('show', 'wave-title-grand');
      waveBannerTimer = null;
    }, 3600);
  }

  function finishQuizTurn() {
    quizModal.classList.remove('open');
    state.pausedByModal = false;
    checkTutorialProgress();
    if (isGrandReviewStage() && state.pendingGrandWaveAnnounce > 0 && !state.ended) {
      const nw = state.pendingGrandWaveAnnounce;
      const nr = state.pendingGrandWaveRound || 1;
      state.pendingGrandWaveAnnounce = 0;
      state.pendingGrandWaveRound = 1;
      state.endlessSpawnTimer = Math.max(state.endlessSpawnTimer || 0, 3.6);
      if (nw === GRAND_MAX_WAVE && nr === 2) {
        state.endlessBossTimer = Math.max(state.endlessBossTimer || 0, 3.6);
      }
      showGrandWaveTitle(nw, nr);
    }
  }

  function addParticles(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 110;
      state.particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 30,
        r: 3 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.25
      });
    }
  }

  function addFloatText(x, y, text, color) {
    state.floats.push({ x, y, text, color, life: 1.0 });
  }

  function hasWindBuff(plant) {
    return state.plants.some((other) => (
      (other.elements?.includes('wind') || other.element === 'wind') &&
      Math.abs(other.row - plant.row) + Math.abs(other.col - plant.col) <= 1
    ));
  }

  function hasSaiyanSunBuff(plant) {
    return state.plants.some((other) => (
      other.saiyan &&
      (other.type === 'sunflower' || other.fusion === 'sun_pea') &&
      Math.abs(other.row - plant.row) + Math.abs(other.col - plant.col) <= 1
    ));
  }

  function update(dt) {
    if (!state) return;
    state.time += dt;
    state.screenShake = Math.max(0, (state.screenShake || 0) - dt * 28);
    if (!state.running || state.pausedByModal || state.pausedByUser || state.ended) return;

    const bdt = dt * state.speed;
    state.battleTime += bdt;

    const isTut = isTutorialStage();
    const isGrand = isGrandReviewStage();

    // 1. 檢查自然波次答題節點（一般關卡依時間節點；總複習依無盡換波時自動補給；教學關卡由步驟觸發）
    if (!isTut && !isGrand) {
      for (const cp of CHECKPOINTS) {
        if (!state.triggeredCheckpoints[cp.id] && state.battleTime >= cp.time) {
          state.triggeredCheckpoints[cp.id] = true;
          triggerQuizSequence(cp.count, cp.title);
          return;
        }
      }
    }

    // 2. 卡片冷卻
    let uiDirty = false;
    for (const k of Object.keys(state.cooldowns)) {
      if (state.cooldowns[k] > 0) {
        state.cooldowns[k] = Math.max(0, state.cooldowns[k] - bdt);
        uiDirty = true;
      }
    }

    // 3. 適度調低被動天降陽光（鼓勵主動答題拿靈石＋陽光）
    state.skySunTimer -= bdt;
    if (state.skySunTimer <= 0) {
      state.skySunTimer = 16;
      const r = Math.floor(Math.random() * Art.PERSP.rows);
      const fy = Art.rowFootY(r) - 24;
      const sp = Art.rowSpanAtY(fy);
      state.sunOrbs.push({
        id: Math.random(),
        x: sp.left + 60 + Math.random() * (sp.width - 120),
        y: 46,
        targetY: fy,
        val: 15,
        life: 10
      });
    }

    // 4. 波次出怪（一般關卡依劇本；總複習為無限混編波次；教學關卡由步驟發怪）
    if (isGrand) {
      const w = state.currentWave;
      const hpMult = w <= 3 ? 1 : 1 + (w - 3) * 0.18;
      const spdMult = w <= 3 ? (WAVE_SPEED_MULT[w] || 1.35) : Math.min(2.20, 1.75 + (w - 3) * 0.08);
      const spawnInterval = w === 1 ? 3.2 : (w === 2 ? 2.0 : Math.max(0.68, 1.35 - (w - 3) * 0.1));

      if (state.endlessWaveSpawned < state.endlessWaveTarget) {
        state.endlessSpawnTimer -= bdt;
        if (state.endlessSpawnTimer <= 0) {
          state.endlessSpawnTimer = spawnInterval * (0.85 + Math.random() * 0.3);
          const themeStageId = GRAND_REQUIRED_STAGES[Math.floor(Math.random() * GRAND_REQUIRED_STAGES.length)];
          const roll = Math.random();
          let mType = 'mist';
          if (w === 1) mType = roll < 0.78 ? 'mist' : 'hat';
          else if (w === 2) mType = roll < 0.35 ? 'mist' : (roll < 0.70 ? 'hat' : (roll < 0.92 ? 'pot' : 'brute'));
          else mType = roll < 0.18 ? 'mist' : (roll < 0.44 ? 'hat' : (roll < 0.74 ? 'pot' : 'brute'));
          const r = Math.floor(Math.random() * Art.PERSP.rows);
          spawnEnemy({ row: r, type: mType, wave: Math.min(3, w), themeStageId, hpMult, speedMultOverride: spdMult });
          state.endlessWaveSpawned += 1;
          uiDirty = true;
        }
      } else if (state.endlessWaveBossSpawned < state.endlessWaveBossTarget) {
        state.endlessBossTimer -= bdt;
        if (state.endlessBossTimer <= 0) {
          let bossStageId;
          let forcedTopRow;
          if (w === GRAND_MAX_WAVE) {
            if (!state.finalBossPlan || state.finalBossPlan.length < 6) {
              const shuffled = [...GRAND_REQUIRED_STAGES];
              for (let i = shuffled.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
              }
              state.finalBossPlan = shuffled;
            }
            const roundOffset = state.finalWaveRound === 2 ? 3 : 0;
            bossStageId = state.finalBossPlan[roundOffset + state.endlessWaveBossSpawned] || GRAND_REQUIRED_STAGES[0];
            const tripleLanes = state.finalWaveRound === 2 ? [0, 1, 3] : [0, 2, 3];
            forcedTopRow = tripleLanes[state.endlessWaveBossSpawned % 3];
          } else {
            const unusedThemes = GRAND_REQUIRED_STAGES.filter((id) => !state.endlessWaveThemesDone.includes(id));
            const pool = unusedThemes.length > 0 ? unusedThemes : GRAND_REQUIRED_STAGES;
            bossStageId = pool[Math.floor(Math.random() * pool.length)];
          }
          state.endlessWaveThemesDone.push(bossStageId);
          const bossProf = STAGE_PROFILES[bossStageId];
          const avoidTopRow = state.endlessUsedBossTopRows[state.endlessUsedBossTopRows.length - 1];
          const bossItem = { row: 2, type: 'captain', wave: 3, themeStageId: bossStageId, hpMult, speedMultOverride: spdMult, avoidTopRow, forcedTopRow };
          const spotText = spawnEnemy(bossItem);
          state.endlessUsedBossTopRows.push(bossItem._chosenTopRow);
          state.endlessWaveBossSpawned += 1;
          state.endlessBossTimer = (w === GRAND_MAX_WAVE) ? 0.35 : 2.8;

          if (w === GRAND_MAX_WAVE) {
            if (state.endlessWaveBossSpawned === 1) {
              showWaveBanner(`👑🔥 第 10 波（第 ${state.finalWaveRound} 輪）三魔王同時壓境！「${bossProf.bossName}」打頭陣從【${spotText}】現身！`);
            } else if (state.endlessWaveBossSpawned === 3) {
              showWaveBanner(`🚨 三魔王全員到齊！「${bossProf.bossName}」壓陣【${spotText}】，全力開火！`);
            }
          } else if (state.endlessWaveBossTarget >= 2 && state.endlessWaveBossSpawned === 1) {
            showWaveBanner(`👑 第 ${w} 波雙魔王警報第一彈！「${bossProf.bossName}」從右側【${spotText}】現身！`);
          } else if (state.endlessWaveBossTarget >= 2 && state.endlessWaveBossSpawned === 2) {
            showWaveBanner(`🔥 雙魔王第二彈齊發！「${bossProf.bossName}」也從右側【${spotText}】壓境！`);
          } else {
            showWaveBanner(`${bossProf.bossIcon} 第 ${w} 波魔王「${bossProf.bossName}」從右側【${spotText}】強勢登陸！`);
          }
          uiDirty = true;
        }
      } else if (state.enemies.length === 0) {
        if (w >= GRAND_MAX_WAVE) {
          if (state.finalWaveRound === 1) {
            // 第 10 波第 1 輪完勝 ➔ 進補給答題 ＋ 修復 1 條防線 ➔ 開啟第 2 輪剩餘 3 隻魔王！
            state.finalWaveRound = 2;
            state.endlessWaveSpawned = 0;
            state.endlessWaveTarget = 0;
            state.endlessWaveBossSpawned = 0;
            state.endlessWaveBossTarget = 3;
            state.endlessSpawnTimer = 3.6;
            state.endlessBossTimer = 3.6;
            state.endlessUsedBossTopRows = [];
            state.endlessWaveThemesDone = [];

            const spent = state.ferries.filter((f) => f.used && !f.active);
            if (spent.length > 0) {
              const pick = spent[Math.floor(Math.random() * spent.length)];
              const sp = Art.rowSpanAtY(pick.footY);
              pick.used = false;
              pick.x = sp.left - 34;
              pick.unitKey = GRAND_RESCUE_UNITS[Math.floor(Math.random() * GRAND_RESCUE_UNITS.length)];
              addFloatText(sp.left + 30, pick.footY - 30, '✨ 最終決戰修復救援車！', '#fde047');
            }

            state.pendingGrandWaveAnnounce = GRAND_MAX_WAVE;
            state.pendingGrandWaveRound = 2;
            uiDirty = true;
            triggerQuizSequence(2, '👑 第 10 波・最終第 2 輪決戰補給');
            return;
          }
          // 第 10 波兩輪皆全部守住 ➔ 正式破關勝利！
          endGame(true);
          return;
        }

        // 進入下一波（第 2 ~ 10 波）
        state.currentWave += 1;
        const nw = state.currentWave;
        state.finalWaveRound = 1;
        state.endlessWaveSpawned = 0;
        state.endlessWaveTarget = nw === 2 ? 22 : (nw === 3 ? 28 : Math.min(54, 24 + nw * 4));
        state.endlessWaveBossSpawned = 0;
        state.endlessWaveBossTarget = nw >= GRAND_MAX_WAVE ? 3 : (nw >= 4 ? 2 : 1);
        state.endlessSpawnTimer = 3.6;
        state.endlessBossTimer = nw >= GRAND_MAX_WAVE ? 0.35 : 1.8;
        state.endlessUsedBossTopRows = [];
        state.endlessWaveThemesDone = [];

        if (nw === GRAND_MAX_WAVE) {
          const shuffled = [...GRAND_REQUIRED_STAGES];
          for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
          }
          state.finalBossPlan = shuffled;
        }

        // 每逢第 3、5、7、9 波隨機恢復 1 條已用掉的防線救援載具
        if (nw >= 3 && nw % 2 === 1) {
          const spent = state.ferries.filter((f) => f.used && !f.active);
          if (spent.length > 0) {
            const pick = spent[Math.floor(Math.random() * spent.length)];
            const sp = Art.rowSpanAtY(pick.footY);
            pick.used = false;
            pick.x = sp.left - 34;
            pick.unitKey = GRAND_RESCUE_UNITS[Math.floor(Math.random() * GRAND_RESCUE_UNITS.length)];
            addFloatText(sp.left + 30, pick.footY - 30, '✨ 奇幻書頁修復救援車！', '#fde047');
          }
        }

        state.pendingGrandWaveAnnounce = nw;
        state.pendingGrandWaveRound = 1;
        uiDirty = true;
        triggerQuizSequence(2, `📖 第 ${nw} 波跨課總複習補給`);
        return;
      }
    } else if (!isTut) {
      while (
        state.spawnIndex < WAVE_SCRIPT.length &&
        state.battleTime >= WAVE_SCRIPT[state.spawnIndex].time
      ) {
        const item = WAVE_SCRIPT[state.spawnIndex];
        const prof = getStageProfile();
        if (item.wave > state.currentWave) state.currentWave = item.wave;
        const bossSpotText = spawnEnemy(item);
        if (item.banner) {
          const bannerMsg = item.type === 'captain'
            ? `${prof.bossIcon} 巨型 4 格 Boss「${prof.bossName}」從右側【${bossSpotText || '隨機路線'}】強勢登陸（會復活喔）！`
            : item.banner;
          showWaveBanner(bannerMsg);
        }
        state.spawnIndex += 1;
        uiDirty = true;
      }
    }

    // 5. 更新植物行為（含元素加速、合體雙效、鐵甲反傷）
    const feverMult = state.feverActive ? 1.2 : 1.0;

    for (let i = state.plants.length - 1; i >= 0; i--) {
      const p = state.plants[i];
      p.animScaleX += (1 - p.animScaleX) * Math.min(1, dt * 10);
      p.animScaleY += (1 - p.animScaleY) * Math.min(1, dt * 10);
      if (p.shootAnim > 0) p.shootAnim = Math.max(0, p.shootAnim - bdt * 4);
      if (p.glowTimer > 0) p.glowTimer = Math.max(0, p.glowTimer - bdt);

      const dScale = Art.depthScale(p.row);
      const isSaiyan = !!p.saiyan;
      const windHaste = hasWindBuff(p) ? 1.25 : 1.0;
      const saiyanHaste = hasSaiyanSunBuff(p) ? 1.35 : 1.0;
      const speedMult = windHaste * saiyanHaste * feverMult;
      const elems = p.elements && p.elements.length ? p.elements : (p.element ? [p.element] : []);
      const isGiant = isSaiyan || elems.length >= 3;
      const hasEarth = elems.includes('earth');

      // 太陽花或合體陽光機槍花產陽光（超級賽亞太陽神：一次掉 3 顆 +50☀️ 並提供相鄰 1.35 倍加速！）
      if (p.type === 'sunflower' || p.fusion === 'sun_pea') {
        p.sunTimer = (p.sunTimer !== undefined ? p.sunTimer : p.timer) - bdt * windHaste * saiyanHaste;
        if (p.sunTimer <= 0) {
          p.sunTimer = isSaiyan ? 7.8 : (isGiant ? 8.2 : (state.heroTier >= 2 ? 9.5 : 10.5));
          p.glowTimer = 0.95;
          const orbVal = isSaiyan ? 50 : (isGiant ? 35 : (p.fusion === 'sun_pea' ? 35 : (state.heroTier >= 3 ? 35 : (state.heroTier >= 2 ? 30 : 25))));
          const orbCount = isSaiyan ? 3 : (isGiant ? 2 : 1);
          for (let oi = 0; oi < orbCount; oi++) {
            const spread = isSaiyan ? (oi - 1) * 20 : (oi === 0 ? -10 : 14);
            state.sunOrbs.push({
              id: Math.random(),
              x: p.x + spread + (Math.random() * 12 - 6),
              y: p.footY - 56 * dScale,
              targetY: p.footY - 14,
              val: orbVal,
              life: 11
            });
          }
        }
      }

      // 鐵甲堅果或土元素回血（超級賽亞黃金神盾 28/s、三系巨化 16/s）
      if (p.type === 'egg' && (state.heroTier >= 3 || hasEarth || isGiant || p.fusion === 'wall_bomb') && p.hp < p.maxHp) {
        p.hp = Math.min(p.maxHp, p.hp + (isSaiyan ? 28 : (isGiant ? 16 : (hasEarth ? 10 : 6))) * bdt);
      }

      // 射手與合體陽光機槍花攻擊（超級賽亞人支援🔥元氣彈 / ⚡龜派氣功必殺技！）
      if (p.type === 'pea' || p.type === 'ice' || p.fusion === 'sun_pea') {
        const hasTarget = state.enemies.some((e) => (e.rows ? e.rows.includes(p.row) : e.row === p.row) && e.x > p.x - (e.isBoss ? 70 : 10));
        const hasNearTarget = hasTarget || (isSaiyan && p.type === 'pea' && state.enemies.some((e) => {
          const nearRow = e.rows ? e.rows.some((er) => Math.abs(er - p.row) <= 1) : Math.abs(e.row - p.row) <= 1;
          return nearRow && e.x > p.x - 40;
        }));

        // 超級賽亞碗豆：定期蓄力拋出「🔥 元氣彈」大範圍炸裂！
        if (isSaiyan && (p.type === 'pea' || p.fusion === 'sun_pea')) {
          if (p.spiritCharging) {
            p.spiritCharge = Math.min(1, (p.spiritCharge || 0) + (bdt * speedMult) / 0.72);
            p.animScaleX = 1 + Math.sin(state.time * 28) * 0.04;
            p.animScaleY = 1 - Math.sin(state.time * 28) * 0.04;
            if (p.spiritCharge >= 1) {
              p.spiritCharging = false;
              p.spiritCharge = 0;
              p.ultTimer = 6.8;
              p.animScaleX = 0.88;
              p.animScaleY = 1.16;

              const cands = state.enemies.filter((e) => {
                const nearRow = e.rows ? e.rows.some((er) => Math.abs(er - p.row) <= 1) : Math.abs(e.row - p.row) <= 1;
                return nearRow && e.x > p.x - 30;
              });
              const pickTarget = cands.find((e) => e.row === p.row) || cands[0];
              const targetRow = pickTarget ? (pickTarget.rows ? p.row : pickTarget.row) : p.row;
              const fyTarget = Art.rowFootY(targetRow) - 8;
              const spTarget = Art.rowSpanAtY(fyTarget);
              const tx = pickTarget
                ? Math.max(spTarget.left + 110, Math.min(spTarget.right - 16, pickTarget.x + 12))
                : spTarget.left + spTarget.width * 0.65;

              window.gameAudio.playWave();
              state.spiritBombs.push({
                startX: p.x + 8,
                startY: p.footY - 145 * dScale,
                targetX: tx,
                targetY: fyTarget,
                row: targetRow,
                t: 0,
                dmg: Math.round(520 * feverMult)
              });
              addFloatText(p.x, p.footY - 115 * dScale, '🔥 元氣彈發射!', '#7dd3fc');
            }
          } else {
            p.ultTimer = Math.max(0, (p.ultTimer || 0) - bdt * speedMult);
            if (p.ultTimer <= 0 && hasNearTarget) {
              p.spiritCharging = true;
              p.spiritCharge = 0.02;
              window.gameAudio.playSelect();
            }
          }
        }

        // 超級賽亞寒冰：定期聚能發出全排貫穿「⚡ 龜派氣功」！
        if (isSaiyan && p.type === 'ice') {
          if (p.kameCharging) {
            p.kameCharge = Math.min(1, (p.kameCharge || 0) + (bdt * speedMult) / 0.65);
            p.animScaleX = 1 + Math.sin(state.time * 32) * 0.045;
            p.animScaleY = 1 - Math.sin(state.time * 32) * 0.045;
            if (p.kameCharge >= 1) {
              p.kameCharging = false;
              p.kameCharge = 0;
              p.ultTimer = 6.2;
              p.shootAnim = 1;
              state.screenShake = Math.max(state.screenShake || 0, 8);
              window.gameAudio.playShock();
              window.gameAudio.playWave();
              state.kameBeams.push({
                x: p.x + 54 * dScale,
                y: p.footY - 56 * dScale,
                endX: W + 30,
                row: p.row,
                p: 0,
                dmg: Math.round(460 * feverMult),
                hitSet: new Set()
              });
              addFloatText(p.x + 20, p.footY - 112 * dScale, '⚡ 龜派氣功!!', '#7dd3fc');
            }
          } else {
            p.ultTimer = Math.max(0, (p.ultTimer || 0) - bdt * speedMult);
            if (p.ultTimer <= 0 && hasTarget) {
              p.kameCharging = true;
              p.kameCharge = 0.02;
              window.gameAudio.playSelect();
            }
          }
        }

        p.timer -= bdt * speedMult;
        if (hasTarget && p.timer <= 0 && !p.spiritCharging && !p.kameCharging) {
          const baseCd = p.fusion === 'sun_pea' ? 0.95 : (p.type === 'ice' ? 1.32 : 1.12);
          p.timer = baseCd * (state.heroTier >= 2 ? 0.82 : 1) * (isSaiyan ? 0.65 : (isGiant ? 0.75 : 1));
          p.shootAnim = 1;
          p.animScaleX = 0.86;
          p.animScaleY = 1.14;
          const elemCounts = {};
          elems.forEach((id) => { elemCounts[id] = (elemCounts[id] || 0) + 1; });
          const dmgBoost = (state.heroTier >= 2 ? 1.25 : 1.0) * feverMult * (isSaiyan ? 1.75 : (isGiant ? 1.45 : (p.elemLv >= 2 ? 1.2 : 1.0)));
          const baseDmg = Math.round((p.type === 'ice' ? 26 : 28) * dmgBoost);
          const bulletY = p.footY - 38 * dScale;
          const e1 = elems[0] || null;
          const e2 = elems[1] || null;
          const e3 = elems[2] || null;
          const e4 = elems[3] || null;

          const spawnBullet = (offsetX, dmgScale, elemId) => {
            const stackCnt = elemId ? (elemCounts[elemId] || 1) : 1;
            const masteryMult = 1 + (stackCnt - 1) * 0.15;
            const pierce = elemId === 'water' ? ((isGiant ? 5 : (p.elemLv >= 2 ? 4 : 3)) + (stackCnt - 1)) : 1;
            state.bullets.push({
              row: p.row,
              x: p.x + offsetX * dScale,
              y: bulletY,
              vx: elemId === 'wind' ? 420 : (elemId === 'water' ? 440 : 380),
              dmg: Math.round(baseDmg * dmgScale * masteryMult),
              ice: p.type === 'ice',
              elem: elemId,
              elemLv: p.elemLv || 0,
              stackCnt,
              giant: isGiant,
              pierceLeft: pierce,
              hitSet: new Set(),
              hero: state.heroTier >= 2 || isGiant
            });
          };

          spawnBullet(28, 1, e1);
          if (e4) {
            spawnBullet(14, 0.92, e2);
            spawnBullet(0, 0.88, e3);
            spawnBullet(-16, 0.82, e4);
          } else if (e3) {
            spawnBullet(10, 0.92, e2);
            spawnBullet(-8, 0.88, e3);
            if (state.heroTier >= 3 || p.fusion === 'sun_pea') {
              spawnBullet(-22, 0.72, e1);
            }
          } else if (e2) {
            spawnBullet(6, 0.92, e2);
            if (state.heroTier >= 3 || p.fusion === 'sun_pea') {
              spawnBullet(-10, 0.72, e1);
            }
          } else if (state.heroTier >= 3 || p.fusion === 'sun_pea') {
            spawnBullet(8, 0.78, e1);
          }
          window.gameAudio.playShoot(p.type === 'ice', e1);
        }
      } else if (p.type === 'orange') {
        p.fuseProgress += bdt / 0.85;
        if (p.fuseProgress >= 1) {
          window.gameAudio.playBoom();
          addParticles(p.x, p.footY - 40, '#fb923c', 24);
          addParticles(p.x, p.footY - 40, '#fde047', 16);
          addFloatText(p.x, p.footY - 65, '夕陽大爆發!', '#fde047');
          for (let j = state.enemies.length - 1; j >= 0; j--) {
            const e = state.enemies[j];
            const inRow = e.rows ? e.rows.some((er) => Math.abs(er - p.row) <= 1) : Math.abs(e.row - p.row) <= 1;
            if (inRow && Math.abs(e.x - p.x) <= (e.isBoss ? 250 : 200)) {
              e.hp -= 440;
              e.hitFlash = 0.2;
              if (e.hp <= 0) handleEnemyZeroHp(j);
            }
          }
          state.plants.splice(i, 1);
          uiDirty = true;
        }
      }
    }

    // 6. 更新子彈與元素反應（💧水+⚡雷感電、🪨土破甲、🌪️風吹退）
    for (let i = state.bullets.length - 1; i >= 0; i--) {
      const b = state.bullets[i];
      b.x += b.vx * bdt;
      if (b.x > W + 40) {
        state.bullets.splice(i, 1);
        continue;
      }

      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        const hitRow = e.rows ? e.rows.includes(b.row) : e.row === b.row;
        const hitW = e.isBoss ? 86 : 30;
        if (!hitRow || b.hitSet.has(e.id) || Math.abs(e.x - b.x) >= hitW) continue;

        b.hitSet.add(e.id);
        let finalDmg = b.dmg;

        // 🪨 土元素：丟石頭對路障/鐵桶/巨力水手/船長重甲 +65% 破甲傷害（重複疊加每多一顆再 +20%）
        const bStack = b.stackCnt || 1;
        if (b.elem === 'earth' && (e.type === 'hat' || e.type === 'pot' || e.type === 'brute' || e.type === 'captain')) {
          finalDmg = Math.round(finalDmg * (1.65 + (bStack - 1) * 0.20));
          addFloatText(e.x, e.footY - 76, '🪨石塊破甲!', '#fb923c');
        }

        // 💧 水元素：濕潤減速
        if (b.elem === 'water') {
          e.wetTimer = 4.8;
        }
        if (b.ice) {
          e.slowTimer = 3.2;
        }

        // ⚡ 雷元素：連鎖跳電 ＋ 若目標濕潤觸發「⚡💧感電」（Boss 半霸體免疫定身但吃雙倍傷害！）
        if (b.elem === 'lightning') {
          const isWet = e.wetTimer > 0 || e.slowTimer > 0;
          if (isWet) {
            finalDmg *= 2;
            if (!e.isBoss) {
              e.stunTimer = Math.max(e.stunTimer, 1.0);
              addFloatText(e.x, e.footY - 82, '⚡💧感電!', '#fde047');
            } else {
              addFloatText(e.x, e.footY - 126, '🛡️霸體抗暈 ⚡×2!', '#fde047');
            }
            window.gameAudio.playShock();
          }
          // 跳躍最多 2 隻（Lv2 跳 3 隻，巨化跳 4 隻，重複疊加每顆再 +1 隻）附近敵人
          const maxChain = (b.giant ? 4 : (b.elemLv >= 2 ? 3 : 2)) + (bStack - 1);
          let chained = 0;
          for (let k = state.enemies.length - 1; k >= 0 && chained < maxChain; k--) {
            const other = state.enemies[k];
            if (other.id === e.id) continue;
            if (Math.hypot(other.x - e.x, other.footY - e.footY) <= 230) {
              chained += 1;
              state.arcs.push({
                x1: e.x, y1: e.footY - 45,
                x2: other.x, y2: other.footY - 45,
                life: 0.24,
                color: isWet ? '#38bdf8' : '#fef08a'
              });
              other.hp -= Math.round(finalDmg * 0.65);
              other.hitFlash = 0.14;
              if (other.hp <= 0) handleEnemyZeroHp(k);
            }
          }
        }

        // 🌪️ 風元素：龍捲風機率把一般敵人吹退 1 格（Boss 半霸體完全免疫擊退；重複疊加機率提高！）
        const windChance = (b.giant ? 0.65 : (b.elemLv >= 2 ? 0.55 : 0.36)) + (bStack - 1) * 0.12;
        if (b.elem === 'wind' && Math.random() < windChance) {
          if (e.isBoss) {
            if (Math.random() < 0.25) {
              addFloatText(e.x, e.footY - 116, '🛡️半霸體免疫擊退!', '#fca5a5');
            }
          } else {
            const maxR = Art.rowSpanAtY(e.footY).right + 20;
            e.x = Math.min(maxR, e.x + 58);
            addFloatText(e.x, e.footY - 76, '🌪️龍捲吹退!', '#4ade80');
          }
        }

        e.hp -= finalDmg;
        e.hitFlash = 0.12;
        window.gameAudio.playHit(e.type === 'pot' && e.hp > e.maxHp * 0.4);
        addParticles(b.x, b.y, b.ice || b.elem === 'water' ? '#7dd3fc' : (b.elem === 'earth' ? '#d97706' : '#86efac'), 6);

        if (e.hp <= 0) {
          const curIdx = state.enemies.indexOf(e);
          if (curIdx !== -1) handleEnemyZeroHp(curIdx);
          uiDirty = true;
        }

        b.pierceLeft -= 1;
        if (b.pierceLeft <= 0) {
          state.bullets.splice(i, 1);
          break;
        }
      }
    }

    // 6b. 更新超級賽亞人「元氣彈」、「元氣爆発」與「龜派氣功光波」
    for (let i = state.spiritBombs.length - 1; i >= 0; i--) {
      const sb = state.spiritBombs[i];
      sb.t += bdt / 0.68;
      if (sb.t >= 1) {
        state.spiritExplosions.push({ x: sb.targetX, y: sb.targetY, row: sb.row, p: 0 });
        state.spiritBombs.splice(i, 1);
        state.screenShake = Math.max(state.screenShake || 0, 12);
        window.gameAudio.playBoom();
        window.gameAudio.playShock();
        addParticles(sb.targetX, sb.targetY - 24, '#38bdf8', 26);
        addParticles(sb.targetX, sb.targetY - 24, '#fde047', 20);
        addFloatText(sb.targetX, sb.targetY - 96, '💥 元氣彈大爆炸!!', '#fde047');

        for (let j = state.enemies.length - 1; j >= 0; j--) {
          const e = state.enemies[j];
          const inRow = e.rows ? e.rows.some((er) => Math.abs(er - sb.row) <= 1) : Math.abs(e.row - sb.row) <= 1;
          if (!inRow || Math.abs(e.x - sb.targetX) > (e.isBoss ? 235 : 190)) continue;
          e.hp -= sb.dmg;
          e.hitFlash = 0.34;
          if (!e.isBoss) {
            e.stunTimer = Math.max(e.stunTimer, 1.2);
            const maxR = Art.rowSpanAtY(e.footY).right + 20;
            e.x = Math.min(maxR, e.x + 56);
          }
          if (e.hp <= 0) handleEnemyZeroHp(j);
        }
        uiDirty = true;
      }
    }

    for (let i = state.spiritExplosions.length - 1; i >= 0; i--) {
      state.spiritExplosions[i].p += bdt / 0.72;
      if (state.spiritExplosions[i].p >= 1) state.spiritExplosions.splice(i, 1);
    }

    for (let i = state.kameBeams.length - 1; i >= 0; i--) {
      const beam = state.kameBeams[i];
      beam.p += bdt / 0.88;
      const reachRatio = Math.min(1, beam.p / 0.14);
      const curEnd = beam.x + (beam.endX - beam.x) * reachRatio;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        const hitRow = e.rows ? e.rows.includes(beam.row) : e.row === beam.row;
        if (!hitRow || beam.hitSet.has(e.id)) continue;
        if (e.x >= beam.x - 40 && e.x <= curEnd) {
          beam.hitSet.add(e.id);
          e.hp -= beam.dmg;
          e.hitFlash = 0.28;
          e.slowTimer = Math.max(e.slowTimer, 4.5);
          e.wetTimer = Math.max(e.wetTimer, 4.5);
          if (!e.isBoss) {
            const maxR = Art.rowSpanAtY(e.footY).right + 20;
            e.x = Math.min(maxR, e.x + 66);
          }
          addParticles(e.x, e.footY - 40, '#7dd3fc', 10);
          if (e.hp <= 0) handleEnemyZeroHp(j);
          uiDirty = true;
        }
      }
      if (beam.p >= 1) state.kameBeams.splice(i, 1);
    }

    // 7. 更新敵人移動、啃食與防禦反傷／爆裂盾（含超級賽亞黃金震波反傷）
    for (let i = state.enemies.length - 1; i >= 0; i--) {
      const e = state.enemies[i];
      if (!e) continue;
      if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - bdt);
      if (e.reviveAnim > 0) e.reviveAnim = Math.max(0, e.reviveAnim - bdt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - bdt);
      if (e.wetTimer > 0) e.wetTimer = Math.max(0, e.wetTimer - bdt);
      if (e.arriveDelay > 0) {
        e.arriveDelay = Math.max(0, e.arriveDelay - bdt);
        continue;
      }
      if (!e.isBoss && e.stunTimer > 0) {
        e.stunTimer = Math.max(0, e.stunTimer - bdt);
        continue;
      }

      const blocking = state.plants.find((p) => {
        const sameRow = e.rows ? e.rows.includes(p.row) : p.row === e.row;
        const frontDist = e.isBoss ? 92 : (e.type === 'brute' ? 62 : 46);
        const backDist = e.isBoss ? -60 : -14;
        return sameRow && p.type !== 'orange' && e.x - p.x < frontDist && e.x - p.x > backDist;
      });
      if (blocking) {
        blocking.hp -= e.dps * bdt;
        // 🪨 土元素反傷／爆裂盾／超級賽亞黃金震波反傷（賽亞神盾 90/s＋震暈擊退）
        const isGiantPlant = (blocking.elements?.length || 0) >= 3;
        const bHasEarth = blocking.elements?.includes('earth') || blocking.element === 'earth';
        if (blocking.saiyan && blocking.type === 'egg') {
          e.hp -= 90 * bdt;
          e.hitFlash = Math.max(e.hitFlash, 0.08);
          if (!e.isBoss && (!e.saiyanShieldCd || e.saiyanShieldCd <= 0)) {
            e.saiyanShieldCd = 1.6;
            e.stunTimer = Math.max(e.stunTimer, 0.35);
            e.x += 14;
            addFloatText(e.x, e.footY - 72, '🛡️黃金震波!', '#fde047');
          }
          if (e.hp <= 0) {
            handleEnemyZeroHp(i);
            uiDirty = true;
            continue;
          }
        } else if (bHasEarth || blocking.fusion === 'wall_bomb') {
          const reflectDps = isGiantPlant ? 48 : (blocking.fusion === 'wall_bomb' ? 35 : (blocking.elemLv >= 2 ? 32 : 24));
          e.hp -= reflectDps * bdt;
          if (e.hp <= 0) {
            handleEnemyZeroHp(i);
            uiDirty = true;
            continue;
          }
        }
        if (e.saiyanShieldCd > 0) e.saiyanShieldCd = Math.max(0, e.saiyanShieldCd - bdt);
        if (blocking.hp <= 0) {
          const idx = state.plants.indexOf(blocking);
          if (idx !== -1) state.plants.splice(idx, 1);
          addParticles(blocking.x, blocking.footY - 30, '#fca5a5', 10);
          // 💥 爆裂重甲堅果亡語大爆破！
          if (blocking.fusion === 'wall_bomb') {
            window.gameAudio.playBoom();
            addParticles(blocking.x, blocking.footY - 36, '#fb923c', 28);
            addFloatText(blocking.x, blocking.footY - 72, '💥 爆盾復仇大炸裂!', '#fb923c');
            for (let j = state.enemies.length - 1; j >= 0; j--) {
              const target = state.enemies[j];
              const hitRow = target.rows ? target.rows.some((tr) => Math.abs(tr - blocking.row) <= 1) : Math.abs(target.row - blocking.row) <= 1;
              if (hitRow && Math.abs(target.x - blocking.x) <= 220) {
                target.hp -= 440;
                if (target.hp <= 0) handleEnemyZeroHp(j);
              }
            }
          }
        }
      } else {
        const slowed = e.slowTimer > 0 || e.wetTimer > 0;
        const slowMult = e.isBoss ? 0.80 : 0.54;
        const spd = slowed ? e.speed * slowMult : e.speed;
        e.x -= spd * bdt;
      }

      const rowLeft = Art.rowSpanAtY(e.footY).left;
      if (e.x <= rowLeft - 14) {
        const ferryRow = (e.rows && e.rows.find((r) => state.ferries[r] && !state.ferries[r].used)) ?? e.row;
        const ferry = state.ferries[ferryRow];
        const prof = getStageProfile();
        if (!ferry.used) {
          ferry.used = true;
          ferry.active = true;
          window.gameAudio.playFerry();
          addFloatText(ferry.x + 28, e.footY - 40, `${prof.rescueIcon} ${prof.rescueName}出動！`, '#38bdf8');
        } else if (!ferry.active && e.x <= rowLeft - 56) {
          if (!state.rescueUsed) {
            state.rescueUsed = true;
            triggerQuizSequence(2, '💖 防線急救復活戰', true);
            return;
          }
          endGame(false);
          return;
        }
      }
    }

    // 8. 渡輪／古火炮掃除（一般怪物直接擊退；巨型 4 格 Boss 會硬吃 850 傷害並被衝退！）
    state.ferries.forEach((f) => {
      if (!f.active) return;
      const prof = getStageProfile();
      f.x += 540 * bdt;
      for (let j = state.enemies.length - 1; j >= 0; j--) {
        const e = state.enemies[j];
        const hitRow = e.rows ? e.rows.includes(f.row) : e.row === f.row;
        const hitW = e.isBoss ? 90 : 46;
        if (hitRow && Math.abs(e.x - f.x) < hitW) {
          if (e.isBoss && !f.bossHitIds?.has(e.id)) {
            if (!f.bossHitIds) f.bossHitIds = new Set();
            f.bossHitIds.add(e.id);
            e.hp -= 850;
            e.x += 90;
            e.hitFlash = 0.25;
            addFloatText(e.x, e.footY - 120, `${prof.rescueIcon} 重創 Boss -850!`, '#38bdf8');
            if (e.hp <= 0) handleEnemyZeroHp(j);
          } else if (!e.isBoss) {
            handleEnemyZeroHp(j);
          }
          uiDirty = true;
        }
      }
      if (f.x > W + 60) {
        f.active = false;
        f.bossHitIds = null;
      }
    });

    // 9. 陽光球、電弧與粒子
    for (let i = state.sunOrbs.length - 1; i >= 0; i--) {
      const orb = state.sunOrbs[i];
      if (orb.y < orb.targetY) orb.y = Math.min(orb.targetY, orb.y + 72 * bdt);
      else {
        orb.life -= bdt;
        if (orb.life <= 0) state.sunOrbs.splice(i, 1);
      }
    }
    for (let i = state.arcs.length - 1; i >= 0; i--) {
      state.arcs[i].life -= dt;
      if (state.arcs[i].life <= 0) state.arcs.splice(i, 1);
    }
    for (let i = state.particles.length - 1; i >= 0; i--) {
      const pt = state.particles[i];
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      if (pt.life <= 0) state.particles.splice(i, 1);
    }
    for (let i = state.floats.length - 1; i >= 0; i--) {
      const fl = state.floats[i];
      fl.y -= 28 * dt;
      fl.life -= dt;
      if (fl.life <= 0) state.floats.splice(i, 1);
    }

    // 10. 勝利判定（總複習為純生存無盡模式，不於波間結束）
    if (isTut) {
      if (state.tutorialStep === 8 && state.tutorialWaveSpawned && state.enemies.length === 0) {
        endGame(true);
        return;
      }
    } else if (!isGrand && state.spawnIndex >= WAVE_SCRIPT.length && state.enemies.length === 0) {
      endGame(true);
      return;
    }

    if (uiDirty) updateUI();
  }

  function handleEnemyZeroHp(idx) {
    const e = state.enemies[idx];
    if (!e) return;
    if (e.isBoss && !e.revivedOnce) {
      e.revivedOnce = true;
      e.enraged = true;
      const revHp = Math.round(ENEMY_TYPES.captain.reviveHp * (e.hpMult || 1));
      e.hp = revHp;
      e.maxHp = revHp;
      e.reviveAnim = 1.4;
      e.speed *= 1.6;
      e.dps = Math.round(e.dps * 1.6);
      e.stunTimer = 0;
      const maxR = Art.rowSpanAtY(e.footY).right + 40;
      e.x = Math.min(maxR, e.x + 28);
      window.gameAudio.playWave();
      window.gameAudio.playShock();
      addParticles(e.x, e.footY - 80, '#ef4444', 36);
      addParticles(e.x, e.footY - 80, '#fde047', 24);
      addFloatText(e.x, e.footY - 140, '🔥 狂暴復活！1.6 倍極速推進！', '#fde047');
      showWaveBanner(`🔥 ${e.name}狂暴復活！進入紅光 1.6 倍速壓境狀態（半霸體全開）！`);
      updateUI();
      return;
    }
    defeatEnemy(idx);
  }

  function defeatEnemy(idx) {
    const e = state.enemies.splice(idx, 1)[0];
    if (!e) return;
    state.defeatedCount += 1;
    addParticles(e.x, e.footY - 40, '#c4b5fd', 12);
    addFloatText(e.x, e.footY - 68, '擊退!', '#fef08a');
  }

  function endGame(victory) {
    state.ended = true;
    state.running = false;
    state.pausedByModal = true;

    const isTut = isTutorialStage();
    const isGrand = isGrandReviewStage();
    const prof = getStageProfile();
    const acc = state.quizAsked > 0 ? Math.round((state.quizCorrect / state.quizAsked) * 100) : 100;

    let stars;
    let isClear = victory;
    if (isGrand) {
      const w = state.currentWave || 1;
      const kills = state.defeatedCount || 0;
      if (victory) {
        stars = acc >= 80 ? 3 : 2;
        isClear = true;
        window.gameAudio.playVictory();
      } else {
        stars = w >= 6 ? 2 : (w >= 3 ? 1 : 0);
        isClear = false;
        window.gameAudio.playDefeat();
      }
      try {
        const progData = loadProgress();
        const prev = progData.final_review || { stars: 0, bestAcc: 0, bestWave: 0, bestDefeated: 0, cleared: false };
        progData.final_review = {
          stars: Math.max(prev.stars || 0, stars),
          bestAcc: Math.max(prev.bestAcc || 0, acc),
          bestWave: Math.max(prev.bestWave || 0, w),
          bestDefeated: Math.max(prev.bestDefeated || 0, kills),
          cleared: !!(prev.cleared || victory)
        };
        saveProgressMap(progData);
      } catch (_) {}
    } else {
      if (victory) window.gameAudio.playVictory();
      else window.gameAudio.playDefeat();
      stars = !victory ? 0 : (isTut ? 3 : (acc >= 85 && state.quizAsked >= 12 ? 3 : (acc >= 65 ? 2 : 1)));
      if (victory) saveStageProgress(prof.stageId, stars, acc);
    }

    clearTutorialSpotlights();
    tutorialCoachEl?.classList.remove('open');

    if (!isTut && window.QuizBackend) {
      window.QuizBackend.logSession({
        sessionId: state.sessionId,
        stageId: prof.stageId,
        lessonCode: prof.lessonCode,
        victory: isClear,
        stars,
        correctCount: state.quizCorrect,
        totalQuestions: state.quizAsked,
        accuracy: acc,
        defeatedCount: state.defeatedCount,
        durationSec: Math.round(state.battleTime || 0)
      });
    }

    if (btnTutorialNextStageEl) {
      btnTutorialNextStageEl.style.display = (isTut && victory) ? 'inline-flex' : 'none';
    }

    if (isGrand) {
      if (victory) {
        document.getElementById('resultBadge').textContent = '🎉 總複習全破・制霸十波！';
        document.getElementById('resultStars').textContent = '⭐'.repeat(stars);
        document.getElementById('resultTitle').textContent = '太傳奇了！你守住全部 10 波並擊敗第 10 波雙輪六大魔王聯軍！';
        document.getElementById('resultDesc').textContent = stars >= 3
          ? `本場橫跨第 7～12 課共完成 ${state.quizAsked} 題（正確率 ${acc}%），完美拿下三星全破榮譽！`
          : `本場共完成 ${state.quizAsked} 題（正確率 ${acc}%）！已成功全破，下次把答題正確率衝到 80% 以上即可拿滿三星！`;
      } else {
        const roundLabel = (state.currentWave === GRAND_MAX_WAVE && state.finalWaveRound === 2) ? ' 波（最終第 2 輪）' : ' 波';
        document.getElementById('resultBadge').textContent = stars >= 1 ? '🛡️ 雖敗猶榮・戰績紀錄！' : '📖 總複習十波試煉再接再厲！';
        document.getElementById('resultStars').textContent = stars >= 1 ? '⭐'.repeat(stars) : '挺進第 3 波即可先拿 ⭐';
        document.getElementById('resultTitle').textContent = `守護止步於第 ${state.currentWave}${roundLabel}・共擊退 ${state.defeatedCount} 隻怪物！`;
        document.getElementById('resultDesc').textContent = `本場橫跨第 7～12 課刷題 ${state.quizAsked} 題（正確率 ${acc}%）！第 10 波兩輪皆守住就能正式全破喔！`;
      }
    } else {
      document.getElementById('resultBadge').textContent = isTut
        ? (victory ? '🎓 新手訓練畢業！' : '💪 再練習一下')
        : (victory ? '🎉 闖關成功！' : '💪 差一點點！');
      document.getElementById('resultStars').textContent = victory ? '⭐'.repeat(stars) : '繼續加油';
      document.getElementById('resultTitle').textContent = isTut && victory
        ? '太厲害了！你已經學會架設砲塔、3 顆巨化與 5 顆超級賽亞人變身了！'
        : (victory
          ? `太棒了！你成功守護了${prof.fortName}並擊退${prof.bossName}！`
          : `敵人衝進${prof.fortName}了，再試一次一定沒問題！`);
      document.getElementById('resultDesc').textContent = isTut && victory
        ? '點擊下方「🚀 立即挑戰第 1 關《淡水小鎮》！」就可以正式開始國語冒險囉！'
        : (victory
          ? `本場共完成 ${state.quizAsked} 題${prof.lessonCode}《${prof.title}》複習！`
          : prof.loseTip);
    }
    document.getElementById('statCorrect').textContent = `${state.quizCorrect} / ${state.quizAsked}`;
    document.getElementById('statAccuracy').textContent = `${acc}%`;
    document.getElementById('statDefeated').textContent = `${state.defeatedCount}`;

    const wrongBox = document.getElementById('wrongReviewBox');
    const lockHintEl = document.getElementById('resultLockHint');
    const btnResultMapEl = document.getElementById('btnResultMap');
    const btnReplayEl = document.getElementById('btnReplay');
    const setResultActionLock = (locked, reviewedCnt = 0, totalCnt = 0) => {
      [btnResultMapEl, btnReplayEl, btnTutorialNextStageEl].forEach((btn) => {
        if (btn) btn.disabled = locked;
      });
      if (!lockHintEl) return;
      if (totalCnt <= 0) {
        lockHintEl.style.display = 'none';
        return;
      }
      lockHintEl.style.display = 'block';
      if (locked) {
        const left = Math.max(0, totalCnt - reviewedCnt);
        lockHintEl.className = 'result-lock-hint';
        lockHintEl.textContent = `🔒 請先逐題看過並勾選上方錯題小複習（還差 ${left} 題），勾完後才能回地圖或再玩一次喔！`;
      } else {
        lockHintEl.className = 'result-lock-hint is-done';
        lockHintEl.textContent = '🎉 錯題已全部複習完畢！現在可以點選下方「回冒險地圖」或「再玩一次」囉！';
      }
    };

    if (state.wrongLog.length === 0) {
      wrongBox.innerHTML = `<div class="quiz-feedback show is-ok">🌟 本次作答完全零失誤，超強的《${prof.title}》小專家！</div>`;
      setResultActionLock(false, 0, 0);
    } else {
      const totalWrong = state.wrongLog.length;
      wrongBox.innerHTML = `
        <div class="wrong-review-head">
          <p class="wrong-review-title">📝 錯題小複習（共 ${totalWrong} 題，請逐題看過並打勾）：</p>
          <span class="wrong-progress-pill" id="wrongProgressPill">已複習 0 / ${totalWrong} 題</span>
        </div>
        <div class="wrong-list">
          ${state.wrongLog.map((w, idx) => `
            <label class="wrong-item" data-wrong-idx="${idx}">
              <span class="wrong-check-wrap">
                <input type="checkbox" class="wrong-check" data-wrong-idx="${idx}" aria-label="已複習第 ${idx + 1} 題錯題">
                <span class="wrong-check-tag">未讀</span>
              </span>
              <div class="wrong-body">
                <div><b>第 ${idx + 1} 題：</b>${w.prompt}</div>
                <div><strong>正確答案：${w.correctText}</strong></div>
                <div>${w.explanation}</div>
              </div>
            </label>
          `).join('')}
        </div>
      `;

      const pillEl = document.getElementById('wrongProgressPill');
      const checkboxes = Array.from(wrongBox.querySelectorAll('.wrong-check'));
      setResultActionLock(true, 0, totalWrong);

      checkboxes.forEach((cb) => {
        cb.addEventListener('change', () => {
          const card = cb.closest('.wrong-item');
          const tag = card?.querySelector('.wrong-check-tag');
          card?.classList.toggle('reviewed', cb.checked);
          if (tag) tag.textContent = cb.checked ? '已看' : '未讀';

          const reviewedCount = checkboxes.filter((box) => box.checked).length;
          const allDone = reviewedCount >= totalWrong;
          if (pillEl) {
            pillEl.textContent = allDone ? `✅ 已全部複習 (${reviewedCount}/${totalWrong})` : `已複習 ${reviewedCount} / ${totalWrong} 題`;
            pillEl.classList.toggle('is-done', allDone);
          }
          if (allDone) window.gameAudio.playCorrect();
          else window.gameAudio.playSelect();
          setResultActionLock(!allDone, reviewedCount, totalWrong);
        });
      });
    }
    updateUI();
    resultModal.classList.add('open');
  }

  // ===== Render Loop =====
  function render() {
    if (!state || battleView.classList.contains('view-hidden')) return;
    ctx.clearRect(0, 0, W, H);
    const sid = currentStage?.id || 'lesson7';
    const bgOpts = isGrandReviewStage()
      ? { cycleStageId: GRAND_REQUIRED_STAGES[(Math.max(1, state.currentWave || 1) - 1) % GRAND_REQUIRED_STAGES.length] }
      : null;
    ctx.save();
    if (state.screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * state.screenShake, (Math.random() - 0.5) * state.screenShake * 0.7);
    }
    Art.drawBackground(ctx, W, H, state.time, sid, bgOpts);

    // 新手訓練營畫布引導格／目標砲塔發光圈
    if (isTutorialStage() && state.running) {
      const pulse = 0.55 + Math.sin(state.time * 7) * 0.35;
      const guideCells = [];
      if (state.tutorialStep === 1) {
        guideCells.push({ r: 2, c: 1, label: '👇 點這格種豌豆砲手!' });
      } else if (state.tutorialStep === 2) {
        guideCells.push({ r: 2, c: 0, label: '👇 點這格種太陽花!' });
      } else if (state.tutorialStep === 3) {
        guideCells.push({ r: 2, c: 4, label: '👇 點這格種堅果盾牌!' });
      } else if (state.tutorialStep === 8) {
        if (!state.plants.some((p) => p.type === 'ice')) {
          guideCells.push({ r: 1, c: 1, label: '👇 點這格種寒冰射手!' });
        } else if (!state.tutorialCherryUsed && state.enemies.length > 0) {
          const e0 = state.enemies[0];
          const ec = Art.findCell(e0.x, e0.footY - 12);
          guideCells.push({ r: ec ? ec.r : 1, c: ec ? ec.c : 5, label: '💥 放這格炸飛敵人!' });
        }
      }
      guideCells.forEach((gc) => {
        if (state.plants.some((p) => p.row === gc.r && p.col === gc.c)) return;
        const q = Art.cellQuad(gc.r, gc.c);
        ctx.save();
        ctx.strokeStyle = `rgba(253, 224, 71, ${pulse})`;
        ctx.fillStyle = `rgba(250, 204, 21, ${pulse * 0.28})`;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(q.tl.x + 3, q.tl.y + 3);
        ctx.lineTo(q.tr.x - 3, q.tr.y + 3);
        ctx.lineTo(q.br.x - 3, q.br.y - 3);
        ctx.lineTo(q.bl.x + 3, q.bl.y - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        const cx = (q.tl.x + q.tr.x + q.bl.x + q.br.x) * 0.25;
        const cy = (q.tl.y + q.bl.y) * 0.5;
        ctx.font = 'bold 13px "Microsoft JhengHei", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fffbeb';
        ctx.strokeStyle = 'rgba(0,0,0,0.85)';
        ctx.lineWidth = 3;
        ctx.strokeText(gc.label, cx, cy);
        ctx.fillText(gc.label, cx, cy);
        ctx.restore();
      });

      if (state.tutorialStep === 5 || state.tutorialStep === 6 || state.tutorialStep === 7) {
        const tp = state.plants.find((p) => p.id === state.tutorialTargetPlantId)
          || state.plants.find((p) => p.type === 'pea')
          || state.plants.find((p) => p.type !== 'orange');
        if (tp) {
          const q = Art.cellQuad(tp.row, tp.col);
          ctx.save();
          ctx.strokeStyle = state.tutorialStep === 7 ? `rgba(253, 224, 71, ${pulse})` : `rgba(56, 189, 248, ${pulse})`;
          ctx.lineWidth = 4.5;
          ctx.beginPath();
          ctx.moveTo(q.tl.x + 4, q.tl.y + 4);
          ctx.lineTo(q.tr.x - 4, q.tr.y + 4);
          ctx.lineTo(q.br.x - 4, q.br.y - 4);
          ctx.lineTo(q.bl.x + 4, q.bl.y - 4);
          ctx.closePath();
          ctx.stroke();
          ctx.restore();
        }
      }
    }

    // 格子高亮預覽（含附魔／合體提示！）
    if (state.hoverCell) {
      const { r, c } = state.hoverCell;
      const existing = state.plants.find((p) => p.row === r && p.col === c);
      let highlightColor = null;
      let fillAlpha = null;

      if (state.selectedStoneIdx !== null && existing && existing.type !== 'orange') {
        const ed = window.ELEMENT_DEFS[state.stones[state.selectedStoneIdx]];
        highlightColor = ed.color;
        fillAlpha = 'rgba(255, 255, 255, 0.25)';
      } else if (state.shovelMode && existing) {
        highlightColor = '#fb923c';
        fillAlpha = 'rgba(251, 146, 60, 0.25)';
      } else if (state.selectedCard) {
        if (existing && !existing.fusion && getFusionResult(existing.type, state.selectedCard)) {
          highlightColor = '#f472b6';
          fillAlpha = 'rgba(244, 114, 182, 0.32)';
        } else if (!existing) {
          highlightColor = '#fde047';
          fillAlpha = 'rgba(253, 224, 71, 0.26)';
        }
      }

      if (highlightColor) {
        const q = Art.cellQuad(r, c);
        ctx.save();
        ctx.strokeStyle = highlightColor;
        ctx.fillStyle = fillAlpha;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(q.tl.x + 3, q.tl.y + 3);
        ctx.lineTo(q.tr.x - 3, q.tr.y + 3);
        ctx.lineTo(q.br.x - 3, q.br.y - 3);
        ctx.lineTo(q.bl.x + 3, q.bl.y - 3);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }

    for (let r = 0; r < Art.PERSP.rows; r++) {
      const f = state.ferries[r];
      if (f && (!f.used || f.active)) {
        Art.drawFerry(ctx, f.x, f.footY, r, f.active, state.time, sid, f.unitKey);
      }

      const rowEntities = [];
      state.plants.forEach((p) => {
        if (p.row === r) rowEntities.push({ kind: 'plant', obj: p });
      });
      state.enemies.forEach((e) => {
        if (e.row === r) rowEntities.push({ kind: 'enemy', obj: e });
      });
      rowEntities.sort((a, b) => a.obj.x - b.obj.x);

      rowEntities.forEach((ent) => {
        if (ent.kind === 'plant') Art.drawPlant(ctx, ent.obj, state.time, state.heroTier, state.feverActive);
        else Art.drawEnemy(ctx, ent.obj, state.time);
      });

      state.bullets.forEach((b) => {
        if (b.row === r) Art.drawBullet(ctx, b, state.time);
      });
    }

    state.spiritBombs.forEach((sb) => Art.drawSpiritBomb(ctx, sb, state.time));
    state.spiritExplosions.forEach((exp) => Art.drawSpiritExplosion(ctx, exp, state.time));
    state.kameBeams.forEach((beam) => Art.drawKamehameha(ctx, beam, state.time));
    state.arcs.forEach((arc) => Art.drawLightningArc(ctx, arc));
    state.sunOrbs.forEach((orb) => Art.drawSunOrb(ctx, orb, state.time));

    state.particles.forEach((pt) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life * 2);
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    state.floats.forEach((fl) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, fl.life);
      ctx.font = 'bold 18px "Microsoft JhengHei", sans-serif';
      ctx.textAlign = 'center';
      ctx.strokeStyle = 'rgba(0,0,0,0.75)';
      ctx.lineWidth = 4;
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    });
    ctx.restore();
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.05, (ts - lastFrame) / 1000);
    lastFrame = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Boot
  updateStudentBadges();
  renderNotes();
  renderWorldMap();
  if (window.QuizBackend && window.QuizBackend.syncCurrentStudent) {
    window.QuizBackend.syncCurrentStudent().then((res) => {
      if (res && res.status === 'success') {
        if (res.progress) applyCloudProgress(res.progress);
        updateStudentBadges();
        renderWorldMap();
      }
    }).catch(() => {});
  }
  applyPortraitZoomLayout();
  Art.preloadImages(
    (done, total) => {
      if (preloadStatusText) preloadStatusText.textContent = `⏳ 角色圖鑑載入中 (${done}/${total})…`;
      btnStartGame.textContent = `⏳ 角色圖鑑載入中 (${done}/${total})…`;
    },
    () => {
      if (preloadStatusText) preloadStatusText.textContent = '✅ 角色圖鑑與 2D HD 場景已就緒！點擊第 1～2 關即可開戰';
      btnStartGame.disabled = false;
      btnStartGame.textContent = getStageProfile().introStartBtn;
      if (state) refreshSeedPortraits();
    }
  );
  requestAnimationFrame(loop);
})();
