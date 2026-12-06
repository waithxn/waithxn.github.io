// video-tools.js - trim a video and turn the selection into a GIF.
// Everything happens in the browser. The file is never uploaded anywhere.
//
// GIFs: seek the <video> to each frame time, draw it onto a canvas, and hand
// the canvas to gif.js (js/vendor/gif.js) which does the encoding in workers.
// Trimmed clips: play the selection while a MediaRecorder records it, so it
// takes as long as the clip itself and is saved as WebM.

const ROOT = '../';

const fileInput = document.getElementById('file');
const video = document.getElementById('video');
const startInput = document.getElementById('start');
const endInput = document.getElementById('end');
const fpsSelect = document.getElementById('fps');
const widthSelect = document.getElementById('width');
const qualitySelect = document.getElementById('quality');
const previewBtn = document.getElementById('preview');
const gifBtn = document.getElementById('make-gif');
const clipBtn = document.getElementById('make-clip');
const statusEl = document.getElementById('status');
const progressEl = document.getElementById('progress');
const resultEl = document.getElementById('result');

let videoUrl = null;     // object URL of the chosen file
let fileName = 'clip';   // original name, used for downloads

// ---------- Loading a file ----------

fileInput.addEventListener('change', () => {
  const file = fileInput.files[0];
  if (!file) return;

  if (videoUrl) URL.revokeObjectURL(videoUrl);
  videoUrl = URL.createObjectURL(file);
  fileName = file.name.replace(/\.[^.]+$/, '');
  video.src = videoUrl;
  resultEl.replaceChildren();
  setStatus('Loading video...');
});

video.addEventListener('loadedmetadata', () => {
  startInput.value = '0';
  endInput.value = Math.min(video.duration, 5).toFixed(1);
  startInput.max = endInput.max = video.duration.toFixed(1);
  setBusy(false);
  setStatus('Duration ' + video.duration.toFixed(1) + ' seconds. Pick a start and end time.');
});

video.addEventListener('error', () => {
  setStatus('This browser cannot play that file. Try an MP4 (H.264) or WebM.');
});

// ---------- Selecting a range ----------

document.getElementById('set-start').addEventListener('click', () => {
  startInput.value = video.currentTime.toFixed(1);
});
document.getElementById('set-end').addEventListener('click', () => {
  endInput.value = video.currentTime.toFixed(1);
});

// Returns { start, end } in seconds, or null (with a message) if invalid
function getRange() {
  const start = Number(startInput.value);
  const end = Math.min(Number(endInput.value), video.duration);
  if (!(start >= 0) || !(end > start)) {
    setStatus('The end time must be later than the start time.');
    return null;
  }
  return { start, end };
}

// Play only the selected part, then stop at the end
let stopAt = null;
previewBtn.addEventListener('click', async () => {
  const range = getRange();
  if (!range) return;
  await seekTo(range.start);
  stopAt = range.end;
  video.play();
});
video.addEventListener('timeupdate', () => {
  if (stopAt !== null && video.currentTime >= stopAt) {
    video.pause();
    stopAt = null;
  }
});

// ---------- Making the GIF ----------

gifBtn.addEventListener('click', async () => {
  const range = getRange();
  if (!range) return;

  const fps = Number(fpsSelect.value);
  const width = Number(widthSelect.value);
  const height = Math.round(width * video.videoHeight / video.videoWidth);
  const frameCount = Math.max(1, Math.floor((range.end - range.start) * fps));

  if (frameCount > 300 &&
      !confirm(frameCount + ' frames will make a large GIF and may be slow. Continue?')) return;

  setBusy(true);
  resultEl.replaceChildren();
  video.pause();

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });

  const gif = new GIF({
    workers: 2,
    quality: Number(qualitySelect.value), // lower number = better colours, bigger file
    width,
    height,
    workerScript: ROOT + 'js/vendor/gif.worker.js',
  });

  // First half of the progress bar: grabbing frames
  for (let i = 0; i < frameCount; i++) {
    await seekTo(range.start + i / fps);
    ctx.drawImage(video, 0, 0, width, height);
    gif.addFrame(ctx, { copy: true, delay: Math.round(1000 / fps) });
    setProgress(i / frameCount / 2);
    setStatus('Capturing frame ' + (i + 1) + ' of ' + frameCount + '...');
  }

  // Second half: encoding
  gif.on('progress', fraction => {
    setProgress(0.5 + fraction / 2);
    setStatus('Encoding GIF...');
  });
  gif.on('finished', blob => {
    showGif(blob, width, height);
    setBusy(false);
  });
  gif.render();
});

function showGif(blob, width, height) {
  const url = URL.createObjectURL(blob);

  const img = document.createElement('img');
  img.src = url;
  img.alt = 'The finished GIF';
  img.width = width;
  img.height = height;

  const size = document.createElement('p');
  size.textContent = width + ' x ' + height + ', ' + (blob.size / 1024 / 1024).toFixed(2) + ' MB. ';
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName + '.gif';
  link.className = 'button';
  link.textContent = 'Download GIF';
  size.append(link);

  resultEl.replaceChildren(img, size);
  setStatus('Done.');
  setProgress(1);
}

// ---------- Saving the trimmed clip ----------

clipBtn.addEventListener('click', async () => {
  const range = getRange();
  if (!range) return;

  if (!video.captureStream || !window.MediaRecorder) {
    setStatus('Saving a trimmed clip is not supported in this browser. Try Chrome or Firefox.');
    return;
  }

  setBusy(true);
  setStatus('Recording the clip. This takes as long as the clip, so keep this tab open.');

  const mimeType = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
    .find(type => MediaRecorder.isTypeSupported(type));
  const recorder = new MediaRecorder(video.captureStream(), { mimeType });
  const chunks = [];
  recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: 'video/webm' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName + '-trimmed.webm';
    link.click();
    setStatus('Done. The trimmed clip was saved as ' + link.download + '.');
    setBusy(false);
  };

  await seekTo(range.start);
  recorder.start();
  await video.play();

  // Check every frame whether we have reached the end of the selection
  (function watch() {
    if (video.currentTime >= range.end || video.ended) {
      video.pause();
      recorder.stop();
    } else {
      requestAnimationFrame(watch);
    }
  })();
});

// ---------- Helpers ----------

// Move the video to a time and wait until that frame is ready
function seekTo(time) {
  return new Promise(resolve => {
    if (Math.abs(video.currentTime - time) < 0.001) return resolve();
    video.addEventListener('seeked', () => resolve(), { once: true });
    video.currentTime = time;
  });
}

function setStatus(text) { statusEl.textContent = text; }
function setProgress(fraction) { progressEl.value = fraction; }

function setBusy(value) {
  const noVideo = !video.duration;
  for (const button of [previewBtn, gifBtn, clipBtn]) button.disabled = value || noVideo;
  progressEl.hidden = !value && progressEl.value === 0;
}
