// ============================================================================
// 翰林六上國語大作戰 - Google Apps Script 雲端學生紀錄與教師分析後端 (Code.gs)
// ============================================================================
// 💡 部署步驟（5 分鐘免伺服器上線）：
// 1. 建立一份新的 Google 試算表 → 點選上方選單「擴充功能」→「Apps Script」
// 2. 將本檔案所有程式碼完整複製貼上覆蓋 Code.gs 後按儲存（Ctrl+S）
// 3. 設定教師管理密碼（推薦使用「指令碼屬性」，切勿將真實密碼上傳至公開 GitHub）：
//    左側齒輪「專案設定」→「指令碼屬性」→ 新增屬性：
//    屬性名稱：TEACHER_PWD   |   值：您自訂的教師管理密碼（例如 myClass301）
// 4. 點選右上角「部署」→「新增部署作業」→ 類型選「網頁應用程式」：
//    - 執行身分：我
//    - 誰可以存取：所有人
// 5. 複製部署後的網址（.../exec），貼到 config.js 的 cloudApiUrl 或直接於 teacher.html 儲存即可！
// ============================================================================

const SPREADSHEET_ID = ''; // 綁定於 Google 試算表時留空即可自動取得
const DEFAULT_TEACHER_PWD = 'CHANGE_ME'; // 若未設指令碼屬性 TEACHER_PWD，可暫改此處（請勿公開密碼）

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = params.action || 'ping';

    if (action === 'ping') {
      const sheets = ensureSheets_();
      return createJson_({
        status: 'success',
        message: '翰林六上國語大作戰雲端後臺連線正常！',
        sheetName: sheets.ss.getName(),
        pwdConfigured: isTeacherPwdConfigured_()
      });
    }

    return createJson_({
      status: 'error',
      message: '不支援的 GET 動作：' + action
    });
  } catch (err) {
    return createJson_({
      status: 'error',
      message: err && err.message ? err.message : String(err)
    });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return createJson_({ status: 'error', message: '無效的請求內容' });
    }
    const payload = JSON.parse(e.postData.contents);
    const action = payload.action;

    const lock = LockService.getScriptLock();
    try {
      lock.waitLock(30000);
    } catch (lockErr) {
      return createJson_({ status: 'error', message: '伺服器目前忙線中，請稍後再試' });
    }

    try {
      if (action === 'studentAuth') {
        return createJson_(handleStudentAuth_(payload));
      }

      if (action === 'logAnswer') {
        return createJson_(handleLogAnswer_(payload));
      }

      if (action === 'logSession') {
        return createJson_(handleLogSession_(payload));
      }

      // ===== 以下為教師後臺專用操作，必須通過教師管理密碼驗證 =====
      const teacherAuth = checkTeacherPwd_(payload.teacherPwd);
      if (!teacherAuth.ok) {
        return createJson_({
          status: 'error',
          code: teacherAuth.code,
          message: teacherAuth.message
        });
      }

      if (action === 'verifyTeacher' || action === 'getAnalytics') {
        return createJson_(handleGetAnalytics_());
      }

      if (action === 'resetStudentPwd') {
        return createJson_(handleResetStudentPwd_(payload));
      }

      return createJson_({ status: 'error', message: '未知的操作類型：' + action });
    } finally {
      lock.releaseLock();
    }
  } catch (err) {
    return createJson_({
      status: 'error',
      message: err && err.message ? err.message : String(err)
    });
  }
}

// ===== 學生登入與首次自訂密碼綁定（含跨裝置雲端過關進度還原） =====
function getStudentProgressMap_(sheets, className, seat) {
  const sesRows = sheets.sessions.getDataRange().getValues().slice(1);
  const progress = {};
  sesRows.forEach((r) => {
    const rClass = String(r[2] || '').trim();
    const rSeat = String(r[3] || '').trim();
    if (rClass !== className || rSeat !== seat) return;
    const stageId = String(r[4] || '').trim();
    if (!stageId) return;
    const victory = String(r[5] || '').trim() === '通關';
    const stars = Number(r[6]) || 0;
    const acc = Number(r[9]) || 0;
    const defeated = Number(r[10]) || 0;
    const prev = progress[stageId] || { stars: 0, bestAcc: 0, cleared: false, bestDefeated: 0 };
    progress[stageId] = {
      stars: Math.max(prev.stars, stars),
      bestAcc: Math.max(prev.bestAcc, acc),
      cleared: !!(prev.cleared || victory),
      bestDefeated: Math.max(prev.bestDefeated, defeated)
    };
  });
  return progress;
}

function buildStudentAuthSuccess_(sheets, className, seat, mode, message, rowArr) {
  return {
    status: 'success',
    mode,
    message,
    student: {
      className,
      seat,
      totalAnswered: rowArr ? (Number(rowArr[5]) || 0) : 0,
      totalCorrect: rowArr ? (Number(rowArr[6]) || 0) : 0
    },
    progress: getStudentProgressMap_(sheets, className, seat)
  };
}

function handleStudentAuth_(payload) {
  const className = String(payload.className || '').trim();
  const seat = String(payload.seat || '').trim();
  const password = String(payload.password || '');

  if (!className || !seat || !password) {
    return { status: 'error', code: 'MISSING_FIELDS', message: '請完整輸入班級、座號與密碼！' };
  }

  const sheets = ensureSheets_();
  const stSheet = sheets.students;
  const rows = stSheet.getDataRange().getValues();
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  const pwdHash = hashPwd_(className, seat, password);

  for (let r = 1; r < rows.length; r++) {
    const rowClass = String(rows[r][0] || '').trim();
    const rowSeat = String(rows[r][1] || '').trim();
    if (rowClass === className && rowSeat === seat) {
      const storedHash = String(rows[r][2] || '').trim();
      if (!storedHash) {
        // 教師重設密碼後，允許學生再次自訂新密碼
        stSheet.getRange(r + 1, 3).setValue(pwdHash);
        stSheet.getRange(r + 1, 5).setValue(now);
        return buildStudentAuthSuccess_(sheets, className, seat, 'rebound', '密碼已重新綁定成功！', rows[r]);
      }
      if (storedHash !== pwdHash) {
        return {
          status: 'error',
          code: 'WRONG_PASSWORD',
          message: '密碼錯誤！若忘記密碼，請老師從教師後臺點選「重設密碼」。'
        };
      }
      stSheet.getRange(r + 1, 5).setValue(now);
      return buildStudentAuthSuccess_(sheets, className, seat, 'logged_in', '歡迎回來，登入成功！', rows[r]);
    }
  }

  // 首次登入自動建立名冊並綁定密碼
  stSheet.appendRow([className, seat, pwdHash, now, now, 0, 0]);
  return buildStudentAuthSuccess_(sheets, className, seat, 'registered', '首次登入成功！系統已為您記住這組專屬密碼。', null);
}

// ===== 逐題答題紀錄寫入 =====
function handleLogAnswer_(payload) {
  const className = String(payload.className || '').trim();
  const seat = String(payload.seat || '').trim();
  const password = String(payload.password || '');
  if (!className || !seat || !password) {
    return { status: 'error', message: '缺少學生身分資訊' };
  }

  const sheets = ensureSheets_();
  const stSheet = sheets.students;
  const rows = stSheet.getDataRange().getValues();
  const pwdHash = hashPwd_(className, seat, password);

  let foundRow = -1;
  for (let r = 1; r < rows.length; r++) {
    if (String(rows[r][0] || '').trim() === className && String(rows[r][1] || '').trim() === seat) {
      if (String(rows[r][2] || '').trim() !== pwdHash) {
        return { status: 'error', code: 'AUTH_MISMATCH', message: '密碼驗證失敗，未記錄此題' };
      }
      foundRow = r + 1;
      break;
    }
  }
  if (foundRow === -1) {
    return { status: 'error', message: '找不到該生帳號' };
  }

  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  const isCorrect = payload.isCorrect === true || payload.isCorrect === 'true';

  sheets.quizLogs.appendRow([
    now,
    String(payload.sessionId || ''),
    className,
    seat,
    String(payload.stageId || 'lesson7'),
    String(payload.lessonCode || ''),
    String(payload.questionId || ''),
    String(payload.category || ''),
    String(payload.prompt || ''),
    Number(payload.chosenIndex),
    String(payload.chosenText || ''),
    String(payload.correctText || ''),
    isCorrect ? 'O' : 'X',
    Number(payload.timeSpentSec || 0)
  ]);

  const prevAns = Number(stSheet.getRange(foundRow, 6).getValue()) || 0;
  const prevCor = Number(stSheet.getRange(foundRow, 7).getValue()) || 0;
  stSheet.getRange(foundRow, 5).setValue(now);
  stSheet.getRange(foundRow, 6).setValue(prevAns + 1);
  stSheet.getRange(foundRow, 7).setValue(prevCor + (isCorrect ? 1 : 0));

  return { status: 'success' };
}

// ===== 單場結束總結寫入 =====
function handleLogSession_(payload) {
  const className = String(payload.className || '').trim();
  const seat = String(payload.seat || '').trim();
  if (!className || !seat) {
    return { status: 'error', message: '缺少學生身分資訊' };
  }
  const sheets = ensureSheets_();
  const now = Utilities.formatDate(new Date(), 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  sheets.sessions.appendRow([
    now,
    String(payload.sessionId || ''),
    className,
    seat,
    String(payload.stageId || 'lesson7'),
    payload.victory ? '通關' : '失敗',
    Number(payload.stars || 0),
    Number(payload.correctCount || 0),
    Number(payload.totalQuestions || 0),
    Number(payload.accuracy || 0),
    Number(payload.defeatedCount || 0),
    Number(payload.durationSec || 0)
  ]);
  return { status: 'success' };
}

// ===== 教師後臺讀取全部統計與明細 =====
function handleGetAnalytics_() {
  const sheets = ensureSheets_();

  const stRows = sheets.students.getDataRange().getValues().slice(1);
  const students = stRows
    .filter((r) => String(r[0] || '').trim() !== '')
    .map((r) => ({
      className: String(r[0] || '').trim(),
      seat: String(r[1] || '').trim(),
      hasPassword: String(r[2] || '').trim() !== '',
      createdAt: formatCellDate_(r[3]),
      lastLoginAt: formatCellDate_(r[4]),
      totalAnswered: Number(r[5]) || 0,
      totalCorrect: Number(r[6]) || 0
    }));

  const logRows = sheets.quizLogs.getDataRange().getValues().slice(1);
  const quizLogs = logRows
    .filter((r) => String(r[2] || '').trim() !== '')
    .map((r) => ({
      timestamp: formatCellDate_(r[0]),
      sessionId: String(r[1] || ''),
      className: String(r[2] || '').trim(),
      seat: String(r[3] || '').trim(),
      stageId: String(r[4] || ''),
      lessonCode: String(r[5] || ''),
      questionId: String(r[6] || ''),
      category: String(r[7] || ''),
      prompt: String(r[8] || ''),
      chosenIndex: Number(r[9]),
      chosenText: String(r[10] || ''),
      correctText: String(r[11] || ''),
      isCorrect: String(r[12] || '') === 'O',
      timeSpentSec: Number(r[13]) || 0
    }));

  const sesRows = sheets.sessions.getDataRange().getValues().slice(1);
  const sessions = sesRows
    .filter((r) => String(r[2] || '').trim() !== '')
    .map((r) => ({
      timestamp: formatCellDate_(r[0]),
      sessionId: String(r[1] || ''),
      className: String(r[2] || '').trim(),
      seat: String(r[3] || '').trim(),
      stageId: String(r[4] || ''),
      victory: String(r[5] || '') === '通關',
      stars: Number(r[6]) || 0,
      correctCount: Number(r[7]) || 0,
      totalQuestions: Number(r[8]) || 0,
      accuracy: Number(r[9]) || 0,
      defeatedCount: Number(r[10]) || 0,
      durationSec: Number(r[11]) || 0
    }));

  return {
    status: 'success',
    students,
    quizLogs,
    sessions
  };
}

// ===== 教師重設特定學生密碼 =====
function handleResetStudentPwd_(payload) {
  const className = String(payload.className || '').trim();
  const seat = String(payload.seat || '').trim();
  const sheets = ensureSheets_();
  const rows = sheets.students.getDataRange().getValues();
  for (let r = 1; r < rows.length; r++) {
    if (String(rows[r][0] || '').trim() === className && String(rows[r][1] || '').trim() === seat) {
      sheets.students.getRange(r + 1, 3).setValue('');
      return { status: 'success', message: `已清空 ${className}班 ${seat}號 密碼，學生下次登入時可重新設定新密碼！` };
    }
  }
  return { status: 'error', message: '找不到該生資料' };
}

// ===== 工具函式 =====
function ensureSheets_() {
  let ss = null;
  if (SPREADSHEET_ID) {
    ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  } else {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  }
  if (!ss) {
    throw new Error('找不到綁定的 Google 試算表，請從 Google 試算表內的「擴充功能 → Apps Script」開啟部署。');
  }

  const students = getOrInitSheet_(ss, 'Students', [
    '班級', '座號', '密碼雜湊', '建立時間', '最後登入', '累積作答數', '累積答對數'
  ]);
  const quizLogs = getOrInitSheet_(ss, 'QuizLogs', [
    '作答時間', '場次ID', '班級', '座號', '關卡ID', '課別', '題號', '題型分類', '題目內容', '學生選號', '學生選項', '正確選項', '對錯', '耗時(秒)'
  ]);
  const sessions = getOrInitSheet_(ss, 'SessionResults', [
    '結算時間', '場次ID', '班級', '座號', '關卡ID', '勝負', '星數', '答對題數', '總題數', '正確率(%)', '擊退怪物數', '作戰秒數'
  ]);

  return { ss, students, quizLogs, sessions };
}

function getOrInitSheet_(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#fef3c7');
  }
  return sheet;
}

function hashPwd_(className, seat, password) {
  const raw = 'CH6APVZ::' + className + '::' + seat + '::' + password;
  const bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, raw, Utilities.Charset.UTF_8);
  return bytes.map((b) => ('0' + ((b + 256) % 256).toString(16)).slice(-2)).join('');
}

function getExpectedTeacherPwd_() {
  const prop = PropertiesService.getScriptProperties().getProperty('TEACHER_PWD');
  return String(prop || DEFAULT_TEACHER_PWD || '').trim();
}

function isTeacherPwdConfigured_() {
  const p = getExpectedTeacherPwd_();
  return p !== '' && p !== 'CHANGE_ME';
}

function checkTeacherPwd_(inputPwd) {
  const expected = getExpectedTeacherPwd_();
  if (!expected || expected === 'CHANGE_ME') {
    return {
      ok: false,
      code: 'PWD_NOT_CONFIGURED',
      message: '尚未設定教師管理密碼！請到 Apps Script 左側「專案設定 → 指令碼屬性」新增 TEACHER_PWD。'
    };
  }
  if (String(inputPwd || '').trim() !== expected) {
    return { ok: false, code: 'INVALID_TEACHER_PWD', message: '教師管理密碼錯誤！' };
  }
  return { ok: true };
}

function formatCellDate_(val) {
  if (!val) return '';
  if (val instanceof Date) {
    return Utilities.formatDate(val, 'Asia/Taipei', 'yyyy-MM-dd HH:mm:ss');
  }
  return String(val);
}

function createJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
