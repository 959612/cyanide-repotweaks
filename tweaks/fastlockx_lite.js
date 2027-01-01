// FastLockX Lite (Yan 版) - 面容 ID 成功后自动进入桌面，免上滑
// 适配 iOS 27.0.1。原理与 Cyanide 内置版相同（RemoteCall 原语），
// 优化点：只在锁屏可见时工作、不唤醒屏幕、已认证才发解锁请求，
// 减少无效重试和耗电。Cyanide 需保持后台运行；注销后需重新启用。
// @param: slider | interval | 重试间隔(秒) | 0.5 | 0.3-2.0
(() => {
  var intervalMs = 500;
  try {
    var v = r_pref_num("interval");
    if (v && v >= 0.3 && v <= 2.0) intervalMs = Math.round(v * 1000);
  } catch (e) {}

  function ok(p) { return p && p !== "0x0" && p !== 0; }
  function boolMsg(obj, sel) {
    if (!ok(obj) || !r_responds(obj, sel)) return false;
    return r_msg2_main(obj, sel) ? true : false;
  }
  function manager() {
    var cls = r_class("SBLockScreenManager");
    if (!ok(cls) || !r_responds(cls, "sharedInstance")) return null;
    return r_msg2(cls, "sharedInstance");
  }
  function isAuthenticated(mgr) {
    var targets = [];
    try { targets.push(r_msg2_main(mgr, "userAuthController")); } catch (e) {}
    try { targets.push(r_msg2_main(mgr, "biometricAuthenticationCoordinator")); } catch (e) {}
    try { targets.push(r_msg2_main(mgr, "coverSheetViewController")); } catch (e) {}
    for (var i = 0; i < targets.length; i++) {
      if (boolMsg(targets[i], "isAuthenticated")) return true;
    }
    return false;
  }
  function unlockOptions() {
    var dictCls = r_class("NSMutableDictionary");
    var numCls = r_class("NSNumber");
    if (!ok(dictCls) || !ok(numCls)) return null;
    var dict = r_msg2(dictCls, "dictionary");
    var yes = r_msg2(numCls, "numberWithBool:", 1);
    var key = r_nsstr("SBUIUnlockOptionsSimulateSwipeToUnlock");
    r_msg2(dict, "setObject:forKey:", yes, key);
    r_msg2(key, "release");
    return dict;
  }
  function dismissCoverSheet() {
    var cls = r_class("SBCoverSheetPresentationManager");
    if (!ok(cls)) return;
    var mgr = null;
    var sels = ["sharedInstanceForMainDisplayIfExists",
                "sharedInstanceForMainDisplay", "sharedInstance"];
    for (var i = 0; i < sels.length && !ok(mgr); i++) {
      if (r_responds(cls, sels[i])) mgr = r_msg2_main(cls, sels[i]);
    }
    if (ok(mgr) && boolMsg(mgr, "isPresented") &&
        r_responds(mgr, "setCoverSheetPresented:animated:withCompletion:")) {
      r_msg2_main(mgr, "setCoverSheetPresented:animated:withCompletion:", 0, 1, 0);
    }
  }

  var lastRetry = 0;
  var logged = false;
  function tick() {
    try {
      var mgr = manager();
      if (!ok(mgr)) return;
      if (!boolMsg(mgr, "isUILocked")) return;
      if (!boolMsg(mgr, "isLockScreenVisible")) return;

      if (isAuthenticated(mgr)) {
        if (r_responds(mgr, "unlockUIFromSource:withOptions:")) {
          var opts = unlockOptions();
          if (ok(opts)) r_msg2_main(mgr, "unlockUIFromSource:withOptions:", 17, opts);
        }
        dismissCoverSheet();
        if (!logged) { logged = true; log("FastLockX Lite: authenticated, unlocking"); }
        return;
      }

      var now = Date.now();
      if (now - lastRetry < 1000) return;
      lastRetry = now;
      var coord = null;
      try { coord = r_msg2_main(mgr, "biometricAuthenticationCoordinator"); } catch (e) {}
      if (ok(coord) && r_responds(mgr, "biometricAuthenticationCoordinator:requestsUnlockWithIntent:")) {
        r_msg2_main(mgr, "biometricAuthenticationCoordinator:requestsUnlockWithIntent:", coord, 3);
      } else if (r_responds(mgr, "_attemptUnlockWithPasscode:mesa:finishUIUnlock:")) {
        r_msg2_main(mgr, "_attemptUnlockWithPasscode:mesa:finishUIUnlock:", 0, 1, 1);
      } else if (r_responds(mgr, "attemptUnlockWithMesa")) {
        r_msg2_main(mgr, "attemptUnlockWithMesa");
      }
    } catch (e) {
      log("FastLockX Lite error: " + e);
    }
  }

  log("FastLockX Lite (Yan) started, interval=" + intervalMs + "ms");
  setInterval(tick, intervalMs);
})();
