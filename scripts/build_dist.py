"""
Script đóng gói & tự động quản lý phiên bản cho Sinhhocthuvi-KNTT:
1. Tính mã hash SHA-256 rút gọn (10 ký tự) cho từng file CSS/JS cục bộ và tự động cập nhật ?v=<hash> trong index.html.
2. Sinh mã phiên bản tổng hợp (YYYYMMDD-<hash8>) và ghi đồng bộ vào window.__APP_BUILD_VERSION__ (trong index.html) lẫn file version.json.
3. Tạo bản 1 file HTML duy nhất chạy offline: dist/sinhhocthuvi-kntt-ban-chinh-thuc.html
4. Tạo file nén web triển khai GitHub Pages / Netlify: dist/sinhhocthuvi-kntt-web.zip (kèm version.json & netlify.toml).
"""
from datetime import datetime, timezone, timedelta
import hashlib
import json
from pathlib import Path
import re
import zipfile


ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
HTML_IN = ROOT / "index.html"
VERSION_JSON_OUT = ROOT / "version.json"
HTML_OUT = DIST_DIR / "sinhhocthuvi-kntt-ban-chinh-thuc.html"
ZIP_OUT = DIST_DIR / "sinhhocthuvi-kntt-web.zip"


def strip_query(path_str: str) -> str:
    return path_str.split("?", 1)[0].split("#", 1)[0].strip()


def is_external_url(url_str: str) -> bool:
    return bool(re.match(r"^(https?:)?//", url_str.strip(), flags=re.IGNORECASE))


def file_short_hash(path: Path, length: int = 10) -> str:
    data = path.read_bytes()
    return hashlib.sha256(data).hexdigest()[:length]


def stamp_asset_versions_and_manifest() -> tuple[str, str]:
    """Tự động cập nhật ?v=<hash> cho toàn bộ CSS/JS nội bộ, đồng bộ window.__APP_BUILD_VERSION__ & ghi version.json."""
    html = HTML_IN.read_text(encoding="utf-8")
    asset_hashes: dict[str, str] = {}

    def bump_css(match: re.Match) -> str:
        raw_href = match.group(1)
        if is_external_url(raw_href):
            return match.group(0)
        rel_path = strip_query(raw_href)
        css_file = ROOT / rel_path
        if not css_file.is_file():
            raise FileNotFoundError(f"Không tìm thấy CSS: {css_file}")
        h = file_short_hash(css_file, 10)
        asset_hashes[rel_path] = h
        return f'<link rel="stylesheet" href="{rel_path}?v={h}" />'

    def bump_js(match: re.Match) -> str:
        raw_src = match.group(1)
        if is_external_url(raw_src):
            return match.group(0)
        rel_path = strip_query(raw_src)
        js_file = ROOT / rel_path
        if not js_file.is_file():
            raise FileNotFoundError(f"Không tìm thấy JS: {js_file}")
        h = file_short_hash(js_file, 10)
        asset_hashes[rel_path] = h
        return f'<script src="{rel_path}?v={h}"></script>'

    html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>',
        bump_css,
        html,
    )
    html = re.sub(
        r'<script\s+src="([^"]+)"\s*>\s*</script>',
        bump_js,
        html,
    )

    # Tính overall hash ổn định dựa trên nội dung index.html (bỏ qua dòng version cũ) + tất cả asset hashes
    normalized_html = re.sub(
        r'window\.__APP_BUILD_VERSION__\s*=\s*"[^"]*"\s*;',
        'window.__APP_BUILD_VERSION__ = "__VER__";',
        html,
    )
    overall_hasher = hashlib.sha256()
    overall_hasher.update(normalized_html.encode("utf-8"))
    for k in sorted(asset_hashes):
        overall_hasher.update(f"{k}:{asset_hashes[k]}|".encode("utf-8"))
    overall_hash = overall_hasher.hexdigest()[:8]

    tz_vn = timezone(timedelta(hours=7))
    now_vn = datetime.now(tz_vn)
    date_tag = now_vn.strftime("%Y%m%d")

    # Giữ nguyên ngày cũ nếu overall_hash không thay đổi (idempotent)
    prev_version = None
    if VERSION_JSON_OUT.is_file():
        try:
            prev_data = json.loads(VERSION_JSON_OUT.read_text(encoding="utf-8"))
            prev_ver = str(prev_data.get("version") or "")
            if prev_ver.endswith(f"-{overall_hash}"):
                prev_version = prev_ver
        except Exception:
            prev_version = None

    version = prev_version or f"{date_tag}-{overall_hash}"

    html = re.sub(
        r'window\.__APP_BUILD_VERSION__\s*=\s*"[^"]*"\s*;',
        f'window.__APP_BUILD_VERSION__ = "{version}";',
        html,
    )

    if HTML_IN.read_text(encoding="utf-8") != html:
        HTML_IN.write_text(html, encoding="utf-8")

    manifest_data = {
        "version": version,
        "hash": overall_hash,
        "builtAt": now_vn.isoformat(timespec="seconds"),
        "assetCount": len(asset_hashes),
        "assets": asset_hashes,
    }
    manifest_text = json.dumps(manifest_data, ensure_ascii=False, indent=2) + "\n"
    if not VERSION_JSON_OUT.is_file() or VERSION_JSON_OUT.read_text(encoding="utf-8") != manifest_text:
        VERSION_JSON_OUT.write_text(manifest_text, encoding="utf-8")

    return version, html


def build_single_html(html: str) -> None:
    def inline_css(match: re.Match) -> str:
        raw_href = match.group(1)
        if re.match(r"^(?:https?:)?//", raw_href, flags=re.IGNORECASE):
            return match.group(0)
        rel_path = strip_query(raw_href)
        css_file = ROOT / rel_path
        if not css_file.is_file():
            raise FileNotFoundError(f"Không tìm thấy CSS: {css_file}")
        css_text = css_file.read_text(encoding="utf-8")
        return f"<style>\n/* {rel_path} */\n{css_text}\n</style>"

    def inline_js(match: re.Match) -> str:
        raw_src = match.group(1)
        if re.match(r"^(?:https?:)?//", raw_src, flags=re.IGNORECASE):
            return match.group(0)
        rel_path = strip_query(raw_src)
        js_file = ROOT / rel_path
        if not js_file.is_file():
            raise FileNotFoundError(f"Không tìm thấy JS: {js_file}")
        js_text = js_file.read_text(encoding="utf-8").replace("</script>", "<\\/script>")
        return f"<script>\n/* {rel_path} */\n{js_text}\n</script>"

    out_html = re.sub(
        r'<link\s+rel="stylesheet"\s+href="([^"]+)"\s*/?>',
        inline_css,
        html,
    )
    out_html = re.sub(
        r'<script\s+src="([^"]+)"\s*>\s*</script>',
        inline_js,
        out_html,
    )

    DIST_DIR.mkdir(parents=True, exist_ok=True)
    HTML_OUT.write_text(out_html, encoding="utf-8")


def build_web_zip() -> int:
    DIST_DIR.mkdir(parents=True, exist_ok=True)
    files_added = 0
    with zipfile.ZipFile(ZIP_OUT, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for rel in ["index.html", "version.json", "netlify.toml", "HUONG_DAN_XUAT_BAN.md"]:
            fp = ROOT / rel
            if fp.is_file():
                zf.write(fp, rel)
                files_added += 1
        for folder in ["css", "js"]:
            base = ROOT / folder
            if not base.is_dir():
                continue
            for fp in sorted(base.rglob("*")):
                if fp.is_file():
                    zf.write(fp, fp.relative_to(ROOT).as_posix())
                    files_added += 1
    return files_added


def main() -> None:
    version, stamped_html = stamp_asset_versions_and_manifest()
    build_single_html(stamped_html)
    zip_count = build_web_zip()
    html_kb = HTML_OUT.stat().st_size / 1024
    zip_kb = ZIP_OUT.stat().st_size / 1024
    print(f"VERSION: {version} (version.json + index.html stamped)")
    print(f"OK: {HTML_OUT.name} ({html_kb:.1f} KB)")
    print(f"OK: {ZIP_OUT.name} ({zip_kb:.1f} KB, {zip_count} files)")


if __name__ == "__main__":
    main()
