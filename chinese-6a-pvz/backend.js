/**
 * 翰林六上國語大作戰 - 雙軌雲端／本機學生認證與答題紀錄引擎
 *
 * 1. 若 config.js 或教師後臺已設定 Google Apps Script 網址 (/exec)，會自動將
 *    「學生班級/座號/密碼綁定、逐題作答明細、場次結算」同步寫入 Google 試算表。
 * 2. 若尚未部署雲端網址，則自動運作於瀏覽器 localStorage 本機資料庫，
 *    教師仍可在 teacher.html 立即檢視完整答題分析與重設學生密碼！
 */
window.QuizBackend = (() => {
  const DB_KEY = 'chinese_6a_pvz_db_v1';
  const AUTH_KEY = 'chinese_6a_pvz_current_student_v1';
  const OVERRIDE_URL_KEY = 'chinese_6a_pvz_gas_url_v1';
  const LOCAL_TEACHER_PWD_KEY = 'chinese_6a_pvz_local_teacher_pwd_v1';
  const QUEUE_KEY = 'chinese_6a_pvz_pending_queue_v1';
  const TEST_MODE_KEY = 'chinese_6a_pvz_test_mode_v1';

  function getCloudUrl() {
    try {
      const override = localStorage.getItem(OVERRIDE_URL_KEY);
      if (override && override.trim()) return override.trim();
    } catch {
      // ignore
    }
    return (window.CHINESE_PVZ_CONFIG && window.CHINESE_PVZ_CONFIG.cloudApiUrl || '').trim();
  }

  function setCustomCloudUrl(url) {
    try {
      const clean = String(url || '').trim();
      if (clean) localStorage.setItem(OVERRIDE_URL_KEY, clean);
      else localStorage.removeItem(OVERRIDE_URL_KEY);
    } catch {
      // ignore
    }
  }

  function isCloudEnabled() {
    return /^https:\/\/script\.google\.com\/macros\/s\/.+\/exec/i.test(getCloudUrl());
  }

  function readLocalDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          students: Array.isArray(parsed.students) ? parsed.students : [],
          quizLogs: Array.isArray(parsed.quizLogs) ? parsed.quizLogs : [],
          sessions: Array.isArray(parsed.sessions) ? parsed.sessions : []
        };
      }
    } catch {
      // ignore
    }
    return { students: [], quizLogs: [], sessions: [] };
  }

  function writeLocalDb(db) {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(db));
    } catch {
      // ignore
    }
  }

  function simpleHash(str) {
    // 輕量雜湊，避免本機測試明碼存放
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16);
  }

  function formatNow() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  async function postToGas(payload, timeoutMs = 25000) {
    const url = getCloudUrl();
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload),
        signal: controller.signal
      });
      clearTimeout(timer);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      clearTimeout(timer);
      throw err;
    }
  }

  function isTestMode() {
    try {
      return sessionStorage.getItem(TEST_MODE_KEY) === '1';
    } catch {
      return false;
    }
  }

  function setTestMode(enabled) {
    try {
      if (enabled) {
        sessionStorage.setItem(TEST_MODE_KEY, '1');
        setCurrentStudent(null);
      } else {
        sessionStorage.removeItem(TEST_MODE_KEY);
      }
    } catch {
      // ignore
    }
  }

  function isReadyToPlay() {
    return isTestMode() || !!getCurrentStudent();
  }

  function getCurrentStudent() {
    if (isTestMode()) return null;
    try {
      const raw = sessionStorage.getItem(AUTH_KEY) || localStorage.getItem(AUTH_KEY);
      if (!raw) return null;
      const st = JSON.parse(raw);
      return st && st.className && st.seat && st.password ? st : null;
    } catch {
      return null;
    }
  }

  function setCurrentStudent(student) {
    try {
      if (!student) {
        sessionStorage.removeItem(AUTH_KEY);
        localStorage.removeItem(AUTH_KEY);
      } else {
        sessionStorage.removeItem(TEST_MODE_KEY);
        const json = JSON.stringify(student);
        sessionStorage.setItem(AUTH_KEY, json);
        localStorage.setItem(AUTH_KEY, json);
        localStorage.setItem('chinese_6a_pvz_last_class_v1', student.className);
      }
    } catch {
      // ignore
    }
  }

  function getLastClassName() {
    try {
      return localStorage.getItem('chinese_6a_pvz_last_class_v1') || '';
    } catch {
      return '';
    }
  }

  function computeLocalProgress(db, className, seat) {
    const progress = {};
    (db.sessions || []).forEach((s) => {
      if (String(s.className || '').trim() !== className || String(s.seat || '').trim() !== seat) return;
      const stageId = String(s.stageId || '').trim();
      if (!stageId) return;
      const prev = progress[stageId] || { stars: 0, bestAcc: 0, cleared: false, bestDefeated: 0 };
      progress[stageId] = {
        stars: Math.max(prev.stars, Number(s.stars) || 0),
        bestAcc: Math.max(prev.bestAcc, Number(s.accuracy) || 0),
        cleared: !!(prev.cleared || s.victory),
        bestDefeated: Math.max(prev.bestDefeated, Number(s.defeatedCount) || 0)
      };
    });
    return progress;
  }

  // 學生登入（首次自訂綁定；已存在則驗證密碼，並回傳各關通關星數與進度）
  async function authenticateStudent(className, seat, password) {
    const cls = String(className || '').trim();
    const st = String(seat || '').trim();
    const pwd = String(password || '');
    if (!cls || !st || !pwd) {
      return { status: 'error', message: '請完整填寫班級、座號與密碼！' };
    }

    if (isCloudEnabled()) {
      const res = await postToGas({ action: 'studentAuth', className: cls, seat: st, password: pwd });
      if (res && res.status === 'success') {
        setCurrentStudent({ className: cls, seat: st, password: pwd });
      }
      return res;
    }

    // 本機資料庫驗證＋首次自訂綁定
    const db = readLocalDb();
    const pwdHash = simpleHash(`LOCAL::${cls}::${st}::${pwd}`);
    const now = formatNow();
    let existing = db.students.find((x) => x.className === cls && x.seat === st);

    if (existing) {
      if (!existing.pwdHash) {
        existing.pwdHash = pwdHash;
        existing.hasPassword = true;
        existing.lastLoginAt = now;
        writeLocalDb(db);
        setCurrentStudent({ className: cls, seat: st, password: pwd });
        return { status: 'success', mode: 'rebound', message: '密碼已重新綁定並登入成功！', student: existing, progress: computeLocalProgress(db, cls, st) };
      }
      if (existing.pwdHash !== pwdHash) {
        return { status: 'error', code: 'WRONG_PASSWORD', message: '密碼不正確！若忘記密碼，請老師於「教師後臺」重設密碼。' };
      }
      existing.lastLoginAt = now;
      writeLocalDb(db);
      setCurrentStudent({ className: cls, seat: st, password: pwd });
      return { status: 'success', mode: 'logged_in', message: '歡迎回來，登入成功！', student: existing, progress: computeLocalProgress(db, cls, st) };
    }

    const newSt = {
      className: cls,
      seat: st,
      pwdHash,
      hasPassword: true,
      createdAt: now,
      lastLoginAt: now,
      totalAnswered: 0,
      totalCorrect: 0
    };
    db.students.push(newSt);
    writeLocalDb(db);
    setCurrentStudent({ className: cls, seat: st, password: pwd });
    return { status: 'success', mode: 'registered', message: '首次登入成功！系統已記住您的專屬密碼。', student: newSt, progress: {} };
  }

  async function syncCurrentStudent() {
    if (isTestMode()) return null;
    const st = getCurrentStudent();
    if (!st || !st.className || !st.seat || !st.password) return null;
    await flushPendingQueue();
    return await authenticateStudent(st.className, st.seat, st.password);
  }

  function enqueuePending(payload) {
    try {
      const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      q.push(payload);
      localStorage.setItem(QUEUE_KEY, JSON.stringify(q.slice(-200)));
    } catch {
      // ignore
    }
  }

  async function flushPendingQueue() {
    if (!isCloudEnabled()) return;
    try {
      const q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
      if (!q.length) return;
      const remain = [];
      for (const item of q) {
        try {
          await postToGas(item, 15000);
        } catch {
          remain.push(item);
        }
      }
      localStorage.setItem(QUEUE_KEY, JSON.stringify(remain));
    } catch {
      // ignore
    }
  }

  // 逐題答題紀錄（測試模式不寫入）
  async function logAnswer(entry) {
    if (isTestMode()) return { status: 'skipped', testMode: true };
    const student = getCurrentStudent();
    if (!student) return { status: 'skipped' };

    const now = formatNow();
    const record = {
      timestamp: now,
      sessionId: entry.sessionId || '',
      className: student.className,
      seat: student.seat,
      stageId: entry.stageId || 'lesson7',
      lessonCode: entry.lessonCode || '第 7 課',
      questionId: entry.questionId || '',
      category: entry.category || '',
      prompt: entry.prompt || '',
      chosenIndex: Number(entry.chosenIndex),
      chosenText: entry.chosenText || '',
      correctText: entry.correctText || '',
      isCorrect: !!entry.isCorrect,
      timeSpentSec: Number(entry.timeSpentSec || 0)
    };

    // 同步留一份於本機紀錄（方便離線或即時查看）
    const db = readLocalDb();
    let stRow = db.students.find((x) => x.className === student.className && x.seat === student.seat);
    if (!stRow) {
      stRow = {
        className: student.className,
        seat: student.seat,
        pwdHash: simpleHash(`LOCAL::${student.className}::${student.seat}::${student.password}`),
        hasPassword: true,
        createdAt: now,
        lastLoginAt: now,
        totalAnswered: 0,
        totalCorrect: 0
      };
      db.students.push(stRow);
    }
    stRow.lastLoginAt = now;
    stRow.totalAnswered = (stRow.totalAnswered || 0) + 1;
    stRow.totalCorrect = (stRow.totalCorrect || 0) + (record.isCorrect ? 1 : 0);
    db.quizLogs.push(record);
    writeLocalDb(db);

    if (isCloudEnabled()) {
      const payload = {
        action: 'logAnswer',
        password: student.password,
        ...record
      };
      try {
        await flushPendingQueue();
        return await postToGas(payload);
      } catch (err) {
        enqueuePending(payload);
        return { status: 'queued', error: err.message };
      }
    }
    return { status: 'success', local: true };
  }

  // 單場結算紀錄（測試模式不寫入）
  async function logSession(summary) {
    if (isTestMode()) return { status: 'skipped', testMode: true };
    const student = getCurrentStudent();
    if (!student) return { status: 'skipped' };

    const now = formatNow();
    const record = {
      timestamp: now,
      sessionId: summary.sessionId || '',
      className: student.className,
      seat: student.seat,
      stageId: summary.stageId || 'lesson7',
      victory: !!summary.victory,
      stars: Number(summary.stars || 0),
      correctCount: Number(summary.correctCount || 0),
      totalQuestions: Number(summary.totalQuestions || 0),
      accuracy: Number(summary.accuracy || 0),
      defeatedCount: Number(summary.defeatedCount || 0),
      durationSec: Number(summary.durationSec || 0)
    };

    const db = readLocalDb();
    db.sessions.push(record);
    writeLocalDb(db);

    if (isCloudEnabled()) {
      const payload = { action: 'logSession', ...record };
      try {
        return await postToGas(payload);
      } catch (err) {
        enqueuePending(payload);
        return { status: 'queued', error: err.message };
      }
    }
    return { status: 'success', local: true };
  }

  // ===== 教師後臺 API =====
  function hasLocalTeacherPwd() {
    try {
      return !!localStorage.getItem(LOCAL_TEACHER_PWD_KEY);
    } catch {
      return false;
    }
  }

  function setLocalTeacherPwd(pwd) {
    localStorage.setItem(LOCAL_TEACHER_PWD_KEY, simpleHash(`TEACHER::${String(pwd).trim()}`));
  }

  async function verifyAndFetchAnalytics(teacherPwd) {
    if (isCloudEnabled()) {
      return await postToGas({ action: 'getAnalytics', teacherPwd });
    }
    const stored = localStorage.getItem(LOCAL_TEACHER_PWD_KEY);
    if (!stored) {
      return { status: 'error', code: 'NEED_LOCAL_INIT', message: '請先設定一組本機教師管理密碼' };
    }
    if (stored !== simpleHash(`TEACHER::${String(teacherPwd || '').trim()}`)) {
      return { status: 'error', code: 'INVALID_TEACHER_PWD', message: '教師管理密碼錯誤！' };
    }
    const db = readLocalDb();
    return {
      status: 'success',
      local: true,
      students: db.students.map((s) => ({ ...s, hasPassword: !!s.pwdHash })),
      quizLogs: db.quizLogs,
      sessions: db.sessions
    };
  }

  async function resetStudentPassword(teacherPwd, className, seat) {
    if (isCloudEnabled()) {
      return await postToGas({ action: 'resetStudentPwd', teacherPwd, className, seat });
    }
    const db = readLocalDb();
    const st = db.students.find((x) => x.className === className && x.seat === seat);
    if (!st) return { status: 'error', message: '找不到該生資料' };
    st.pwdHash = '';
    st.hasPassword = false;
    writeLocalDb(db);
    return { status: 'success', message: `已清空 ${className}班 ${seat}號 密碼，學生下次登入即可重新設定！` };
  }

  async function pingCloud(customUrl) {
    const url = customUrl || getCloudUrl();
    if (!url) return { status: 'error', message: '未填寫網址' };
    const res = await fetch(`${url}?action=ping&t=${Date.now()}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  }

  return {
    getCloudUrl,
    setCustomCloudUrl,
    isCloudEnabled,
    isTestMode,
    setTestMode,
    isReadyToPlay,
    getCurrentStudent,
    setCurrentStudent,
    getLastClassName,
    authenticateStudent,
    syncCurrentStudent,
    logAnswer,
    logSession,
    flushPendingQueue,
    hasLocalTeacherPwd,
    setLocalTeacherPwd,
    verifyAndFetchAnalytics,
    resetStudentPassword,
    pingCloud
  };
})();
