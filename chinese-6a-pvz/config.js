/**
 * 翰林六上國語大作戰 - 雲端後臺設定檔
 *
 * 使用方式：
 * 1. 本版本目前預設啟用「本機瀏覽器紀錄模式」，可直接測試學生登入、逐題記錄與教師分析後臺！
 * 2. 測試完成後，請依照 SETUP_BACKEND.md 或教師後臺 (teacher.html) 內的教學，
 *    建立獨立的六年級 Google 試算表並部署 google_apps_script.js。
 * 3. 將取得的 Google Apps Script 網頁應用程式網址（結尾為 /exec）貼入下方 cloudApiUrl 即可全班同步。
 */
window.CHINESE_PVZ_CONFIG = {
  cloudApiUrl: ""
};
