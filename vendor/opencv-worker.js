/* OpenCV.js worker (@techstark/opencv-js 5.0.0-release.1, Apache-2.0).
   Ops: warpPerspective, shadow removal (morphological background estimate + division). */
'use strict';
let ready = null;
function init() {
  if (!ready) {
    ready = new Promise((resolve, reject) => {
      try {
        importScripts(new URL('./opencv/opencv.js', self.location.href).href);
      } catch (e) { reject(e); return; }
      const cv = self.cv;
      if (cv && typeof cv.then === 'function') { cv.then(resolve, reject); return; }
      if (cv && cv.Mat) { resolve(cv); return; }
      cv.onRuntimeInitialized = () => resolve(cv);
      setTimeout(() => { if (cv && cv.Mat) resolve(cv); else reject(new Error('opencv init timeout')); }, 60000);
    });
    ready.catch(() => { ready = null; });
  }
  return ready;
}
function warp(cv, msg) {
  const { width, height, data, pts } = msg;
  const src = cv.matFromImageData({ data: new Uint8ClampedArray(data), width, height });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const P = pts.map(p => ({ x: p.x * width, y: p.y * height }));
  let ow = Math.round(Math.max(dist(P[0], P[1]), dist(P[3], P[2])));
  let oh = Math.round(Math.max(dist(P[0], P[3]), dist(P[1], P[2])));
  const cap = Math.min(1, 1900 / Math.max(ow, oh));
  ow = Math.max(60, Math.round(ow * cap)); oh = Math.max(60, Math.round(oh * cap));
  const srcTri = cv.matFromArray(4, 1, cv.CV_32FC2, [P[0].x, P[0].y, P[1].x, P[1].y, P[2].x, P[2].y, P[3].x, P[3].y]);
  const dstTri = cv.matFromArray(4, 1, cv.CV_32FC2, [0, 0, ow - 1, 0, ow - 1, oh - 1, 0, oh - 1]);
  const M = cv.getPerspectiveTransform(srcTri, dstTri);
  const dst = new cv.Mat();
  cv.warpPerspective(src, dst, M, new cv.Size(ow, oh), cv.INTER_LINEAR, cv.BORDER_CONSTANT, new cv.Scalar(255, 255, 255, 255));
  const out = new Uint8ClampedArray(dst.data);
  src.delete(); dst.delete(); srcTri.delete(); dstTri.delete(); M.delete();
  return { width: ow, height: oh, data: out.buffer };
}
function shadow(cv, msg) {
  const { width, height, data } = msg;
  const src = cv.matFromImageData({ data: new Uint8ClampedArray(data), width, height });
  const rgb = new cv.Mat(); cv.cvtColor(src, rgb, cv.COLOR_RGBA2RGB);
  // background estimate: morphological closing with large kernel, then blur
  const k = Math.max(15, Math.round(Math.min(width, height) / 30)) | 1;
  const kernel = cv.getStructuringElement(cv.MORPH_ELLIPSE, new cv.Size(k, k));
  const bg = new cv.Mat();
  cv.morphologyEx(rgb, bg, cv.MORPH_CLOSE, kernel);
  cv.GaussianBlur(bg, bg, new cv.Size(0, 0), k / 3);
  // divide by background, capped gain so light ink is preserved
  const fsrc = new cv.Mat(), fbg = new cv.Mat(), norm = new cv.Mat();
  rgb.convertTo(fsrc, cv.CV_32FC3); bg.convertTo(fbg, cv.CV_32FC3);
  cv.divide(fsrc, fbg, norm, 255);
  // blend: 80% normalized + 20% original keeps faint handwriting
  const blended = new cv.Mat();
  cv.addWeighted(norm, 0.8, fsrc, 0.2, 0, blended);
  // limited local contrast (CLAHE on L channel) + mild sharpen
  const u8 = new cv.Mat(); blended.convertTo(u8, cv.CV_8UC3);
  const lab = new cv.Mat(); cv.cvtColor(u8, lab, cv.COLOR_RGB2Lab);
  const chans = new cv.MatVector(); cv.split(lab, chans);
  const clahe = new cv.CLAHE(1.6, new cv.Size(8, 8));
  clahe.apply(chans.get(0), chans.get(0));
  cv.merge(chans, lab);
  const outRgb = new cv.Mat(); cv.cvtColor(lab, outRgb, cv.COLOR_Lab2RGB);
  const sharp = new cv.Mat();
  const blur = new cv.Mat(); cv.GaussianBlur(outRgb, blur, new cv.Size(0, 0), 1.2);
  cv.addWeighted(outRgb, 1.35, blur, -0.35, 0, sharp);
  const rgba = new cv.Mat(); cv.cvtColor(sharp, rgba, cv.COLOR_RGB2RGBA);
  const out = new Uint8ClampedArray(rgba.data);
  [src, rgb, bg, fsrc, fbg, norm, blended, u8, lab, outRgb, sharp, blur, rgba, kernel].forEach(m => m.delete());
  chans.delete(); clahe.delete();
  return { width, height, data: out.buffer };
}
self.onmessage = async (e) => {
  const msg = e.data || {};
  try {
    const cv = await init();
    const r = msg.op === 'warp' ? warp(cv, msg) : shadow(cv, msg);
    self.postMessage({ id: msg.id, ok: true, width: r.width, height: r.height, data: r.data }, [r.data]);
  } catch (err) {
    self.postMessage({ id: msg.id, ok: false, error: String(err && err.message || err) });
  }
};
