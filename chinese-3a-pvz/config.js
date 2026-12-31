/**
 * 康軒三上國語大作戰 - 雲端後臺設定檔
 *
 * 使用方式：
 * 1. 依照 SETUP_BACKEND.md 或教師後臺 (teacher.html) 內的教學，建立 Google 試算表並部署 google_apps_script.js。
 * 2. 將取得的 Google Apps Script 網頁應用程式網址（結尾為 /exec）貼入下方 cloudApiUrl。
 * 3. 若暫時留空 ""，系統會自動啟用「本機瀏覽器紀錄模式」，仍可正常體驗學生登入、逐題記錄與教師分析後臺！
 */
window.CHINESE_PVZ_CONFIG = {
  cloudApiUrl: "https://script.google.com/macros/s/AKfycbxD3QWBhASyFyO-GBTz1RihQmYmWNkfKOhEO6mFyVj6Cc_lMrcgQUayCp_1VbYSTlVXKA/exec"
};
