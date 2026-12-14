"""
Zero-dependency integrity and regression validation suite for HealthWatch NE.
Checks HTML asset paths, DOM ID references across JS modules, accessibility
attributes, and mock dataset completeness.
"""

from pathlib import Path
import re
import sys

ROOT = Path(__file__).resolve().parent.parent


def check_required_files():
    required = [
        "index.html",
        "404.html",
        "package.json",
        "vercel.json",
        "netlify.toml",
        "README.md",
        "LICENSE",
        "CONTRIBUTING.md",
        "assets/favicon.svg",
        "src/css/styles.css",
        "src/data/mockData.js",
        "src/js/store.js",
        "src/js/charts.js",
        "src/js/app.js",
        "docs/ARCHITECTURE.md",
        "docs/DESIGN_SYSTEM.md",
    ]
    missing = [rel for rel in required if not (ROOT / rel).is_file()]
    assert not missing, f"Missing required repository files: {missing}"


def check_html_structure_and_refs():
    html = (ROOT / "index.html").read_text(encoding="utf-8")

    # Verify external CSS/JS/Asset links resolve to existing files
    refs = re.findall(r'(?:href|src)="(\./[^"]+)"', html)
    broken = [ref for ref in refs if not (ROOT / ref[2:]).exists()]
    assert not broken, f"Broken local references in index.html: {broken}"

    # Verify core WCAG & semantic landmarks
    assert 'lang="en"' in html, "Missing lang='en' attribute on <html>"
    assert '<main id="main-content"' in html, "Missing <main> landmark"
    assert 'class="skip-to-content"' in html, "Missing skip-to-content link"
    assert 'role="dialog"' in html and 'aria-modal="true"' in html, "Missing accessible modal attributes"

    # Collect all HTML IDs
    html_ids = set(re.findall(r'id="([^"]+)"', html))

    # Verify every static getElementById(...) in JS files exists in index.html
    js_files = ["src/js/app.js", "src/js/charts.js", "src/js/store.js"]
    missing_ids = []
    for rel in js_files:
        content = (ROOT / rel).read_text(encoding="utf-8")
        for match in re.findall(r"getElementById\('([a-zA-Z0-9_-]+)'\)", content):
            if match not in html_ids:
                missing_ids.append((rel, match))

    assert not missing_ids, f"JS references missing HTML element IDs: {missing_ids}"


def check_mock_data_integrity():
    data_js = (ROOT / "src/data/mockData.js").read_text(encoding="utf-8")
    alert_ids = re.findall(r"id:\s*'ALT-\d+'", data_js)
    assert len(alert_ids) == 10, f"Expected 10 initial alerts, found {len(alert_ids)}"

    for village in ["Mawlai", "Tura Block-B", "Chumoukedima", "Singjamei", "Falkawn"]:
        assert f"name: '{village}'" in data_js, f"Missing monitored village: {village}"


def check_no_es_module_cors_trap():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert 'type="module"' not in html, "Avoid type='module' so file:// preview works without CORS errors"


def main():
    checks = [
        check_required_files,
        check_html_structure_and_refs,
        check_mock_data_integrity,
        check_no_es_module_cors_trap,
    ]
    for fn in checks:
        fn()
        print(f"[PASS] {fn.__name__}")
    print("\nAll validation checks passed.")


if __name__ == "__main__":
    try:
        main()
    except AssertionError as exc:
        print(f"[FAIL] {exc}", file=sys.stderr)
        sys.exit(1)
