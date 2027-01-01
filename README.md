# Yan's Cyanide Repository

Cyanide (Terminus) JS 插件源，供 Cyanide 的 RepoTweaks Store 添加。

源地址：https://959612.github.io/cyanide-repotweaks/repotweaks.json

在 Cyanide 里打开 RepoTweaks Store / Sources，添加上面的地址即可。

## 发布新插件

1. 在 `tweaks/` 下新建 `<name>.js`（插件脚本，IIFE 包裹，可用 `@param` 声明设置项）
2. 新建 `<name>.json` 元数据：`id`（唯一，如 `com.yan.xxx`）、`name`、`description`、`version`、`author`、`symbol`（SF Symbol 名）
3. 运行 `python3 tools/make_repo.py` 生成 `repotweaks.json`
4. 推送到 GitHub，GitHub Pages 自动更新

更新插件时记得 bump `version`，否则用户收不到更新提示。

## JS API 速记

- `log(msg)` 打印日志
- `r_class(name)` / `r_sel(name)` / `r_nsstr(str)` / `r_msg2(target, sel, args...)` / `r_msg2_main(...)` / `r_responds(target, sel)`
- `r_pref_num/bool/str("key")` 读取 `@param` 设置
- `setInterval/setTimeout` 定时器
- 64 位指针是十六进制字符串
