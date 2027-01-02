# GIF to MP4 conversion

Use `ffmpeg` to convert an animated GIF to an MP4 (H.264) with good quality while keeping the file under **25 MB for a 15-second animation**.

## Recommended command (one pass, palette-based)

```bash
ffmpeg -i animation.gif \
  -vf "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4" \
  -c:v libx264 -pix_fmt yuv420p -crf 23 -maxrate 12M -bufsize 24M \
  -movflags +faststart -an \
  output.mp4
```

## Why the 12M cap

- Budget: 25 MB = 200 Mbit over 15 s ≈ **13.3 Mbps** total.
- `-maxrate 12M` leaves headroom for container overhead and keyframe spikes, so the result stays below 25 MB.
- `-crf 23` keeps quality high; `-maxrate`/`-bufsize` only kick in when the bitrate would exceed the cap (constrained quality mode).
- The `palettegen`/`paletteuse` filter preserves the GIF's limited color palette with Bayer dithering, which looks much better than a default conversion.
- `-pix_fmt yuv420p` and `-movflags +faststart` make the MP4 play everywhere and start streaming immediately.
- `-an` drops audio; GIFs have none, so this just avoids a silent track.

## Predictable size: two-pass (optional)

If you need the file size to land close to (but under) 25 MB every time, run two passes at a fixed bitrate:

```bash
ffmpeg -i animation.gif \
  -vf "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4" \
  -c:v libx264 -pix_fmt yuv420p -b:v 12M -pass 1 -an -f mp4 /dev/null && \
ffmpeg -i animation.gif \
  -vf "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4" \
  -c:v libx264 -pix_fmt yuv420p -b:v 12M -pass 2 -movflags +faststart -an \
  output.mp4
```

## Hard 25 MB cap (guaranteed ceiling)

If you want ffmpeg to stop growing the file at exactly 25 MB regardless of content:

```bash
ffmpeg -i animation.gif \
  -vf "fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4" \
  -c:v libx264 -pix_fmt yuv420p -crf 23 -fs 25M -movflags +faststart -an \
  output.mp4
```

`-fs 25M` truncates the output at 25 MB, which may cut the video short on very complex animations — prefer the `-maxrate 12M` variant above for a full-length 15-second clip.

## Skipping the first frames

To drop the first two frames of the GIF, prepend `trim=start_frame=2,setpts=PTS-STARTPTS` to the filter chain — before `fps=30`, so the frame numbers refer to the GIF's original frames:

```bash
ffmpeg -i animation.gif \
  -vf "trim=start_frame=2,setpts=PTS-STARTPTS,fps=15,scale=trunc(iw/2)*2:trunc(ih/2)*2,split[s0][s1];[s0]palettegen=max_colors=256[p];[s1][p]paletteuse=dither=bayer:bayer_scale=4" \
  -c:v libx264 -pix_fmt yuv420p -crf 23 -maxrate 12M -bufsize 24M \
  -movflags +faststart -an \
  output.mp4
```

Change `start_frame=2` to skip a different number of frames. `setpts=PTS-STARTPTS` resets the timestamps so the output starts at 0.

## Verify the result

```bash
ls -lh output.mp4        # check size (should be <= 25 MB)
ffprobe -v error -show_entries format=duration,size,bit_rate -of default=noprint_wrappers=1 output.mp4
```
