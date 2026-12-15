#!/usr/bin/env python3
"""Tell IndexNow (Bing, Yandex, Seznam, Naver...) which lessonpath.app pages changed.

Usage:
  python3 scripts/indexnow.py <before-sha> <after-sha>   # pages changed between two commits
  python3 scripts/indexnow.py --all                      # every page in sitemap.xml

Only URLs listed in sitemap.xml are sent, so redirects like /get and the 404 page
are skipped. Google does not use IndexNow.
"""
import json
import re
import subprocess
import sys
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
HOST = "lessonpath.app"
ENDPOINT = "https://api.indexnow.org/indexnow"


def find_key():
    keys = [p for p in ROOT.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", p.stem)]
    if len(keys) != 1:
        sys.exit(f"Expected one IndexNow key file at the site root, found {len(keys)}")
    key = keys[0].read_text().strip()
    if key != keys[0].stem:
        sys.exit("IndexNow key file content must match its file name")
    return key


def sitemap_urls():
    text = (ROOT / "sitemap.xml").read_text()
    return re.findall(r"<loc>\s*(.*?)\s*</loc>", text)


def url_for(path):
    if path == "index.html":
        return f"https://{HOST}/"
    if path.endswith("/index.html"):
        return f"https://{HOST}/{path[: -len('index.html')]}"
    return f"https://{HOST}/{path}"


def changed_urls(before, after, allowed):
    zero = "0" * 40
    if not before or before == zero:
        return sorted(allowed)
    try:
        out = subprocess.run(
            ["git", "diff", "--name-only", "--diff-filter=AMR", before, after],
            cwd=ROOT, check=True, capture_output=True, text=True,
        ).stdout
    except subprocess.CalledProcessError:
        print("Could not diff the two commits; submitting every sitemap page instead")
        return sorted(allowed)
    changed = out.splitlines()
    if any(re.fullmatch(r"[0-9a-f]{32}\.txt", f) for f in changed):
        print("The IndexNow key file is new or changed; submitting every sitemap page")
        return sorted(allowed)
    files = [f for f in changed if f.endswith(".html")]
    urls = [url_for(f) for f in files]
    return [u for u in dict.fromkeys(urls) if u in allowed]


def submit(key, urls):
    body = json.dumps({
        "host": HOST,
        "key": key,
        "keyLocation": f"https://{HOST}/{key}.txt",
        "urlList": urls,
    }).encode()
    req = urllib.request.Request(
        ENDPOINT, data=body, method="POST",
        headers={"Content-Type": "application/json; charset=utf-8"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            return resp.status, resp.read().decode(errors="replace")
    except urllib.error.HTTPError as e:
        return e.code, e.read().decode(errors="replace")


def main():
    args = sys.argv[1:]
    key = find_key()
    allowed = set(sitemap_urls())
    if args == ["--all"]:
        urls = sitemap_urls()
    elif len(args) == 2:
        urls = changed_urls(args[0], args[1], allowed)
    else:
        sys.exit(__doc__)
    if not urls:
        print("No sitemap pages changed; nothing to submit")
        return
    print("Submitting to IndexNow:\n  " + "\n  ".join(urls))
    status, text = submit(key, urls)
    print(f"IndexNow answered HTTP {status} {text}".strip())
    if status not in (200, 202):
        sys.exit(1)


if __name__ == "__main__":
    main()
