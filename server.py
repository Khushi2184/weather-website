from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen
import argparse
import json
import re
import threading
import time
import webbrowser
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent
SACHET = "https://sachet.ndma.gov.in/cap_public_website/"
STATES = {
    "andaman and nicobar islands": "andaman", "andhra pradesh": "andhra",
    "arunachal pradesh": "arunachal", "assam": "assam", "bihar": "bihar",
    "chandigarh": "chandigarh", "chhattisgarh": "chhattisgarh",
    "dadra and nagar haveli and daman and diu": "daman", "delhi": "delhi",
    "national capital territory of delhi": "delhi", "goa": "goa", "gujarat": "gujarat",
    "haryana": "haryana", "himachal pradesh": "himachal", "jammu and kashmir": "jammu",
    "jharkhand": "jharkhand", "karnataka": "karnataka", "kerala": "kerala",
    "ladakh": "ladakh", "lakshadweep": "lakshadweep", "madhya pradesh": "madhya",
    "maharashtra": "maharashtra", "manipur": "manipur", "meghalaya": "meghalaya",
    "mizoram": "mizoram", "nagaland": "nagaland", "odisha": "odisha",
    "puducherry": "puducherry", "punjab": "punjab", "rajasthan": "rajasthan",
    "sikkim": "sikkim", "tamil nadu": "tamilnadu", "telangana": "telangana",
    "tripura": "tripura", "uttar pradesh": "uttarpradesh", "uttarakhand": "uttarakhand",
    "west bengal": "westbengal"
}
cache = {}
cache_lock = threading.Lock()


def fetch_bytes(url, ttl=300):
    # Only fixed SACHET URLs and numeric identifiers are constructed by this server.
    with cache_lock:
        entry = cache.get(url)
        if entry and time.monotonic() - entry[0] < ttl:
            return entry[1]
    request = Request(url, headers={"User-Agent": "CirrusWeather/1.0"})
    with urlopen(request, timeout=15) as response:
        body = response.read(5_000_001)
    if len(body) > 5_000_000:
        raise ValueError("Feed too large")
    with cache_lock:
        if len(cache) > 1500:
            cache.clear()
        cache[url] = (time.monotonic(), body)
    return body


class FeedLinks(HTMLParser):
    def __init__(self):
        super().__init__()
        self.items = []
        self.current = None

    def handle_starttag(self, tag, attrs):
        if tag == "a":
            href = dict(attrs).get("href", "")
            match = re.fullmatch(re.escape(SACHET) + r"FetchXMLFile\?identifier=(\d+)", href)
            self.current = [match.group(1), ""] if match else None

    def handle_data(self, data):
        if self.current:
            self.current[1] += data

    def handle_endtag(self, tag):
        if tag == "a" and self.current:
            self.items.append(tuple(self.current))
            self.current = None


def local_tag(element):
    return element.tag.rsplit("}", 1)[-1]


def field(element, name):
    return next(((node.text or "").strip() for node in element.iter()
                 if local_tag(node) == name), "")


def feed_links(name):
    body = fetch_bytes(SACHET + "rss/rss_" + name + ".xml")
    if b"<rss" in body[:1000]:
        root = ET.fromstring(body)
        result = []
        for item in root.iter("item"):
            link = field(item, "link")
            match = re.fullmatch(re.escape(SACHET) + r"FetchXMLFile\?identifier=(\d+)", link)
            if match:
                result.append((match.group(1), field(item, "title")))
        return result
    parser = FeedLinks()
    parser.feed(body.decode("utf-8", errors="replace"))
    if not parser.items:
        raise ValueError("Unrecognized SACHET feed")
    return parser.items


def contains_point(polygon, lat, lon):
    try:
        points = [tuple(map(float, part.split(","))) for part in polygon.split()]
        if len(points) < 3 or any(len(p) != 2 for p in points):
            return False
        inside = False
        previous = points[-1]
        for current in points:
            y1, x1 = previous
            y2, x2 = current
            if (y1 > lat) != (y2 > lat) and lon < (x2-x1)*(lat-y1)/(y2-y1)+x1:
                inside = not inside
            previous = current
        return inside
    except (ValueError, ZeroDivisionError):
        return False


def parse_time(value):
    try:
        return datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None


def load_alert(identifier, lat, lon):
    url = SACHET + "FetchXMLFile?identifier=" + identifier
    root = ET.fromstring(fetch_bytes(url))
    if field(root, "status") != "Actual" or field(root, "scope") != "Public":
        return None
    message_type = field(root, "msgType")
    references = [part.split(",")[1] for part in field(root, "references").split()
                  if len(part.split(",")) >= 2]
    if message_type == "Cancel":
        return {"supersedes": references}
    if message_type not in ("Alert", "Update"):
        return None
    infos = [n for n in root.iter() if local_tag(n) == "info"]
    info = next((n for n in infos if field(n, "language").lower().startswith("en")),
                infos[0] if infos else None)
    if info is None:
        return None
    expires = parse_time(field(info, "expires"))
    if not expires or expires.tzinfo is None or expires <= datetime.now(timezone.utc):
        return {"supersedes": references} if references else None
    effective = parse_time(field(info, "effective"))
    if effective and effective.tzinfo and effective > datetime.now(timezone.utc):
        return None
    polygons = [n.text or "" for n in info.iter() if local_tag(n) == "polygon"]
    if not polygons:
        geometry = ET.fromstring(fetch_bytes(SACHET + "FetchPolygonXMLFile?identifier=" + identifier))
        polygons = [n.text or "" for n in geometry.iter() if local_tag(n) == "polygon"]
    if not polygons or not any(contains_point(p, lat, lon) for p in polygons):
        return {"supersedes": references} if references else None
    return {
        "supersedes": references,
        "id": field(root, "identifier") or identifier,
        "event": field(info, "event"), "severity": field(info, "severity"),
        "headline": field(info, "headline"), "description": field(info, "description"),
        "instruction": field(info, "instruction"), "expires": field(info, "expires"),
        "area": field(info, "areaDesc"), "url": url
    }


def india_alerts(lat, lon, region, city):
    normalized = region.casefold().strip()
    slug = STATES.get(normalized)
    names = [n.casefold().strip() for n in (region, city) if len(n.strip()) >= 4]
    national = feed_links("india")
    candidates = [identifier for identifier, title in national
                  if any(name in title.casefold() for name in names)]
    partial = False
    if slug:
        try:
            candidates.extend(identifier for identifier, _ in feed_links(slug)[:30])
        except Exception:
            partial = True
    else:
        candidates.extend(identifier for identifier, _ in national[:50])
    candidates = list(dict.fromkeys(candidates))
    partial = partial or len(candidates) > 50 or not slug
    candidates = candidates[:50]
    alerts = []
    superseded = set()
    with ThreadPoolExecutor(max_workers=10) as pool:
        futures = [pool.submit(load_alert, identifier, lat, lon) for identifier in candidates]
        for future in as_completed(futures):
            try:
                alert = future.result()
                if alert:
                    superseded.update(alert.pop("supersedes", []))
                    if "id" in alert:
                        alerts.append(alert)
            except Exception:
                partial = True
    alerts = [alert for alert in alerts if alert["id"] not in superseded]
    return {"alerts": alerts, "partial": partial, "checkedAt": datetime.now(timezone.utc).isoformat()}


class Handler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        parsed = urlparse(self.path)
        if parsed.path != "/api/india-alerts":
            return super().do_GET()
        try:
            query = parse_qs(parsed.query)
            lat, lon = float(query["lat"][0]), float(query["lon"][0])
            if not (-90 <= lat <= 90 and -180 <= lon <= 180):
                raise ValueError("Invalid coordinates")
            result = india_alerts(lat, lon, query.get("region", [""])[0][:100],
                                  query.get("city", [""])[0][:100])
            status = 200
        except (KeyError, ValueError):
            result, status = {"error": "Invalid request or feed unavailable"}, 503
        except Exception:
            result, status = {"error": "SACHET feed unavailable"}, 503
        payload = json.dumps(result).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(payload)))
        self.end_headers()
        self.wfile.write(payload)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--port", type=int, default=None)
    parser.add_argument("--no-browser", action="store_true")
    args = parser.parse_args()
    server = None
    for port in ([args.port] if args.port is not None else range(8765, 8775)):
        try:
            server = ThreadingHTTPServer(("127.0.0.1", port), Handler)
            break
        except OSError as error:
            if args.port is not None or (error.errno not in (48, 98, 10048) and
                                         getattr(error, "winerror", None) != 10048):
                raise
    if server is None:
        raise SystemExit("Ports 8765–8774 are busy. Close another Cirrus window and try again.")
    with server:
        url = f"http://127.0.0.1:{server.server_port}/"
        print(f"Cirrus Weather Studio is running at {url}", flush=True)
        if not args.no_browser:
            threading.Timer(0.5, lambda: webbrowser.open(url)).start()
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
