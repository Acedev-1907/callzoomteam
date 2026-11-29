/**
 * Creates a real-time skin-retouch (blemish & acne removal) video track
 * with dynamically adjustable smoothing intensity (level: 0..100).
 */
export function createBeautyVideoTrack(rawStream, initialLevel = 65) {
  const rawTrack = rawStream?.getVideoTracks?.()[0];
  if (!rawTrack) return null;

  const settings = rawTrack.getSettings?.() || {};
  const width = settings.width || 1280;
  const height = settings.height || 720;

  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.srcObject = new MediaStream([rawTrack]);
  video.play().catch(() => {});

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });

  const smoothCanvas = document.createElement("canvas");
  smoothCanvas.width = width;
  smoothCanvas.height = height;
  const smoothCtx = smoothCanvas.getContext("2d");

  const maskW = 160;
  const maskH = 120;
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = maskW;
  sampleCanvas.height = maskH;
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  const maskCanvas = document.createElement("canvas");
  maskCanvas.width = maskW;
  maskCanvas.height = maskH;
  const maskCtx = maskCanvas.getContext("2d");
  const maskImg = maskCtx.createImageData(maskW, maskH);

  let currentLevel = Math.max(0, Math.min(100, initialLevel));
  let stopped = false;
  let timerId = null;

  const drawFrame = () => {
    if (stopped) return;
    if (video.readyState >= 2) {
      if (video.videoWidth && video.videoWidth !== canvas.width) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        smoothCanvas.width = video.videoWidth;
        smoothCanvas.height = video.videoHeight;
      }
      const w = canvas.width;
      const h = canvas.height;
      const t = currentLevel / 100; // 0..1

      if (t <= 0.01) {
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.filter = "none";
        ctx.drawImage(video, 0, 0, w, h);
      } else {
        // 1. Detect skin pixels on 160x120 sample (protecting dark eyes/eyebrows/glasses)
        sampleCtx.drawImage(video, 0, 0, maskW, maskH);
        const pixels = sampleCtx.getImageData(0, 0, maskW, maskH).data;
        const out = maskImg.data;

        for (let i = 0; i < pixels.length; i += 4) {
          const r = pixels[i];
          const g = pixels[i + 1];
          const b = pixels[i + 2];

          const luma = 0.299 * r + 0.587 * g + 0.114 * b;
          const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
          const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;

          const isSkin =
            luma >= 65 &&
            r > 65 &&
            r > b + 10 &&
            cb >= 75 &&
            cb <= 128 &&
            cr >= 133 &&
            cr <= 176;

          out[i] = 255;
          out[i + 1] = 255;
          out[i + 2] = 255;
          out[i + 3] = isSkin ? 235 : 0;
        }
        maskCtx.putImageData(maskImg, 0, 0);

        // 2. Smooth-skin layer scaled by intensity (blur 2px..14px, brightness 1.02..1.11)
        const blurPx = (2 + t * 12).toFixed(1);
        const brightness = (1.02 + t * 0.09).toFixed(2);
        const overlayAlpha = 0.25 + t * 0.7;

        smoothCtx.globalCompositeOperation = "source-over";
        smoothCtx.clearRect(0, 0, w, h);
        smoothCtx.filter = `blur(${blurPx}px) brightness(${brightness}) saturate(1.04)`;
        smoothCtx.drawImage(video, 0, 0, w, h);

        smoothCtx.globalCompositeOperation = "destination-in";
        smoothCtx.filter = "blur(4px)";
        smoothCtx.drawImage(maskCanvas, 0, 0, w, h);
        smoothCtx.filter = "none";
        smoothCtx.globalCompositeOperation = "source-over";

        // 3. Draw sharp HD base, then composite smooth skin
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.filter = "brightness(1.03) contrast(1.04) saturate(1.04)";
        ctx.drawImage(video, 0, 0, w, h);

        ctx.globalAlpha = overlayAlpha;
        ctx.filter = "none";
        ctx.drawImage(smoothCanvas, 0, 0, w, h);

        ctx.globalAlpha = 1;
      }
    }
    timerId = setTimeout(drawFrame, 1000 / 24);
  };

  drawFrame();

  const outStream = canvas.captureStream(24);
  const beautyTrack = outStream.getVideoTracks()[0];

  const setLevel = (nextLevel) => {
    currentLevel = Math.max(0, Math.min(100, Number(nextLevel) || 0));
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (timerId) clearTimeout(timerId);
    try {
      beautyTrack?.stop();
    } catch {}
    video.srcObject = null;
  };

  return { track: beautyTrack, setLevel, stop };
}
