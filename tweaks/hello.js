// Hello - Cyanide JS 插件示例
// @param: text | message | 日志内容 | Hello from Yan!
(() => {
  var msg = "Hello from Yan!";
  try { msg = r_pref_str("message") || msg; } catch (e) {}
  log(msg);
})();
