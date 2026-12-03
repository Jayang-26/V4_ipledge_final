# UCCM · SightConnect Interactive Experience

Static website (HTML, CSS, JavaScript): no build step and no dependencies.

## Run locally
- **VS Code:** install the recommended *Live Server* extension, right-click `index.html` → *Open with Live Server*.
- **Windows:** double-click `run_windows.bat` (or `web.bat`).
- **Any OS:** `python -m http.server 8000` in this folder, then open http://localhost:8000
- **Booth kiosk:** `chrome --kiosk http://localhost:8000`

## Deploy to GitHub Pages
1. Create a repository and push this folder (the `.gitignore` keeps `videos_backup/`, `videos_check/` and the master film out).
   ```
   git init
   git add .
   git commit -m "UCCM SightConnect interactive experience"
   git branch -M main
   git remote add origin https://github.com/<user>/<repo>.git
   git push -u origin main
   ```
2. On GitHub: *Settings → Pages → Build and deployment → Source: Deploy from a branch → main / (root)*.
3. The site appears at `https://<user>.github.io/<repo>/` after a minute.

File names are case-sensitive on GitHub Pages. `docs/sarathi-post-op-care-guide.pdf` is 64 MB:
GitHub accepts it (limit 100 MB per file) but shows a warning above 50 MB.

## Videos
All videos in `videos/` together: 24.9 MB (limit 25 MB). See `START_HERE.txt` for the list.
To re-cut the section clips from the master film:
```
python scripts/cut_videos.py --master path/to/SightConnect_V2_1.mp4
```
Needs ffmpeg/ffprobe on PATH. It backs up `videos/` to `videos_backup/` first, never touches
`meenas-story.mp4` or `sarathi-chatbot.mp4`, fits the total to 24.8–25.0 MB, checks every clip has sound and saves the first/last
frame of each clip to `videos_check/`. Edit the `CLIPS` table at the top of the script to change timestamps.
