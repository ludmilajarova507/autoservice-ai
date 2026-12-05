import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import ffmpegStatic from "ffmpeg-static";

const projectRoot = process.cwd();
const remotionFfmpeg = path.join(
  projectRoot,
  "node_modules",
  "@remotion",
  "compositor-win32-x64-msvc",
  "ffmpeg.exe"
);

const ffmpegPath = fs.existsSync(remotionFfmpeg)
  ? remotionFfmpeg
  : ffmpegStatic;

if (!ffmpegPath) {
  throw new Error("Не найден бинарный файл ffmpeg.");
}

const inputVideo = path.join(projectRoot, "video", "out", "hero-master.mp4");
const outDirVideos = path.join(projectRoot, "public", "videos");
const outDirImages = path.join(projectRoot, "public", "images");

if (!fs.existsSync(inputVideo)) {
  throw new Error(
    `Исходный файл ${inputVideo} не найден. Сначала выполните video:render.`
  );
}

fs.mkdirSync(outDirVideos, { recursive: true });
fs.mkdirSync(outDirImages, { recursive: true });

const mp4Target = path.join(outDirVideos, "hero-bg.mp4");
const webmTarget = path.join(outDirVideos, "hero-bg.webm");
const posterTarget = path.join(outDirImages, "hero-poster.jpg");

console.log(
  `[ffmpeg] Используется бинарник: ${path.relative(projectRoot, ffmpegPath)}`
);
console.log(
  "[ffmpeg] Сжатие MP4 (1280x720, H.264 Main, yuv420p TV range, faststart, без звука)..."
);
execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i",
    inputVideo,
    "-vf",
    "scale=1280:720:flags=lanczos,format=yuv420p",
    "-c:v",
    "libx264",
    "-profile:v",
    "main",
    "-level",
    "3.1",
    "-pix_fmt",
    "yuv420p",
    "-color_range",
    "tv",
    "-crf",
    "23",
    "-preset",
    "medium",
    "-movflags",
    "+faststart",
    "-an",
    mp4Target,
  ],
  { stdio: "inherit" }
);

console.log("[ffmpeg] Сжатие WebM (1280x720, VP9, yuv420p, без звука)...");
execFileSync(
  ffmpegPath,
  [
    "-y",
    "-i",
    inputVideo,
    "-vf",
    "scale=1280:720:flags=lanczos,format=yuv420p",
    "-c:v",
    "libvpx-vp9",
    "-crf",
    "33",
    "-b:v",
    "0",
    "-deadline",
    "good",
    "-cpu-used",
    "3",
    "-an",
    webmTarget,
  ],
  { stdio: "inherit" }
);

console.log("[ffmpeg] Извлечение постера hero-poster.jpg...");
execFileSync(
  ffmpegPath,
  [
    "-y",
    "-ss",
    "0.5",
    "-i",
    inputVideo,
    "-vf",
    "scale=1280:720:flags=lanczos",
    "-frames:v",
    "1",
    "-q:v",
    "2",
    posterTarget,
  ],
  { stdio: "inherit" }
);

for (const filePath of [mp4Target, webmTarget, posterTarget]) {
  const sizeKb = Math.round(fs.statSync(filePath).size / 1024);
  console.log(
    `[ffmpeg] Готово: ${path.relative(projectRoot, filePath)} (${sizeKb} KB)`
  );
}
