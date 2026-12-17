// Makes the hero video files and poster from a source clip (#11).
//
//   npm run hero-video -- path/to/source.mp4 [start-in-seconds]
//
// Needs ffmpeg and ffprobe (with libx264 and libsvtav1) on the PATH. The
// source clip isn't committed: keep it with the client's assets. Current
// source, with start 17: Pexels video 12613696
// (https://www.pexels.com/video/12613696/), 2560x1440 file, Pexels
// licence (free to use and edit, no credit needed). A stand-in (#53):
// Vanessa's Canva clip was too short and panned, so its loop visibly
// jumped; she is sending a longer export to replace it.
//
// What it makes:
// - an 11-second seamless loop from the start time: the last 1.5 s
//   cross-fade into the 1.5 s just before it, so the jump back to the
//   start can't be seen;
// - 1080p for desktop and 720p for phones, each as AV1 WebM plus H.264 MP4
//   for browsers without AV1, no audio, at fixed bitrates so the files
//   stay inside the size budget in tests/hero.spec.ts. Phones get 720p,
//   not less: a portrait screen shows only the middle third of the
//   video, so it is enlarged a lot;
// - a poster from the loop's first frame (src/assets/hero-poster.jpg),
//   which Astro serves as AVIF/WebP. The video fades in over it.
//
// The phone version is softened very slightly: the sparkling water is
// hard to compress, and at that size it can't be seen.
import { execFileSync } from 'node:child_process';
import { mkdirSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const source = process.argv[2];
if (!source) {
  console.error('Usage: npm run hero-video -- path/to/source.mp4');
  process.exit(1);
}

// The loop is LENGTH seconds of the clip from START. Its last FADE seconds
// cross-fade into the FADE seconds just before START, which lead straight
// into the loop's first frame, so the jump back can't be seen.
const START = Number(process.argv[3] ?? 1.5); // where the loop starts in the source, in seconds
const LENGTH = 11;
const FADE = 1.5;
const FPS = 24;
const clipLength = Number(
  execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', source]).toString(),
);
if (START < FADE || START + LENGTH > clipLength) {
  console.error(`The clip (${clipLength} s) needs ${LENGTH} s after the start and ${FADE} s before it.`);
  process.exit(1);
}

const loop =
  `[0:v]trim=${START}:${START + LENGTH},setpts=PTS-STARTPTS,fps=${FPS}[main];` +
  `[0:v]trim=${START - FADE}:${START},setpts=PTS-STARTPTS,fps=${FPS}[head];` +
  `[main][head]xfade=transition=fade:duration=${FADE}:offset=${LENGTH - FADE},format=yuv420p`;

const versions = [
  { name: 'hero-1080', size: '1920:1080', blur: 0, h264: '1800k', av1: 1400 },
  { name: 'hero-720', size: '1280:720', blur: 0.7, h264: '1100k', av1: 850 },
];

const outDir = 'public/video';
mkdirSync(outDir, { recursive: true });
const passLog = join(tmpdir(), 'hero-video-pass');
const ffmpeg = (...args) => execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', source, ...args], { stdio: 'inherit' });

for (const v of versions) {
  const filter = `${loop},scale=${v.size}:flags=lanczos${v.blur ? `,gblur=sigma=${v.blur}` : ''}`;
  const mp4 = join(outDir, `${v.name}.mp4`);
  const webm = join(outDir, `${v.name}.webm`);

  // H.264 in two passes, so the file lands on the target size.
  const h264 = ['-filter_complex', filter, '-an', '-c:v', 'libx264', '-preset', 'veryslow', '-b:v', v.h264];
  ffmpeg(...h264, '-pass', '1', '-passlogfile', passLog, '-f', 'mp4', process.platform === 'win32' ? 'NUL' : '/dev/null');
  ffmpeg(...h264, '-maxrate', v.h264, '-bufsize', v.h264, '-pass', '2', '-passlogfile', passLog, '-profile:v', 'high', '-level:v', '4.0', '-movflags', '+faststart', mp4);

  ffmpeg('-filter_complex', filter, '-an', '-c:v', 'libsvtav1', '-preset', '3', '-svtav1-params', `loglevel=0:rc=1:tbr=${v.av1}`, webm);

  for (const file of [webm, mp4]) console.log(`${file}: ${Math.round(statSync(file).size / 1024)} KB`);
}

// Poster: the loop's first frame, at the desktop video's size.
ffmpeg('-ss', String(START), '-frames:v', '1', '-vf', 'scale=1920:1080:flags=lanczos', '-q:v', '2', 'src/assets/hero-poster.jpg');
console.log('src/assets/hero-poster.jpg');

for (const suffix of ['-0.log', '-0.log.mbtree']) rmSync(passLog + suffix, { force: true });
