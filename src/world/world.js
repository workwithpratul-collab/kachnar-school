// The paper world: loads a scene, folds it up and down, and draws it.
import scenes from "../data/scenes.json";
import { clamp, fold, look, onto } from "./maths.js";
import { JOINTS, lensF, paperF, paperV, quadV } from "./shaders.js";

/** @typedef {import("./maths.js").V3} V3 */
/** @typedef {{name:string,p:number[],d:number[],a:number,t0:number,t1:number,mode:string}} Joint */
/** @typedef {{n:number,i:number,max:number,ground:number[],sky:number[],joints:Joint[],at:Record<string,number[][]>}} Scene */
/** @typedef {{move?:number[],turn?:number,size?:number}} Pose */

const S = /** @type {Record<string, Scene>} */ (/** @type {unknown} */ (scenes));
/** How far apart two stops of the day stand. */
export const STEP = 10;

/** @param {WebGL2RenderingContext} gl @param {string} v @param {string} f */
function program(gl, v, f) {
  const p = /** @type {WebGLProgram} */ (gl.createProgram());
  for (const [kind, src] of /** @type {[number,string][]} */ ([
    [gl.VERTEX_SHADER, v],
    [gl.FRAGMENT_SHADER, f],
  ])) {
    const s = /** @type {WebGLShader} */ (gl.createShader(kind));
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(p, s);
  }
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS))
    throw new Error(gl.getProgramInfoLog(p) || "The shader did not link");
  /** @type {Record<string, WebGLUniformLocation>} */
  const at = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const u = /** @type {WebGLActiveInfo} */ (gl.getActiveUniform(p, i));
    const name = u.name.replace("[0]", "");
    at[name] = /** @type {WebGLUniformLocation} */ (gl.getUniformLocation(p, u.name));
  }
  return { p, at };
}

/** Undoes the packing: every column was stored as the step from the row before. @param {ArrayBuffer} b @param {Scene} s */
function unpack(b, s) {
  let o = 0;
  /** @template {Int16Array|Uint16Array|Uint8Array} T @param {new (b: ArrayBuffer) => T} K @param {number} size @param {number} n @returns {T} */
  const column = (K, size, n) => {
    const a = new K(b.slice(o, o + n * size));
    o += n * size;
    for (let i = 1; i < n; i++) a[i] += a[i - 1];
    return a;
  };
  const { n } = s;
  const c = [
    ...[0, 1, 2].map(() => column(Int16Array, 2, n)),
    ...[0, 1].map(() => column(Uint16Array, 2, n)),
    ...[0, 1].map(() => column(Int16Array, 2, n)),
    ...Array.from({ length: 8 }, () => column(Uint8Array, 1, n)),
  ];
  const SIZE = 24;
  const out = new ArrayBuffer(n * SIZE);
  const v = new DataView(out);
  for (let i = 0; i < n; i++) {
    const q = i * SIZE;
    for (let k = 0; k < 3; k++) v.setInt16(q + k * 2, c[k][i], true);
    v.setUint16(q + 8, c[3][i], true);
    v.setUint16(q + 10, c[4][i], true);
    v.setInt16(q + 12, c[5][i], true);
    v.setInt16(q + 14, c[6][i], true);
    for (let k = 0; k < 8; k++) v.setUint8(q + 16 + k, c[7 + k][i]);
  }
  const index = new Uint16Array(b.slice(o, o + s.i * 2));
  for (let i = 1; i < s.i; i++) index[i] += index[i - 1];
  return { out, index, SIZE };
}

/** A small sheet of paper fibres, made here so it never has to be downloaded. @param {WebGL2RenderingContext} gl */
function fibres(gl) {
  const N = 256;
  let seed = 9;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const a = new Float32Array(N * N);
  for (let i = 0; i < N * N; i++) a[i] = rnd() * 0.5;
  for (let i = 0; i < 2600; i++) {
    let x = rnd() * N;
    let y = rnd() * N;
    let t = rnd() * 6.283;
    const w = 0.12 + rnd() * 0.3;
    for (let k = 0; k < 26; k++) {
      a[(((y | 0) + N) % N) * N + (((x | 0) + N) % N)] += w;
      x += Math.cos(t);
      y += Math.sin(t);
      t += (rnd() - 0.5) * 0.35;
    }
  }
  const b = new Uint8Array(N * N);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      let s = 0;
      for (const [dx, dy, w] of [
        [0, 0, 4],
        [1, 0, 1],
        [N - 1, 0, 1],
        [0, 1, 1],
        [0, N - 1, 1],
      ])
        s += a[((y + dy) % N) * N + ((x + dx) % N)] * w;
      b[y * N + x] = clamp(s / 8 / 1.1) * 255;
    }
  const t = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, t);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, N, N, 0, gl.RED, gl.UNSIGNED_BYTE, b);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return t;
}

export class World {
  /** @param {HTMLCanvasElement} canvas @param {{base:string, small:boolean}} o */
  constructor(canvas, { base, small }) {
    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, powerPreference: "high-performance" });
    if (!gl) throw new Error("no WebGL2");
    this.gl = gl;
    this.canvas = canvas;
    this.base = base;
    this.small = small;
    this.paper = program(gl, paperV, paperF);
    this.lens = program(gl, quadV, lensF);
    this.grain = fibres(gl);
    /** @type {Map<string, any>} */
    this.ready = new Map();
    /** @type {Map<string, Promise<any>>} */
    this.asked = new Map();
    this.jp = new Float32Array(JOINTS * 3);
    this.jd = new Float32Array(JOINTS * 4);
    this.jo = new Float32Array(JOINTS * 4);
    this.day = [1.35, 1.2, 1.02];
    this.tint = [0.93, 0.48, 0.02];
    this.soft = 1;
    /** How far colour has spread over a fresh page. */
    this.bloom = 1;
    this.w = this.h = 1;
    /** @type {WebGLVertexArrayObject|null} */
    this.sheet = null;
    this.vp = new Float32Array(16);
    // the sheet a child draws on, before anything stands up
    this.page = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.page);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    this.pageOn = 0;
    /** how far the sky has been pulled up, 0 to 1 */
    this.rise = 1;
    // ground and sky beyond the scenes: two large sheets
    const F = 3000;
    const far = [
      [-10, -10, 0, 3],
      [10, -10, 0, 3],
      [10, 10, 0, 3],
      [-10, 10, 0, 3],
      [-10, 3.55, 0, 4],
      [10, 3.55, 0, 4],
      [10, 3.55, 10.9, 4],
      [-10, 3.55, 10.9, 4],
    ];
    const v = new DataView(new ArrayBuffer(8 * 24));
    far.forEach(([x, y, z, k], i) => {
      const q = i * 24;
      v.setInt16(q, x * F, true);
      v.setInt16(q + 2, y * F, true);
      v.setInt16(q + 4, (z - (k === 3 ? 0.012 : 0)) * F, true);
      const c = k === 3 ? [246, 244, 237] : [131, 193, 231];
      v.setInt8(q + 16, 0);
      v.setInt8(q + 17, k === 3 ? 0 : -127);
      v.setInt8(q + 18, k === 3 ? 127 : 0);
      c.forEach((a, j) => v.setUint8(q + 19 + j, a));
      v.setUint8(q + 22, k === 3 ? 1 : 0);
      v.setUint8(q + 23, k);
    });
    this.beyond = this.mesh(v.buffer, new Uint16Array([0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]), 24);
    this.blank = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));
  }

  /** @param {ArrayBuffer} data @param {Uint16Array} index @param {number} size */
  mesh(data, index, size) {
    const { gl } = this;
    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    /** @type {[number, number, boolean, number][]} */
    const parts = [
      [3, gl.SHORT, false, 0],
      [2, gl.UNSIGNED_SHORT, true, 8],
      [2, gl.SHORT, false, 12],
      [3, gl.BYTE, true, 16],
      [3, gl.UNSIGNED_BYTE, true, 19],
      [2, gl.UNSIGNED_BYTE, false, 22],
    ];
    parts.forEach(([n, type, norm, at], i) => {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, n, type, norm, size, at);
    });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, index, gl.STATIC_DRAW);
    gl.bindVertexArray(null);
    return { vao, n: index.length };
  }

  /** Fetches a scene once. @param {string} id */
  load(id) {
    let p = this.asked.get(id);
    if (!p) {
      p = this.fetch(id).catch((e) => {
        this.asked.delete(id);
        throw e;
      });
      this.asked.set(id, p);
    }
    return p;
  }
  /** @param {string} id */
  async fetch(id) {
    const { gl, base } = this;
    const s = S[id];
    const [bin, pic] = await Promise.all([
      fetch(`${base}day/s${id}.bin`).then(async (r) => {
        if (!r.ok || !r.body) throw new Error(`scene ${id}`);
        return new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();
      }),
      fetch(`${base}day/l${id}${this.small ? "-s" : ""}.webp`)
        .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(`light ${id}`))))
        .then((b) => createImageBitmap(b, { imageOrientation: "flipY", colorSpaceConversion: "none", premultiplyAlpha: "none" })),
    ]);
    const { out, index, SIZE } = unpack(bin, s);
    const light = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, light);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB8, gl.RGB, gl.UNSIGNED_BYTE, pic);
    pic.close();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    const got = { ...this.mesh(out, index, SIZE), light, s };
    this.ready.set(id, got);
    return got;
  }
  /** @param {string} id */
  has(id) {
    return this.ready.has(id);
  }
  /** @param {HTMLCanvasElement} c */
  draw(c) {
    const { gl } = this;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.page);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  /** @param {number} w @param {number} h in real pixels */
  size(w, h) {
    if (w === this.w && h === this.h) return;
    const { gl } = this;
    this.w = this.canvas.width = w;
    this.h = this.canvas.height = h;
    for (const t of [this.pic, this.depth]) if (t) gl.deleteTexture(t);
    for (const f of [this.many, this.one]) if (f) gl.deleteFramebuffer(f);
    for (const r of [this.rc, this.rd]) if (r) gl.deleteRenderbuffer(r);
    const tex = (/** @type {number} */ inner, /** @type {number} */ fmt, /** @type {number} */ type, /** @type {number} */ filter) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, inner, w, h, 0, fmt, type, null);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      return t;
    };
    this.pic = tex(gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR);
    this.depth = tex(gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST);
    this.one = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.one);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.pic, 0);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.depth, 0);
    const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    this.rc = gl.createRenderbuffer();
    this.rd = gl.createRenderbuffer();
    this.many = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.many);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rc);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, this.rc);
    gl.bindRenderbuffer(gl.RENDERBUFFER, this.rd);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rd);
  }

  /** @param {V3} eye @param {V3} to @param {number} tan @param {V3} [up] */
  see(eye, to, tan, up) {
    this.vp = look(eye, to, tan, this.w / this.h, up);
    this.focus = Math.hypot(eye[0] - to[0], eye[1] - to[1], eye[2] - to[2]);
    this.eye = eye;
  }
  /** Where a named place of a scene is on a screen of w by h. @param {string} id @param {number} i @param {string} name @param {number} w @param {number} h */
  place(id, i, name, w, h) {
    return S[id].at[name]?.map((p) => onto(this.vp, [p[0] + i * STEP, p[1], p[2]], w, h));
  }

  /** @param {{id:string,i:number,open:number,pose:Record<string,Pose>}[]} list what stands where, and how far open it is */
  render(list) {
    const { gl, paper, w, h } = this;
    const u = paper.at;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.many ?? null);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.7, 0.84, 0.93, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);
    gl.useProgram(paper.p);
    gl.uniform1i(u.light, 0);
    gl.uniform1i(u.grain, 1);
    gl.uniform1i(u.page, 2);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.grain);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, this.page);
    gl.uniformMatrix4fv(u.vp, false, this.vp);
    gl.uniform3fv(u.day, this.day);
    gl.uniform3fv(u.tint, this.tint);
    gl.uniform3f(u.sunDir, -0.45, -0.6, 0.66);
    gl.uniform1f(u.pageOn, this.pageOn);
    gl.uniform1f(u.bloom, this.bloom);
    gl.uniform1f(u.rise, this.rise);
    gl.activeTexture(gl.TEXTURE0);
    // everything beyond the scenes follows the eye
    gl.bindTexture(gl.TEXTURE_2D, this.blank);
    gl.uniform1f(u.top, 1);
    gl.uniform1f(u.open, 0);
    gl.uniform3f(u.base, 1, 1, 1);
    gl.uniform3f(u.baseSky, 1, 1, 1);
    this.put(this.beyond, [{ p: [0, 3.35, 0], d: [1, 0, 0], a: 0, o: [0, 0, 0], s: 4 }], this.eye?.[0] ?? 0);
    for (const { id, i, open, pose } of list) {
      const got = this.ready.get(id);
      if (!got) continue;
      /** @type {Scene} */
      const s = got.s;
      gl.bindTexture(gl.TEXTURE_2D, got.light);
      gl.uniform1f(u.top, s.max);
      gl.uniform1f(u.open, clamp(open * 1.5 - 0.5));
      gl.uniform3fv(u.base, s.ground);
      gl.uniform3fv(u.baseSky, s.sky);
      const joints = s.joints.map((j) => {
        const t = clamp((open * 1.0 - j.t0) / (j.t1 - j.t0));
        const p = pose[j.name];
        const free = j.a === 0;
        const drop = j.mode === "drop";
        const up = fold(t);
        return {
          p: j.p,
          d: p?.turn ? [0, 1, 0] : j.d,
          a: p?.turn ?? (free ? 0 : (-j.a * Math.PI * (1 - up)) / 180),
          o: [p?.move?.[0] ?? 0, p?.move?.[1] ?? 0, (p?.move?.[2] ?? 0) + (drop ? (1 - up) * 7 : 0)],
          s: (free && !drop ? Math.max(0.0001, up) : 1) * (p?.size ?? 1) * (open <= 0.001 ? 0 : 1),
        };
      });
      this.put(got, joints, i * STEP);
    }
    // from many samples to one, then through the lens
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, this.many ?? null);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.one ?? null);
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(this.lens.p);
    const l = this.lens.at;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.pic ?? null);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.depth ?? null);
    gl.uniform1i(l.pic, 0);
    gl.uniform1i(l.depth, 1);
    gl.uniform2f(l.px, 1 / w, 1 / h);
    gl.uniform1f(l.focus, this.focus ?? 10);
    gl.uniform1f(l.power, (this.soft * h) / 62);
    gl.uniform1f(l.shade, 0.32);
    this.sheet ??= this.flat();
    gl.bindVertexArray(this.sheet);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindVertexArray(null);
  }
  flat() {
    const { gl } = this;
    const v = gl.createVertexArray();
    gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    return v;
  }
  /** @param {{vao:WebGLVertexArrayObject|null,n:number}} m @param {{p:number[],d:number[],a:number,o:number[],s:number}[]} joints @param {number} x */
  put(m, joints, x) {
    const { gl, jp, jd, jo } = this;
    const u = this.paper.at;
    joints.forEach((j, k) => {
      jp.set(j.p, k * 3);
      jd.set(j.d, k * 4);
      jd[k * 4 + 3] = j.a;
      jo.set(j.o, k * 4);
      jo[k * 4 + 3] = j.s;
    });
    gl.uniform3fv(u.jp, jp);
    gl.uniform4fv(u.jd, jd);
    gl.uniform4fv(u.jo, jo);
    gl.uniform1f(u.x0, x);
    gl.bindVertexArray(m.vao);
    gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0);
  }
}
