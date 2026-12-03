#!/usr/bin/env python3
"""
Re-cut the section clips from the master film and fit ALL videos into a size budget.

Usage (from the project root):
    python scripts/cut_videos.py --master path/to/SightConnect_V2_1.mp4
    py scripts/cut_videos.py --master ..\\SightConnect_V2_1.mp4        (Windows)

Needs ffmpeg + ffprobe on PATH.

What it does
  1. Backs up every file in videos/ to videos_backup/ (an existing backup is never overwritten).
  2. Measures the two untouched videos (meenas-story.mp4, sarathi-chatbot.mp4).
  3. Budget for the re-cut clips = target total - untouched sizes.
     Video bitrate = budget_bytes * 8 / total_clip_seconds - audio_bitrate (same for every clip,
     so the budget is shared in proportion to duration).
  4. Cuts each clip frame-accurately (-ss/-to AFTER -i, full re-encode, never -c copy),
     H.264 two-pass, AAC audio, +faststart, yuv420p, original resolution (no scaling or cropping).
  5. Sums all videos; if outside the allowed range, rescales the bitrate and re-encodes (max 5 rounds).
  6. Prints expected vs actual durations and checks every clip has sound, saves the first/last frame of every clip to
     videos_check/ for a visual check, and prints final per-file and total sizes.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile

# ----------------------------------------------------------------- settings
CLIPS = [  # (output file, start, end)  - exact section timestamps in the master film
    ("ipledge-awareness.mp4",               "00:00:00", "00:00:06"),
    ("eyebank-collection.mp4",              "00:00:06", "00:00:15"),
    ("eyebank-processing-evaluation.mp4",   "00:00:16", "00:00:26"),
    ("distribution-request.mp4",            "00:00:27", "00:00:53"),
    ("distribution-match-transfer.mp4",     "00:00:54", "00:01:02"),
    ("distribution-transplant.mp4",         "00:01:03", "00:01:07"),
    ("sarathi-local-doctor-onboarding.mp4", "00:01:08", "00:01:15"),
    ("sarathi-follow-up.mp4",               "00:01:16", "00:01:44"),
]
UNTOUCHED = ["meenas-story.mp4", "sarathi-chatbot.mp4"]   # never re-cut or re-encoded
MB = 1_000_000                       # decimal megabyte (25 MB = 25,000,000 bytes)
TARGET_MIN, TARGET_MAX = 24.8 * MB, 25.0 * MB
TARGET = (TARGET_MIN + TARGET_MAX) / 2
AUDIO_KBPS = 64
MIN_VIDEO_KBPS = 450                 # below this, 1080p quality is not acceptable -> stop
AUDIO_EDGE_FADE = 0.05               # seconds; removes clicks at cut points, no picture change
MAX_ROUNDS = 5

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VIDEOS = os.path.join(ROOT, "videos")
BACKUP = os.path.join(ROOT, "videos_backup")
CHECK = os.path.join(ROOT, "videos_check")


def secs(ts):
    h, m, s = ts.split(":")
    return int(h) * 3600 + int(m) * 60 + float(s)


def run(cmd):
    r = subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    if r.returncode != 0:
        sys.exit("ffmpeg failed:\n  " + " ".join(cmd) + "\n" + r.stderr[-2000:])
    return r.stdout


def probe(path):
    out = run(["ffprobe", "-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,duration",
               "-of", "json", path])
    j = json.loads(out)
    v = next(s for s in j["streams"] if s["codec_type"] == "video")
    return float(j["format"]["duration"]), float(v.get("duration", j["format"]["duration"])), v["width"], v["height"]


def encode(master, name, start, end, vkbps, logdir):
    dur = secs(end) - secs(start)
    out = os.path.join(VIDEOS, name)
    tmp = out[:-4] + ".part.mp4"
    plog = os.path.join(logdir, name)
    common = ["-ss", start, "-to", end,                       # AFTER -i => frame accurate
              "-c:v", "libx264", "-preset", "slow", "-b:v", f"{vkbps}k",
              "-pix_fmt", "yuv420p", "-passlogfile", plog]
    # -ss/-to come AFTER -i, so filters see the MASTER timeline: fade times must be absolute.
    # (Relative times here silenced every clip that does not start at 0:00.)
    s0, s1 = secs(start), secs(end)
    af = f"afade=t=in:st={s0:.3f}:d={AUDIO_EDGE_FADE},afade=t=out:st={s1 - AUDIO_EDGE_FADE:.3f}:d={AUDIO_EDGE_FADE}"
    p1 = ["ffmpeg", "-y", "-v", "error", "-i", master] + common + ["-pass", "1", "-an", "-f", "mp4", os.devnull]
    p2 = (["ffmpeg", "-y", "-v", "error", "-i", master] + common +
          ["-pass", "2", "-maxrate", f"{vkbps * 2}k", "-bufsize", f"{vkbps * 4}k",
           "-af", af, "-c:a", "aac", "-b:a", f"{AUDIO_KBPS}k", "-ac", "2", "-movflags", "+faststart", tmp])
    run(p1); run(p2)
    os.replace(tmp, out)
    return p2


def loudness(path):
    """max_volume in dB of the audio track, or None if there is no audio track."""
    r = subprocess.run(["ffmpeg", "-v", "info", "-i", path, "-vn", "-af", "volumedetect", "-f", "null", "-"],
                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
    for line in r.stderr.splitlines():
        if "max_volume:" in line:
            return float(line.split("max_volume:")[1].split()[0])
    return None


def total_size():
    return sum(os.path.getsize(os.path.join(VIDEOS, f)) for f in os.listdir(VIDEOS) if f.endswith(".mp4"))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--master", required=True, help="master film, e.g. SightConnect_V2_1.mp4")
    a = ap.parse_args()
    if not os.path.isfile(a.master):
        sys.exit(f"Master video not found: {a.master}")
    for f in UNTOUCHED:
        if not os.path.isfile(os.path.join(VIDEOS, f)):
            sys.exit(f"Missing untouched video: videos/{f}")

    # 1. backup
    os.makedirs(BACKUP, exist_ok=True)
    for f in os.listdir(VIDEOS):
        if f.endswith(".mp4") and not os.path.exists(os.path.join(BACKUP, f)):
            shutil.copy2(os.path.join(VIDEOS, f), os.path.join(BACKUP, f))
    print(f"Backup: videos_backup/ ({len(os.listdir(BACKUP))} files)")

    # anything in videos/ that is neither untouched nor a clip would break the budget
    known = set(UNTOUCHED) | {c[0] for c in CLIPS}
    extra = [f for f in os.listdir(VIDEOS) if f.endswith(".mp4") and f not in known]
    if extra:
        sys.exit(f"Unexpected videos in videos/: {extra}. Move them out and re-run.")

    # 2-3. budget
    untouched = {f: os.path.getsize(os.path.join(VIDEOS, f)) for f in UNTOUCHED}
    u_total = sum(untouched.values())
    budget = TARGET - u_total
    total_s = sum(secs(e) - secs(s) for _, s, e in CLIPS)
    vkbps = int(budget * 8 / total_s / 1000 - AUDIO_KBPS)
    print("Untouched:", ", ".join(f"{f} {b/MB:.3f} MB" for f, b in untouched.items()), f"= {u_total/MB:.3f} MB")
    print(f"Budget for {len(CLIPS)} clips: {budget/MB:.3f} MB over {total_s:.0f} s -> video {vkbps} kbps + audio {AUDIO_KBPS} kbps")
    if vkbps < MIN_VIDEO_KBPS:
        sys.exit(f"STOP: only {vkbps} kbps of video is left, below the {MIN_VIDEO_KBPS} kbps quality floor. "
                 f"Untouched videos use {u_total/MB:.2f} MB of the {TARGET_MAX/MB:.1f} MB limit.")

    # 4-5. encode, re-fit if needed
    logdir = tempfile.mkdtemp(prefix="passlog_")
    cmds = {}
    for rnd in range(1, MAX_ROUNDS + 1):
        for name, s, e in CLIPS:
            cmds[name] = encode(a.master, name, s, e, vkbps, logdir)
        tot = total_size()
        print(f"Round {rnd}: video {vkbps} kbps -> total {tot/MB:.3f} MB")
        if TARGET_MIN <= tot <= TARGET_MAX:
            break
        clips_now = tot - u_total
        vkbps = int(((vkbps + AUDIO_KBPS) * (TARGET - u_total) / clips_now) - AUDIO_KBPS)
        if vkbps < MIN_VIDEO_KBPS:
            sys.exit(f"STOP: fitting would need {vkbps} kbps, below the quality floor.")
    else:
        sys.exit(f"Could not land in {TARGET_MIN/MB}-{TARGET_MAX/MB} MB after {MAX_ROUNDS} rounds (last {tot/MB:.3f} MB).")
    shutil.rmtree(logdir, ignore_errors=True)

    # 6. verify durations + frames
    os.makedirs(CHECK, exist_ok=True)
    print("\n{:<38} {:>9} {:>9} {:>9} {:>7} {:>9}  {}".format("clip", "start-end", "expected", "actual", "diff", "audio", "ok"))
    bad = 0
    for name, s, e in CLIPS:
        exp = secs(e) - secs(s)
        fmt_d, v_d, w, h = probe(os.path.join(VIDEOS, name))
        diff = v_d - exp
        lv = loudness(os.path.join(VIDEOS, name))
        has_sound = lv is not None and lv > -60
        ok = abs(diff) <= 0.1 and has_sound
        bad += not ok
        snd = "silent" if not has_sound else f"{lv:.1f}dB"
        print("{:<38} {:>9} {:>8.2f}s {:>8.2f}s {:>+6.2f}s {:>9}  {}".format(name, f"{s[3:]}-{e[3:]}", exp, v_d, diff, snd, "OK" if ok else "CHECK"))
        base = os.path.join(CHECK, name[:-4])
        run(["ffmpeg", "-y", "-v", "error", "-i", os.path.join(VIDEOS, name), "-frames:v", "1", base + "_first.jpg"])
        run(["ffmpeg", "-y", "-v", "error", "-sseof", "-0.1", "-i", os.path.join(VIDEOS, name), "-update", "1", base + "_last.jpg"])
    print(f"\nFirst/last frames saved to videos_check/ for a visual check.")

    print("\nFinal sizes:")
    for f in sorted(os.listdir(VIDEOS)):
        if f.endswith(".mp4"):
            fd, vd, w, h = probe(os.path.join(VIDEOS, f))
            tag = " (untouched)" if f in UNTOUCHED else ""
            print(f"  {f:<38} {os.path.getsize(os.path.join(VIDEOS, f))/MB:7.3f} MB  {w}x{h}  {vd:6.2f}s{tag}")
    tot = total_size()
    print(f"  {'TOTAL':<38} {tot/MB:7.3f} MB  ({tot:,} bytes; allowed {TARGET_MIN/MB}-{TARGET_MAX/MB} MB)")
    print("\nffmpeg pass-2 command used, e.g.:\n  " + " ".join(cmds[CLIPS[0][0]]))
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
