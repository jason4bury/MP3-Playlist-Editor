<p align="center">
  <img src="assets/MP3-Playlist-Editor.png" alt="MP3 Playlist Editor icon" width="128">
</p>

# MP3 Playlist Editor

A self-hosted web app that turns a pasted tracklist into a numbered, tagged MP3 playlist, run in Docker.

![Version](https://img.shields.io/badge/version-v1.04-blue)
![Platform](https://img.shields.io/badge/platform-Docker-2496ED?logo=docker&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-24-339933?logo=nodedotjs&logoColor=white)
![Licence](https://img.shields.io/badge/licence-MIT-green)
![Last commit](https://img.shields.io/github/last-commit/jason4bury/MP3-Playlist-Editor)

Paste a list of songs and get an editable playlist. Drop your own MP3s on it and they're matched to the tracks by file name and ID3 tags. Then export a `.zip` of the MP3s renamed `0001.mp3`, `0002.mp3`... in playlist order, with your titles, artists and cover art written into the tags: ready for a USB stick, a car stereo or anything that plays files in name order. Everything is stored in one JSON file and a folder of MP3s; there's no account and no outside service.

## ✨ Features

- **Paste to import**: one track per line, as `Artist - Title`, `Title (Artist)`, `1. Artist - Title` or a plain title. Or load a `.txt`, `.m3u`/`.m3u8` or `.cue` file into the paste box to check before importing. Duplicates are skipped.
- **Editing**: edit titles and artists in place (autosaved), drag or `Alt+↑`/`Alt+↓` to reorder, undo and redo, find and replace across titles and artists, shuffle, and sort by title, artist, length or date added.
- **Attach MP3s**: drop a batch on the drop zone to auto-match by file name and ID3 tags, drop one file on a single row, or use "+ mp3". Files that don't match wait in an unassigned list where you pick the track. Blank titles and artists are filled in from the tags, and each track shows its length.
- **Export**: `.txt`, `.m3u`, `.json`, a `.cue` sheet, or the numbered audio `.zip` with a `tracklist.txt`. The MP3s in the zip carry the title and artist from the app and the playlist's cover art.
- **Cover art**: a JPEG or PNG per playlist, embedded as front-cover art on export.
- **Preview player**: plays the playlist in its current order and filter, with previous/next and a waveform you can click to seek.
- **Organising**: several playlists, grouped into folders in the sidebar, search across all of them (press `/`), save as a copy (audio included), and Recently deleted for 7 days.
- **Backup and restore**: one JSON file with every playlist, its tracks, order and folder. Restore merges or replaces.
- **Sign-in**: one shared password, sessions that survive a restart, and a lockout after 10 wrong passwords in 15 minutes.
- **Look**: Light, Dark or Follow Windows, a **Help** page, and a health check at `GET /healthz` for Docker, Portainer and uptime monitors.

## 🖼️ Screenshots

![A playlist with cover art, attached MP3s and two tracks still waiting for audio](docs/screenshots/playlist.png)

## 📋 Requirements

- Docker with Docker Compose v2 (Docker Desktop on Windows, or Docker Engine on Linux or a NAS)
- A modern browser
- To run without Docker: Node.js 24 or later

## 📦 Installation

1. Put `docker-compose.yml` and `.env.example` from this repository in a folder on the Docker host (or clone the repository).
2. Copy `.env.example` to `.env` in the same folder and set `APP_PASSWORD` to your own password. See Configuration for the rest.
3. Start it from that folder:

   ```
   docker compose up -d
   ```

   This pulls `jason4bury/mp3-playlist-editor` from Docker Hub. To build the image yourself, run `docker build -t jason4bury/mp3-playlist-editor .` in this repository first.
4. Open `http://<your-server>:3002` and sign in.

To use a different port on the host, change the first number in `"3002:3000"` in `docker-compose.yml`.

**Updating:** `docker compose pull` then `docker compose up -d`. Your playlists and MP3s stay in the data volume or folder.

## 🚀 Usage

1. **Create a playlist** in the sidebar. You can paste the tracks straight into the box underneath, or later into the paste box at the top of the playlist.
2. **Attach your MP3s**: drop them on "Drop your MP3 files here". Anything that doesn't match lands in "Unassigned audio files"; pick the right track from its list.
3. **Tidy up**: edit titles and artists, reorder, and add cover art with "+ cover".
4. **Export audio (.zip)** for the numbered, tagged files. Tracks without audio are skipped, so there are no gaps in the numbering. Export ▾ has the text, playlist and cue sheet formats.

Matching is by name, not by listening, so `Radiohead - Paranoid Android.mp3` or `04 Paranoid Android.mp3` match well and very different names need assigning by hand. Each file can be up to 40 MB. Lengths are exact for constant-bitrate files and close for variable-bitrate ones.

The **Sort** list only changes the view; switch back to "Manual order" to drag. **Shuffle** really reorders and saves. **Undo** covers track edits, adds, deletes and reordering, not attaching or removing audio.

**⬇ Backup all** saves the playlists, not the MP3s, which stay in the data folder. Restoring onto the same data folder keeps the audio and cover art linked; onto a fresh one, the tracks come back without audio. **Replace all** moves your current playlists to Recently deleted first, so it can be undone for 7 days.

**Look** switches between Light, Dark and Follow Windows. **? Help** explains each part of the app. **ⓘ About** shows the version, licence and a link to this repository.

## ⚙️ Configuration

The port and data folder are set in `docker-compose.yml`. The app settings live in `.env` next to it, which the compose file passes to the container. `.env` is gitignored; `.env.example` shows every setting.

| Setting | Required | What it does |
| --- | --- | --- |
| `APP_PASSWORD` | Yes | The sign-in password. The app won't start while it's empty or `changeme` |
| `DISABLE_LOGIN` | | `true` runs with no login screen. Only on a network you fully trust |
| `TRUST_PROXY` | | `true` behind a reverse proxy, so the lockout sees real client addresses |
| `PUID`, `PGID` | | The user and group the app runs as in the container (default 1000, the image's `node` user), such as `1026` and `100` for a Synology user. The app makes its data folder belong to them when it starts; if they can't write to it, it runs as root and its log says so |

If the app won't start, `docker compose logs mp3-playlist-editor` says which setting is missing.

### Where data is stored

Everything is in the container's `/app/data` folder, which is the `mp3-playlist-editor-data` Docker volume. To keep it in a folder instead, replace `mp3-playlist-editor-data` in that volume line with a path such as `D:/Docker/mp3-playlist-editor`:

- `playlists.json`: every playlist, its tracks and folder, plus Recently deleted. `playlists.json.bak` is the version before the last save.
- `audio/<playlist id>/`: the attached MP3s, cover art and unassigned files.
- `sessions.json`: signed-in browsers (only hashes of the session tokens).

It survives rebuilds and updates. Back the folder up like any other data; the in-app backup doesn't include the MP3s.

The app runs as an ordinary user, not root: `node` (uid 1000, gid 1000). When the container starts, it hands the data folder to that user, so a folder made by an older version (which ran as root) keeps working. If that user can't write to the data folder, the app runs as root as before and its log says why. To run as your own user instead, for example on a Synology NAS, add `PUID` and `PGID` to `.env` (such as `PUID=1026` and `PGID=100`).

### Putting it on the internet

- Put it behind a reverse proxy with HTTPS (Nginx Proxy Manager, Caddy, Traefik, Synology) rather than forwarding the port from your router, and set `TRUST_PROXY=true`. The session cookie is marked secure when the proxy forwards HTTPS.
- Use a strong `APP_PASSWORD`. It's one shared password, not separate accounts.
- If you only need it yourself, a WireGuard or Tailscale tunnel avoids exposing it at all.

### Running without Docker

Install Node.js 24 or later, run `npm ci --omit=dev`, then start it with `APP_PASSWORD` set, for example in PowerShell:

```
$env:APP_PASSWORD = "your-password"; $env:DATA_DIR = ".\data"; npm start
```

It listens on port 3000 unless `PORT` is set.

### Project layout

```
server.js        Express app: start-up checks, storage, every /api endpoint
auth.js          sign-in, sessions and lockout
mp3-info.js      reads ID3 tags and length, writes tags and cover art on export
version.js       shows package.json's version as v1.00
public/          the browser app (index.html, app.js, style.css, login page, icons)
assets/          icon and README image
docs/            history before v1.00
```

Run `npm run lint` (ESLint) before committing.

## 📝 Changelog

See [CHANGELOG.md](CHANGELOG.md). Changes before v1.00 are in [docs/HISTORY-before-1.00.md](docs/HISTORY-before-1.00.md).

## 📄 Licence

MIT, see [LICENSE](LICENSE). Copyright (c) 2026 Jason Rhodes.
