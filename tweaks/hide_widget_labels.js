// HideWidgetLabels for Cyanide - 只去掉主屏幕小组件底部的名称
// 不影响控制中心模块和普通 App 图标。无设置，启用就生效。
// 每 3 秒重新应用一次，新出现的小组件也会处理；注销/重启后恢复。
(() => {
  function isKind(obj, clsName) {
    if (!obj || obj === "0x0") return false;
    var cls = r_class(clsName);
    if (!cls || cls === "0x0") return false;
    return r_msg2(obj, "isKindOfClass:", cls) ? true : false;
  }

  function isControlCenter(iconView) {
    // 控制中心模块的图标视图/图标类名含 ControlCenter，位置为 controlCenter
    var ccClasses = [
      "ControlCenterUI.CCUIContentModuleContainerViewController",
      "CCUIContentModuleContainerView",
      "SBControlCenterIconView"
    ];
    for (var i = 0; i < ccClasses.length; i++) {
      if (isKind(iconView, ccClasses[i])) return true;
    }
    try {
      var loc = r_msg2(iconView, "location");
      if (loc && loc !== "0x0") {
        var cc = r_nsstr("controlCenter");
        var eq = r_msg2(loc, "isEqualToString:", cc);
        r_msg2(cc, "release");
        if (eq) return true;
      }
    } catch (e) {}
    return false;
  }

  function isWidget(iconView) {
    if (isControlCenter(iconView)) return false;
    if (isKind(iconView, "SBWidgetIconView")) return true;
    try {
      var icon = r_msg2(iconView, "icon");
      if (icon && icon !== "0x0" && isKind(icon, "SBWidgetIcon")) return true;
    } catch (e) {}
    return false;
  }

  function setOwnLabel(iconView, hidden) {
    try {
      var lv = r_msg2(iconView, "labelView");
      if (lv && lv !== "0x0") r_msg2_main(lv, "setHidden:", hidden ? 1 : 0);
    } catch (e) {}
  }

  var stats = { icons: 0, widgets: 0, cc: 0 };

  function walk(view, depth) {
    if (!view || view === "0x0" || depth > 40) return;
    if (isKind(view, "SBIconView")) {
      stats.icons++;
      if (isControlCenter(view)) { stats.cc++; setOwnLabel(view, false); }
      else if (isWidget(view)) { stats.widgets++; setOwnLabel(view, true); }
      return; // 不深入图标内部，避免误伤小组件内容
    }
    var subs = null;
    try { subs = r_msg2(view, "subviews"); } catch (e) {}
    if (!subs || subs === "0x0") return;
    var count = 0;
    try { count = r_msg2(subs, "count"); } catch (e) {}
    for (var i = 0; i < count; i++) {
      var sub = null;
      try { sub = r_msg2(subs, "objectAtIndex:", i); } catch (e) {}
      if (sub) walk(sub, depth + 1);
    }
  }

  var logged = false;
  function apply() {
    stats = { icons: 0, widgets: 0, cc: 0 };
    try {
      var app = r_msg2(r_class("UIApplication"), "sharedApplication");
      var windows = r_msg2(app, "windows");
      var count = windows ? r_msg2(windows, "count") : 0;
      for (var i = 0; i < count; i++) {
        walk(r_msg2(windows, "objectAtIndex:", i), 0);
      }
    } catch (e) {
      log("HideWidgetLabels error: " + e);
    }
    if (!logged) {
      logged = true;
      log("HideWidgetLabels: icons=" + stats.icons +
          " widgets=" + stats.widgets + " controlCenter=" + stats.cc);
    }
  }

  apply();
  setInterval(apply, 3000);
})();
