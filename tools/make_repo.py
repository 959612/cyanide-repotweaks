#!/usr/bin/env python3
"""Build repotweaks.json for Cyanide RepoTweaks Store.

Authoring: tweaks/<name>.json (metadata) + tweaks/<name>.js (script).
Metadata fields: id, name, description, version, author, symbol,
optional maxIOS / compatibilityNote / unsupportedMessage.
scriptURL is filled in from BASE_URL below.
"""
import json
from pathlib import Path

BASE_URL = "https://959612.github.io/cyanide-repotweaks"
ROOT = Path(__file__).resolve().parent.parent

def main():
    tweaks = []
    for meta_path in sorted((ROOT / "tweaks").glob("*.json")):
        meta = json.loads(meta_path.read_text(encoding="utf-8"))
        script = meta_path.with_suffix(".js")
        if not script.exists():
            raise SystemExit(f"missing script for {meta_path.name}: {script.name}")
        for field in ("id", "name", "description", "version", "author", "symbol"):
            if field not in meta:
                raise SystemExit(f"{meta_path.name}: missing field {field}")
        meta["scriptURL"] = f"{BASE_URL}/tweaks/{script.name}"
        tweaks.append(meta)
    repo = {
        "repoName": "Yan's Cyanide Repository",
        "author": "Yan",
        "tweaks": tweaks,
    }
    out = ROOT / "repotweaks.json"
    out.write_text(json.dumps(repo, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"built {out} with {len(tweaks)} tweak(s)")

if __name__ == "__main__":
    main()
