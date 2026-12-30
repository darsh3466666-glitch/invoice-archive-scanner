/* DocQuadNet-256 worker — model: MakeACopy (egdels/makeacopy), Apache-2.0.
   Official NCNN weights converted to ONNX; outputs verified against NCNN runtime.
   Input: Float32Array NCHW [1,3,256,256] RGB 0..1, black letterbox (as training).
   Output: corner heatmaps [4,64,64] + mask logits [1,64,64]. */
'use strict';
let sessionPromise = null;
function baseUrl() {
  // worker lives in vendor/, assets are siblings
  return new URL('./', self.location.href).href;
}
async function init() {
  if (!sessionPromise) {
    sessionPromise = (async () => {
      importScripts(baseUrl() + 'ort/ort.min.js');
      self.ort.env.wasm.wasmPaths = baseUrl() + 'ort/';
      self.ort.env.wasm.numThreads = 1;
      const res = await fetch(baseUrl() + 'model/docquadnet256.onnx');
      if (!res.ok) throw new Error('model fetch ' + res.status);
      const buf = await res.arrayBuffer();
      return await self.ort.InferenceSession.create(buf, { executionProviders: ['wasm'] });
    })();
    sessionPromise.catch(() => { sessionPromise = null; });
  }
  return sessionPromise;
}
self.onmessage = async (e) => {
  const { id, input } = e.data || {};
  try {
    const session = await init();
    const tensor = new self.ort.Tensor('float32', input, [1, 3, 256, 256]);
    const out = await session.run({ in0: tensor });
    const heat = out.out0.data, mask = out.out1.data;
    self.postMessage({ id, ok: true, heat, mask }, [heat.buffer, mask.buffer]);
  } catch (err) {
    self.postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
