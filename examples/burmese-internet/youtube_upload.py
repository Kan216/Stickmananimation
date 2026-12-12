#!/usr/bin/env python3
"""Upload a video to YouTube as a private video that goes public at a set time.

Run this on your own computer, not in the cloud session. The sign-in redirect
comes back to localhost:8765 on the machine where this script is running.
The client secret file and the token file stay on your machine; neither goes
into the repo.

  # 1. one-time sign-in (saves a refresh token)
  python3 youtube_upload.py login --client-secret ~/secrets/client_secret.json

  # 2. upload and schedule (publishAt is UTC; 20:00 Thailand = 13:00Z)
  python3 youtube_upload.py upload --client-secret ~/secrets/client_secret.json \
      --video burmese-internet-full.mp4 --title "..." --description "..." \
      --publish-at 2026-12-11T13:00:00Z

Before the first login, in Google Cloud Console:
  - add http://localhost:8765/oauth2callback under Authorized redirect URIs
    for the OAuth client;
  - if the OAuth consent screen is in Testing, add your Google account
    under Test users.
"""
import argparse
import http.server
import json
import os
import sys
import urllib.parse
import urllib.request
from pathlib import Path

REDIRECT_PORT = 8765
REDIRECT_URI = f"http://localhost:{REDIRECT_PORT}/oauth2callback"
SCOPE = "https://www.googleapis.com/auth/youtube.upload"
DEFAULT_TOKEN = Path.home() / ".config" / "burmese-youtube" / "token.json"


def load_client(path):
    data = json.loads(Path(path).expanduser().read_text(encoding="utf-8"))
    return data.get("web") or data["installed"]


def post_form(url, fields):
    body = urllib.parse.urlencode(fields).encode()
    req = urllib.request.Request(
        url, data=body, headers={"Content-Type": "application/x-www-form-urlencoded"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def auth_link(client):
    return client["auth_uri"] + "?" + urllib.parse.urlencode({
        "client_id": client["client_id"],
        "redirect_uri": REDIRECT_URI,
        "response_type": "code",
        "scope": SCOPE,
        "access_type": "offline",
        "prompt": "consent",
    })


def login(client, token_path):
    received = {}

    class Handler(http.server.BaseHTTPRequestHandler):
        def do_GET(self):
            q = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query)
            received.update({k: v[0] for k, v in q.items()})
            self.send_response(200)
            self.send_header("Content-Type", "text/plain; charset=utf-8")
            self.end_headers()
            self.wfile.write(b"Signed in. You can close this tab.")

        def log_message(self, *args):
            pass

    server = http.server.HTTPServer(("localhost", REDIRECT_PORT), Handler)
    print("Open this link and sign in with the channel's Google account:\n" + auth_link(client))
    while "code" not in received and "error" not in received:
        server.handle_request()
    server.server_close()
    if "error" in received:
        sys.exit(f"Sign-in failed: {received['error']}")
    tok = post_form(client["token_uri"], {
        "code": received["code"],
        "client_id": client["client_id"],
        "client_secret": client["client_secret"],
        "redirect_uri": REDIRECT_URI,
        "grant_type": "authorization_code",
    })
    token_path.parent.mkdir(parents=True, exist_ok=True)
    token_path.write_text(json.dumps({"refresh_token": tok["refresh_token"]}), encoding="utf-8")
    os.chmod(token_path, 0o600)
    print(f"Signed in. Token saved to {token_path}")


def access_token(client, token_path):
    refresh = json.loads(token_path.read_text(encoding="utf-8"))["refresh_token"]
    tok = post_form(client["token_uri"], {
        "client_id": client["client_id"],
        "client_secret": client["client_secret"],
        "refresh_token": refresh,
        "grant_type": "refresh_token",
    })
    return tok["access_token"]


def upload(client, token_path, video, title, description, publish_at, tags=None):
    size = os.path.getsize(video)
    snippet = {"title": title, "description": description, "categoryId": "27"}
    if tags:
        snippet["tags"] = tags
    meta = {
        "snippet": snippet,
        "status": {"privacyStatus": "private", "publishAt": publish_at,
                   "selfDeclaredMadeForKids": False},
    }
    headers = {
        "Authorization": "Bearer " + access_token(client, token_path),
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Type": "video/mp4",
        "X-Upload-Content-Length": str(size),
    }
    start = urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
        data=json.dumps(meta).encode(), headers=headers, method="POST")
    with urllib.request.urlopen(start) as r:
        session_url = r.headers["Location"]

    def chunks(path, step=8 * 1024 * 1024):
        with open(path, "rb") as f:
            while part := f.read(step):
                yield part

    put = urllib.request.Request(
        session_url, data=chunks(video), method="PUT",
        headers={"Content-Type": "video/mp4", "Content-Length": str(size)})
    with urllib.request.urlopen(put) as r:
        result = json.load(r)
    print(f"Uploaded: https://youtu.be/{result['id']} (private until {publish_at}, then public)")
    return result["id"]


def set_thumbnail(client, token_path, video_id, image):
    # YouTube limits custom thumbnails to 2 MB; the channel must be verified for custom thumbnails.
    data = Path(image).read_bytes()
    if len(data) > 2 * 1024 * 1024:
        sys.exit(f"Thumbnail is {len(data)} bytes; YouTube allows at most 2 MB.")
    mime = "image/png" if data[:8] == b"\x89PNG\r\n\x1a\n" else "image/jpeg"
    req = urllib.request.Request(
        "https://www.googleapis.com/upload/youtube/v3/thumbnails/set"
        f"?uploadType=media&videoId={urllib.parse.quote(video_id)}",
        data=data, method="POST",
        headers={"Authorization": "Bearer " + access_token(client, token_path),
                 "Content-Type": mime})
    try:
        with urllib.request.urlopen(req):
            pass
    except urllib.error.HTTPError as e:
        sys.exit(f"Thumbnail upload refused ({e.code}): {e.read().decode(errors='replace')}")
    print(f"Thumbnail set on https://youtu.be/{video_id}")


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = p.add_subparsers(dest="cmd", required=True)

    lg = sub.add_parser("login")
    lg.add_argument("--client-secret", required=True)
    lg.add_argument("--token", default=str(DEFAULT_TOKEN))

    up = sub.add_parser("upload")
    up.add_argument("--client-secret", required=True)
    up.add_argument("--token", default=str(DEFAULT_TOKEN))
    up.add_argument("--video", required=True)
    up.add_argument("--title", required=True)
    up.add_argument("--description", default="")
    up.add_argument("--publish-at", required=True, help="RFC 3339 UTC, e.g. 2026-12-11T13:00:00Z")
    up.add_argument("--thumbnail", help="PNG or JPEG, at most 2 MB, 1280x720 recommended")
    up.add_argument("--tags", help="comma-separated tags")

    th = sub.add_parser("thumbnail", help="set the thumbnail of a video already on YouTube")
    th.add_argument("--client-secret", required=True)
    th.add_argument("--token", default=str(DEFAULT_TOKEN))
    th.add_argument("--video-id", required=True)
    th.add_argument("--image", required=True)

    a = p.parse_args()
    client = load_client(a.client_secret)
    token_path = Path(a.token).expanduser()
    if a.cmd == "login":
        login(client, token_path)
    else:
        if not token_path.exists():
            sys.exit("No token yet. Run the login command first.")
        if a.cmd == "upload":
            tags = [t.strip() for t in a.tags.split(",") if t.strip()] if a.tags else None
            video_id = upload(client, token_path, a.video, a.title, a.description, a.publish_at, tags)
            if a.thumbnail:
                set_thumbnail(client, token_path, video_id, a.thumbnail)
        elif a.cmd == "thumbnail":
            set_thumbnail(client, token_path, a.video_id, a.image)


if __name__ == "__main__":
    main()
