'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Renderer, Triangle, Program, Mesh, Texture } from 'ogl';
import { gsap } from 'gsap';

import './MorphSlider.css';

const TRANSITIONS = { melt: 0, ripple: 1, shear: 2, swirl: 3 };

const DEFAULT_ITEMS = [
  {
    image: 'https://images.unsplash.com/photo-1782977389500-dd7adad33ebe?q=80&w=1600&auto=format&fit=crop',
    caption: 'One'
  },
  {
    image: 'https://images.unsplash.com/photo-1781499455083-6ccc3beb20cd?q=80&w=1600&auto=format&fit=crop',
    caption: 'Two'
  },
  {
    image: 'https://images.unsplash.com/photo-1776394254711-4a0d7345269a?q=80&w=1600&auto=format&fit=crop',
    caption: 'Three'
  },
  {
    image: 'https://images.unsplash.com/photo-1781242629922-6f39cc3671cd?q=80&w=1600&auto=format&fit=crop',
    caption: 'Four'
  }
];

const vertexShader = `
attribute vec2 position;
attribute vec2 uv;
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const fragmentShader = `
precision highp float;

uniform sampler2D tCurrent;
uniform sampler2D tNext;
uniform vec2 uResolution;
uniform vec2 uCurrentSize;
uniform vec2 uNextSize;
uniform vec2 uCurrentFocus;
uniform vec2 uNextFocus;
uniform float uProgress;
uniform float uDir;
uniform int uMode;
uniform float uIntensity;
uniform float uScale;
uniform float uAberration;
uniform float uDrift;
uniform float uTime;
uniform float uReduce;
uniform vec2 uPointer;
uniform vec3 uOverlay;

varying vec2 vUv;

const float PI = 3.14159265359;

float hash11(float p) {
  p = fract(p * 0.1031);
  p *= p + 33.33;
  p *= p + p;
  return fract(p);
}

float hash21(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.0;
    a *= 0.5;
  }
  return v;
}

mat2 rot(float a) {
  float s = sin(a);
  float c = cos(a);
  return mat2(c, -s, s, c);
}

vec2 coverUV(vec2 uv, vec2 res, vec2 img, vec2 focus) {
  float rA = res.x / max(res.y, 1.0);
  float iA = img.x / max(img.y, 1.0);
  vec2 s = vec2(1.0);
  float ratio = rA / max(iA, 0.0001);
  if (ratio > 1.0) {
    s.y = 1.0 / ratio;
  } else {
    s.x = ratio;
  }
  // Focus UV lands at screen center (like CSS object-position).
  // Note: do not name locals "half" — reserved in GLSL ES.
  vec2 f = clamp(focus, vec2(0.0), vec2(1.0));
  vec2 halfSpan = s * 0.5;
  f = clamp(f, halfSpan, vec2(1.0) - halfSpan);
  return (uv - 0.5) * s + f;
}

void main() {
  float p = clamp(uProgress, 0.0, 1.0);
  float env = sin(p * PI);

  vec2 uv = vUv;

  uv += vec2(sin(uTime * 0.25 + uv.y * 4.0), cos(uTime * 0.22 + uv.x * 4.0)) * uDrift * 0.008;
  uv = (uv - 0.5) * (1.0 - uDrift * 0.02 * sin(uTime * 0.4)) + 0.5;

  vec2 uvC = uv;
  vec2 uvN = uv;
  float m = smoothstep(0.0, 1.0, p);

  // Idle frames (p == 0) skip the fbm warp entirely — it only matters mid-transition.
  if (uReduce < 0.5 && p > 0.0001) {
    if (uMode == 3) {
      vec2 c = uv - 0.5;
      float r = length(c);
      float ang = env * uIntensity * 3.5 * (1.0 - r);
      uvC = rot(ang) * c + 0.5;
      uvN = rot(-ang) * c + 0.5;
      m = smoothstep(0.0, 1.0, p);
    } else if (uMode == 1) {
      float d = distance(uv, uPointer);
      float ring = p * 1.6;
      float wave = sin((d - ring) * 30.0) * env;
      vec2 dir = normalize(uv - uPointer + 1e-4);
      vec2 disp = dir * wave * uIntensity * 0.25;
      uvC = uv + disp;
      uvN = uv + disp * 0.6;
      m = 1.0 - smoothstep(ring - 0.03, ring + 0.03, d);
    } else if (uMode == 2) {
      float slices = 14.0;
      float row = floor(uv.y * slices);
      float rnd = hash11(row);
      vec2 disp = vec2((rnd - 0.5) * env * uIntensity * 0.6, 0.0);
      uvC = uv + disp;
      uvN = uv + disp;
      float localX = uDir > 0.0 ? uv.x : 1.0 - uv.x;
      float th = p * 1.5 - 0.25 + (rnd - 0.5) * 0.25;
      m = 1.0 - smoothstep(th - 0.06, th + 0.06, localX);
    } else {
      float nn = fbm(uv * uScale + uTime * 0.03);
      float warp = fbm(uv * uScale * 1.7 - uTime * 0.02);
      vec2 g = vec2(nn, warp) - 0.5;
      uvC = uv + g * uIntensity * 0.5 * p;
      uvN = uv - g * uIntensity * 0.5 * (1.0 - p);
      m = smoothstep(nn - 0.15, nn + 0.15, p);
    }
  }

  vec2 sC = coverUV(uvC, uResolution, uCurrentSize, uCurrentFocus);
  vec2 sN = coverUV(uvN, uResolution, uNextSize, uNextFocus);

  float ca = uReduce < 0.5 ? uAberration * env * 0.03 : 0.0;

  vec3 colC = vec3(
    texture2D(tCurrent, sC + vec2(ca, 0.0)).r,
    texture2D(tCurrent, sC).g,
    texture2D(tCurrent, sC - vec2(ca, 0.0)).b
  );
  vec3 colN = vec3(
    texture2D(tNext, sN + vec2(ca, 0.0)).r,
    texture2D(tNext, sN).g,
    texture2D(tNext, sN - vec2(ca, 0.0)).b
  );

  vec3 col = mix(colC, colN, m);

  float vig = smoothstep(1.25, 0.25, length(uv - 0.5));
  col = mix(col, uOverlay, (1.0 - vig) * 0.28);

  gl_FragColor = vec4(col, 1.0);
}
`;

function makeFallbackTexture(gl) {
  const size = 4;
  const data = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    data[i * 4] = 24;
    data[i * 4 + 1] = 24;
    data[i * 4 + 2] = 28;
    data[i * 4 + 3] = 255;
  }
  return new Texture(gl, { image: data, width: size, height: size, generateMipmaps: false });
}

/** Derive `/hero/foo-poster.jpg` from `/hero/foo.mp4?v=…`. */
function posterFromVideoSrc(src = '') {
  const path = String(src).split('?')[0];
  if (!/\.(mp4|webm|mov|m4v)$/i.test(path)) return null;
  return path.replace(/\.(mp4|webm|mov|m4v)$/i, '-poster.jpg');
}

/**
 * True when a still has blurred letterbox bars on the top and the bottom.
 * A real sky is smooth on its own, so the top edge is not enough — the
 * ground has to be flat as well. Calm horizons stay above the bottom cut.
 */
function stillHasEdgeBars(img) {
  try {
    const w = img.naturalWidth || img.width || 0;
    const h = img.naturalHeight || img.height || 0;
    if (w < 32 || h < 32) return false;
    const band = Math.max(4, Math.round(h * 0.08));
    const dw = 180;
    const canvas = document.createElement('canvas');
    canvas.width = dw;
    canvas.height = band * 3;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return false;
    const midY = Math.round((h - band) / 2);
    ctx.drawImage(img, 0, 0, w, band, 0, 0, dw, band);
    ctx.drawImage(img, 0, midY, w, band, 0, band, dw, band);
    ctx.drawImage(img, 0, h - band, w, band, 0, band * 2, dw, band);
    const { data } = ctx.getImageData(0, 0, dw, band * 3);
    const energy = (y0, y1) => {
      let sum = 0;
      let n = 0;
      for (let y = y0; y < y1; y += 2) {
        const row = y * dw * 4;
        for (let x = 0; x < dw - 2; x += 2) {
          const i = row + x * 4;
          const j = i + 8;
          sum +=
            Math.abs(data[i] - data[j]) +
            Math.abs(data[i + 1] - data[j + 1]) +
            Math.abs(data[i + 2] - data[j + 2]);
          n += 1;
        }
      }
      return n ? sum / n : 0;
    };
    const top = energy(0, band);
    const mid = energy(band, band * 2);
    const bot = energy(band * 2, band * 3);
    return mid >= 6 && top < mid * 0.45 && bot < mid * 0.28;
  } catch {
    return false;
  }
}

function hexToRgb(hex) {
  let h = (hex || '#000000').replace('#', '');
  if (h.length === 3) {
    h = h
      .split('')
      .map(c => c + c)
      .join('');
  }
  const n = parseInt(h, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

class MorphEngine {
  constructor(container, { items, startIndex, reducedMotion, getOptions, onIndexChange, dprCap }) {
    this.container = container;
    this.items = items;
    this.getOptions = getOptions;
    this.onIndexChange = onIndexChange;
    this.reducedMotion = reducedMotion;

    this.current = startIndex;
    this.nextIndex = startIndex;
    this.animating = false;
    this.dragging = false;
    this.dragDir = 0;
    this.shownIndex = startIndex;
    this.tween = null;
    /** Decoded stills, filled as each slide's file arrives. Same path for every index. */
    this.readyMedia = this.items.map(() => null);
    this.fetchMedia();

    // Full-screen triangle — MSAA buys nothing and costs fill-rate.
    this.renderer = new Renderer({
      alpha: false,
      antialias: false,
      powerPreference: 'high-performance',
      dpr: Math.min(window.devicePixelRatio || 1, dprCap)
    });
    this.active = true;
    this.lastFrame = 0;
    this.raf = 0;
    this.gl = this.renderer.gl;
    if (!this.gl) throw new Error('WebGL context unavailable');
    this.gl.clearColor(0.05, 0.05, 0.06, 1);

    this.canvas = this.gl.canvas;
    this.canvas.className = 'morph-slider-canvas';
    // Transparent until the visible slide has a picture: the server-rendered
    // poster underneath stays on screen instead of a black frame.
    this.canvas.style.opacity = '0';
    // Safety net: never leave the canvas hidden if a slide's first picture is slow.
    this.revealTimer = setTimeout(() => this.reveal(), 4000);
    container.appendChild(this.canvas);

    this.geometry = new Triangle(this.gl);

    this.textures = this.items.map(() => makeFallbackTexture(this.gl));
    this.sizes = this.items.map(() => [1, 1]);
    /** Cover focal point in media UV space (0–1). Default center. */
    this.focuses = this.items.map(item => {
      const f = item?.coverFocus;
      if (Array.isArray(f) && f.length >= 2) {
        return [
          Math.min(1, Math.max(0, Number(f[0]) || 0.5)),
          Math.min(1, Math.max(0, Number(f[1]) || 0.5)),
        ];
      }
      return [0.5, 0.5];
    });
    /** @type {Array<HTMLVideoElement | HTMLImageElement | null>} */
    this.media = this.items.map(() => null);
    /** True when the slide media must be re-uploaded each frame (gif / video). */
    this.animated = this.items.map(() => false);
    /** Video produced a new decoded frame since the last GPU upload. */
    this.frameDirty = this.items.map(() => false);
    /** Last uploaded `HTMLVideoElement.currentTime` (fallback path). */
    this.lastVideoTime = this.items.map(() => -1);
    /** `requestVideoFrameCallback` handles for cancel on destroy. */
    this.rvfcIds = this.items.map(() => null);
    /** Poster still bound; wait for the first real video frame before swapping. */
    this.videoPending = this.items.map(() => false);

    const opts = this.getOptions();
    this.program = new Program(this.gl, {
      vertex: vertexShader,
      fragment: fragmentShader,
      uniforms: {
        tCurrent: { value: this.textures[this.current] },
        tNext: { value: this.textures[this.current] },
        uResolution: { value: [1, 1] },
        uCurrentSize: { value: this.sizes[this.current] },
        uNextSize: { value: this.sizes[this.current] },
        uCurrentFocus: { value: this.focuses[this.current] },
        uNextFocus: { value: this.focuses[this.current] },
        uProgress: { value: 0 },
        uDir: { value: 1 },
        uMode: { value: TRANSITIONS[opts.transition] ?? 0 },
        uIntensity: { value: opts.intensity },
        uScale: { value: opts.scale },
        uAberration: { value: opts.aberration },
        uDrift: { value: opts.drift },
        uTime: { value: 0 },
        uReduce: { value: reducedMotion ? 1 : 0 },
        uPointer: { value: [0.5, 0.5] },
        uOverlay: { value: hexToRgb(opts.overlayColor) }
      }
    });

    this.mesh = new Mesh(this.gl, { geometry: this.geometry, program: this.program });

    this.boundContextLost = this.onContextLost.bind(this);
    this.canvas.addEventListener('webglcontextlost', this.boundContextLost, false);

    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(container);
    this.resize();

    this.boundLoop = this.loop.bind(this);
    this.mountReadyMedia();
    this.start();
  }

  /**
   * Start every slide's download immediately, before the GL context exists.
   * Posters and stills share one path; nothing waits on the visible slide.
   */
  fetchMedia() {
    this.items.forEach((item, index) => {
      const src = item.image;
      const kind = this.mediaKind(src);
      const poster = kind === 'video' ? item.poster || posterFromVideoSrc(src) : null;
      if (kind === 'video' && !poster) {
        this.readyMedia[index] = { kind, src };
        return;
      }
      const img = new Image();
      img.crossOrigin = 'anonymous';
      const url = poster || src;
      img.onload = () => {
        if (this.destroyed) return;
        this.readyMedia[index] = {
          kind,
          src,
          image: img,
          width: img.naturalWidth || 1,
          height: img.naturalHeight || 1
        };
        this.mountSlide(index);
      };
      img.onerror = () => {
        if (this.destroyed) return;
        this.readyMedia[index] = { kind, src };
        this.mountSlide(index);
      };
      img.src = url;
    });
  }

  mountReadyMedia() {
    this.readyMedia.forEach((_, index) => this.mountSlide(index));
  }

  mountSlide(index) {
    if (!this.program || this.destroyed) return;
    const ready = this.readyMedia[index];
    if (!ready || ready.mounted) return;
    ready.mounted = true;
    // A letterboxed poster is a different picture than the video frame.
    // Cover math will not hide bars that are baked into the still, so keep
    // the slide on the flat clear color until the first real frame.
    const hideStill = ready.kind === 'video' && ready.image && stillHasEdgeBars(ready.image);
    if (ready.image && !hideStill) {
      this.applyTexture(
        index,
        ready.image,
        ready.width,
        ready.height,
        ready.kind === 'gif'
      );
    }
    if (ready.kind === 'video') {
      // Only the visible clip downloads during page load; the rest wait for an
      // idle moment after load (or for the user to move to them), so four
      // videos don't compete with the page for bandwidth and the main thread.
      if (index === this.current) this.requestVideo(index);
      else this.scheduleVideo(index);
    }
  }

  requestVideo(index) {
    const ready = this.readyMedia[index];
    if (!ready || ready.kind !== 'video' || ready.videoRequested || this.destroyed) return;
    ready.videoRequested = true;
    this.loadVideoSlide(index, ready.src);
  }

  scheduleVideo(index) {
    if (!this.videoTimers) this.videoTimers = [];
    const order = this.wrap(index - this.current);
    // Only the upcoming slide prefetches; later ones load as the slider reaches them.
    if (order !== 1) return;
    const start = () => {
      const timer = setTimeout(() => {
        const run = () => this.requestVideo(index);
        if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 3000 });
        else run();
      }, 1500 * order);
      this.videoTimers.push(timer);
    };
    if (document.readyState === 'complete') start();
    else window.addEventListener('load', start, { once: true });
  }

  mediaKind(src = '') {
    const path = String(src).split('?')[0].toLowerCase();
    if (/\.(mp4|webm|mov|m4v)$/.test(path)) return 'video';
    if (/\.gif$/.test(path)) return 'gif';
    return 'image';
  }

  bindSlide(index) {
    const texture = this.textures[index];
    const size = this.sizes[index];
    const focus = this.focuses[index] || [0.5, 0.5];
    if (index === this.current) {
      this.program.uniforms.tCurrent.value = texture;
      this.program.uniforms.uCurrentSize.value = size;
      this.program.uniforms.uCurrentFocus.value = focus;
    }
    if (index === this.nextIndex) {
      this.program.uniforms.tNext.value = texture;
      this.program.uniforms.uNextSize.value = size;
      this.program.uniforms.uNextFocus.value = focus;
    }
  }

  applyTexture(index, source, width, height, animated) {
    if (this.destroyed) return;
    this.stopVideoFramePump(index);
    const texture = new Texture(this.gl, { generateMipmaps: false });
    texture.image = source;
    this.textures[index] = texture;
    this.sizes[index] = [width || 1, height || 1];
    this.media[index] = source;
    this.animated[index] = animated;
    this.frameDirty[index] = false;
    this.lastVideoTime[index] = -1;
    this.videoPending[index] = false;
    this.bindSlide(index);
    if (index === this.current) this.reveal();
    if (index === this.current || index === this.nextIndex) {
      this.paint();
      this.syncMediaPlayback();
    }
  }

  stopVideoFramePump(index, el = this.media[index]) {
    const id = this.rvfcIds[index];
    if (
      id != null &&
      el instanceof HTMLVideoElement &&
      typeof el.cancelVideoFrameCallback === 'function'
    ) {
      try {
        el.cancelVideoFrameCallback(id);
      } catch {
        /* ignore */
      }
    }
    this.rvfcIds[index] = null;
  }

  /**
   * Mark a slide dirty only when the decoder emits a real frame.
   * Keeps the last good GPU texture intact across pause → play resume.
   * Always cancels any prior handle first so slide cycles never stack pumps.
   */
  startVideoFramePump(index, video) {
    this.stopVideoFramePump(index, video);
    if (!(video instanceof HTMLVideoElement) || this.destroyed) return;
    if (typeof video.requestVideoFrameCallback !== 'function') return;

    const tick = () => {
      if (this.destroyed || this.media[index] !== video) return;
      this.frameDirty[index] = true;
      this.rvfcIds[index] = video.requestVideoFrameCallback(tick);
    };
    this.rvfcIds[index] = video.requestVideoFrameCallback(tick);
  }

  /** Attach a ready video without uploading until the first decoded frame. */
  attachVideo(index, video) {
    if (this.destroyed) return;
    this.stopVideoFramePump(index, video);
    this.media[index] = video;
    this.animated[index] = true;
    this.videoPending[index] = true;
    this.frameDirty[index] = false;
    this.lastVideoTime[index] = -1;
    // Keep the still's cover size until the first frame is uploaded.
    // Changing uCurrentSize first would re-crop the poster for a frame.
    this.startVideoFramePump(index, video);
    if (index === this.current || index === this.nextIndex) {
      this.syncMediaPlayback();
    }
  }

  /** Fade the canvas in over the poster once the current slide can be drawn. */
  reveal() {
    if (this.revealed || !this.canvas) return;
    this.revealed = true;
    requestAnimationFrame(() => {
      if (this.canvas) this.canvas.style.opacity = '1';
    });
  }

  /** Play a clip for display. Looping slides resume in place — never seek (blank WebGL frame). */
  primeVideo(el, { restart = false } = {}) {
    if (!(el instanceof HTMLVideoElement) || !this.active) return;
    if (restart && !el.loop && (el.ended || el.currentTime > 0.04)) {
      try {
        el.currentTime = 0;
      } catch {
        /* seek can throw while the element is not ready */
      }
    }
    // Re-arm only when no pump is registered — never stack concurrent rVFC loops.
    const index = this.media.indexOf(el);
    if (index >= 0 && this.rvfcIds[index] == null) {
      this.startVideoFramePump(index, el);
    }
    // Autoplay may be blocked (Safari Low Power, etc.) — stay on poster / last frame.
    void el.play().catch(() => {});
  }

  syncMediaPlayback() {
    const liveNext = (this.animating || this.dragging) && this.nextIndex !== this.current;
    this.media.forEach((el, i) => {
      if (!(el instanceof HTMLVideoElement)) return;
      if (i === this.current) {
        // Play once and hold the last frame — looping clips just keep running.
        if (this.active && (el.loop || !el.ended)) this.primeVideo(el);
      } else if (liveNext && i === this.nextIndex) {
        this.primeVideo(el, { restart: !el.loop });
      } else {
        el.pause();
      }
    });
  }

  loadVideoSlide(index, src) {
    const video = document.createElement('video');
    video.crossOrigin = 'anonymous';
    video.muted = true;
    // Weather is a seamless GIF-style loop; other clips play once and hold.
    video.loop = /hero-weather/i.test(String(src));
    video.playsInline = true;
    video.preload = 'auto';
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    let settled = false;
    const onReady = () => {
      if (settled || this.destroyed) return;
      if (video.videoWidth < 2 || video.readyState < 2) return;
      settled = true;
      video.removeEventListener('loadeddata', onReady);
      video.removeEventListener('canplay', onReady);
      video.removeEventListener('playing', onReady);
      this.attachVideo(index, video);
    };
    video.addEventListener('loadeddata', onReady);
    video.addEventListener('canplay', onReady);
    video.addEventListener('playing', onReady);
    video.addEventListener(
      'error',
      () => {
        settled = true;
      },
      { once: true }
    );
    video.src = src;
    video.load();
  }

  start() {
    if (this.raf || this.destroyed) return;
    this.raf = requestAnimationFrame(this.boundLoop);
  }

  stop() {
    if (!this.raf) return;
    cancelAnimationFrame(this.raf);
    this.raf = 0;
  }

  /** Pause the GPU loop while offscreen or the tab is hidden. */
  setActive(active) {
    this.active = active;
    if (active) {
      this.start();
      this.syncMediaPlayback();
    } else {
      this.stop();
      this.media.forEach(el => {
        if (el instanceof HTMLVideoElement) el.pause();
      });
    }
  }

  canPaint() {
    return (
      !this.destroyed &&
      this.mesh &&
      this.program &&
      this.program.attributeLocations
    );
  }

  paint() {
    if (!this.canPaint()) return;
    try {
      this.renderer.render({ scene: this.mesh });
    } catch (err) {
      console.warn('[MorphSlider] render skipped', err);
    }
  }

  resize() {
    if (!this.canPaint()) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(rect.width, 1);
    const h = Math.max(rect.height, 1);
    this.renderer.setSize(w, h);
    this.program.uniforms.uResolution.value = [
      this.gl.canvas.width,
      this.gl.canvas.height,
    ];
    this.paint();
  }

  syncOptions() {
    const opts = this.getOptions();
    this.program.uniforms.uMode.value = TRANSITIONS[opts.transition] ?? 0;
    this.program.uniforms.uIntensity.value = opts.intensity;
    this.program.uniforms.uScale.value = opts.scale;
    this.program.uniforms.uAberration.value = opts.aberration;
    this.program.uniforms.uDrift.value = opts.drift;
    this.program.uniforms.uOverlay.value = hexToRgb(opts.overlayColor);
  }

  loop(t) {
    this.raf = requestAnimationFrame(this.boundLoop);
    const busy = this.animating || this.dragging;
    const hasAnimated = this.animated[this.current];
    // Idle drift is subtle — ~24fps is visually identical and halves GPU load.
    // Animated slides still render at ~30fps; uploads are gated separately.
    if (!busy && t - this.lastFrame < (hasAnimated ? 33 : 42)) return;
    this.lastFrame = t;
    this.program.uniforms.uTime.value = t * 0.001;
    if (!busy) this.syncOptions();

    // Upload only when a slide is live AND a real decoded frame arrived.
    // Pausing / resuming must not overwrite the last good GPU texture.
    const live = [this.current];
    if (busy && this.nextIndex !== this.current) live.push(this.nextIndex);
    live.forEach(i => {
      if (!this.animated[i] || !this.textures[i]) return;
      const el = this.media[i];

      if (el instanceof HTMLVideoElement) {
        const supportsRvfc = typeof el.requestVideoFrameCallback === 'function';
        if (!supportsRvfc) {
          if (
            !el.paused &&
            !el.seeking &&
            el.readyState >= 2 &&
            el.currentTime !== this.lastVideoTime[i]
          ) {
            this.frameDirty[i] = true;
          }
        }
        if (!this.frameDirty[i]) return;

        const tex = this.textures[i];
        // Live video must never mipmap — NPOT frames go black under WebGL1 mips.
        tex.generateMipmaps = false;
        if (this.videoPending[i] || tex.image !== el) {
          tex.image = el;
          this.videoPending[i] = false;
          if (el.videoWidth > 1 && el.videoHeight > 1) {
            this.sizes[i] = [el.videoWidth, el.videoHeight];
          }
          this.bindSlide(i);
        }
        // Upload only after the poster→video swap so the first real frame sticks.
        tex.needsUpdate = true;
        this.frameDirty[i] = false;
        this.lastVideoTime[i] = el.currentTime;
        return;
      }

      // Animated GIF / image — still needs a per-tick upload.
      this.textures[i].needsUpdate = true;
    });
    this.paint();
  }

  wrap(i) {
    const n = this.items.length;
    return ((i % n) + n) % n;
  }

  prepareNext(dir) {
    const target = this.wrap(this.current + dir);
    this.nextIndex = target;
    this.requestVideo(target);
    this.bindSlide(this.current);
    this.bindSlide(target);
    this.program.uniforms.uDir.value = dir;
    const nextMedia = this.media[target];
    if (nextMedia instanceof HTMLVideoElement) {
      this.primeVideo(nextMedia, { restart: !nextMedia.loop });
    }
    return target;
  }

  goTo(dir) {
    if (this.dragging || this.items.length < 2) return;

    // Never drop a user click mid-morph: snap the in-flight slide, then chain.
    if (this.animating) {
      if (this.tween) {
        this.tween.kill();
        this.tween = null;
      }
      this.commit(this.nextIndex);
    }

    const opts = this.getOptions();
    if (!opts.loop) {
      const raw = this.current + dir;
      if (raw < 0 || raw > this.items.length - 1) return;
    }
    this.syncOptions();
    // Poster-backed textures + rVFC: prepareNext must not wait on play()/readyState.
    const target = this.prepareNext(dir);
    this.animating = true;
    this.announce(target);
    const duration = this.reducedMotion ? Math.min(opts.duration, 0.4) : opts.duration;
    this.tween = gsap.fromTo(
      this.program.uniforms.uProgress,
      { value: 0 },
      {
        value: 1,
        duration,
        ease: opts.ease,
        onComplete: () => this.commit(target)
      }
    );
  }

  announce(index) {
    if (index === this.shownIndex) return;
    this.shownIndex = index;
    if (this.onIndexChange) this.onIndexChange(index);
  }

  commit(target) {
    this.current = target;
    this.nextIndex = target;
    this.bindSlide(target);
    this.program.uniforms.uProgress.value = 0;
    this.animating = false;
    this.tween = null;
    this.announce(target);
    this.syncMediaPlayback();
    this.scheduleVideo(this.wrap(target + 1));
  }

  next() {
    this.goTo(1);
  }

  prev() {
    this.goTo(-1);
  }

  setPointer(x, y) {
    this.program.uniforms.uPointer.value = [x, y];
  }

  beginDrag() {
    if (this.animating || this.items.length < 2) return false;
    this.dragging = true;
    this.dragDir = 0;
    this.syncOptions();
    return true;
  }

  drag(ndx) {
    if (!this.dragging) return;
    const opts = this.getOptions();
    const dir = ndx < 0 ? 1 : -1;
    if (!opts.loop) {
      const raw = this.current + dir;
      if (raw < 0 || raw > this.items.length - 1) {
        this.program.uniforms.uProgress.value = 0;
        return;
      }
    }
    if (dir !== this.dragDir) {
      this.dragDir = dir;
      this.prepareNext(dir);
    }
    const progress = Math.min(Math.abs(ndx), 1);
    this.program.uniforms.uProgress.value = progress;
    this.announce(progress > 0.5 ? this.wrap(this.current + dir) : this.current);
  }

  endDrag() {
    if (!this.dragging) return;
    this.dragging = false;
    const p = this.program.uniforms.uProgress.value;
    if (this.dragDir === 0) return;
    const target = this.wrap(this.current + this.dragDir);
    const duration = this.reducedMotion ? 0.3 : 0.5;
    this.animating = true;
    if (p > 0.4) {
      this.announce(target);
      this.tween = gsap.to(this.program.uniforms.uProgress, {
        value: 1,
        duration,
        ease: 'power2.out',
        onComplete: () => this.commit(target)
      });
    } else {
      this.announce(this.current);
      this.tween = gsap.to(this.program.uniforms.uProgress, {
        value: 0,
        duration,
        ease: 'power2.out',
        onComplete: () => {
          this.animating = false;
          this.tween = null;
          this.nextIndex = this.current;
          this.syncMediaPlayback();
        }
      });
    }
  }

  onContextLost(e) {
    e.preventDefault();
    this.stop();
  }

  destroy() {
    this.destroyed = true;
    (this.videoTimers || []).forEach(clearTimeout);
    clearTimeout(this.revealTimer);
    this.stop();
    if (this.tween) this.tween.kill();
    this.resizeObserver.disconnect();
    this.canvas.removeEventListener('webglcontextlost', this.boundContextLost);
    this.media.forEach((_, i) => this.stopVideoFramePump(i));
    this.media.forEach(el => {
      if (el instanceof HTMLVideoElement) {
        el.pause();
        el.removeAttribute('src');
        el.load();
      }
    });
    this.media = [];
    this.rvfcIds = [];
    this.frameDirty = [];
    this.lastVideoTime = [];
    this.videoPending = [];
    this.textures.forEach(tex => {
      if (tex && tex.texture) this.gl.deleteTexture(tex.texture);
    });
    if (this.program && this.program.program) this.gl.deleteProgram(this.program.program);
    const ext = this.gl.getExtension('WEBGL_lose_context');
    if (ext) ext.loseContext();
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
  }
}

/**
 * Used when WebGL is unavailable (disabled GPU, headless browsers, old
 * devices, context creation refused). Same interface as MorphEngine: still
 * posters cross-fade, so the hero keeps working instead of throwing.
 */
class FallbackEngine {
  constructor(container, { items, startIndex = 0, getOptions, onIndexChange }) {
    this.container = container;
    this.items = items;
    this.getOptions = getOptions;
    this.onIndexChange = onIndexChange;
    this.current = startIndex;
    this.layer = document.createElement('div');
    this.layer.className = 'morph-slider-fallback';
    this.images = items.map((item, i) => {
      const src = item.image || '';
      const isVideo = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);
      const img = document.createElement('img');
      img.src = isVideo ? item.poster || posterFromVideoSrc(src) : src;
      img.alt = '';
      img.decoding = 'async';
      if (i !== startIndex) img.loading = 'lazy';
      const f = item?.coverFocus;
      if (Array.isArray(f)) img.style.objectPosition = `${f[0] * 100}% ${f[1] * 100}%`;
      img.className = i === startIndex ? 'is-active' : '';
      this.layer.appendChild(img);
      return img;
    });
    container.appendChild(this.layer);
  }

  goTo(dir) {
    const n = this.items.length;
    if (n < 2) return;
    const raw = this.current + dir;
    if (!this.getOptions().loop && (raw < 0 || raw > n - 1)) return;
    const target = (raw + n) % n;
    this.images[this.current].className = '';
    this.images[target].className = 'is-active';
    this.current = target;
    if (this.onIndexChange) this.onIndexChange(target);
  }

  next() {
    this.goTo(1);
  }

  prev() {
    this.goTo(-1);
  }

  setActive() {}
  setPointer() {}
  beginDrag() {}
  drag() {}
  endDrag() {}

  destroy() {
    if (this.layer.parentNode) this.layer.parentNode.removeChild(this.layer);
  }
}

export default function MorphSlider({
  items = DEFAULT_ITEMS,
  startIndex = 0,
  transition = 'melt',
  duration = 1.1,
  ease = 'power2.inOut',
  intensity = 0.55,
  scale = 2.4,
  aberration = 0.35,
  drift = 0.4,
  autoplay = false,
  autoplayDelay = 4,
  loop = true,
  radius = 16,
  overlayColor = '#000000',
  showCaptions = true,
  showControls = true,
  showIndicators = true,
  showProgress = false,
  showPlayPause = false,
  controlsPlacement = 'sides',
  pauseOnHover = true,
  onIndexChange,
  className = '',
  ...props
}) {
  const containerRef = useRef(null);
  const engineRef = useRef(null);
  const [index, setIndex] = useState(startIndex);
  const [hovering, setHovering] = useState(false);
  const [paused, setPaused] = useState(false);
  const [progressKey, setProgressKey] = useState(0);
  /** Bumps on every manual nav so autoplay always restarts, even mid-morph. */
  const [navTick, setNavTick] = useState(0);
  const [inView, setInView] = useState(true);

  const firstItem = items[startIndex] || items[0] || {};
  const firstSrc = String(firstItem.image || '');
  const firstPoster = /\.(mp4|webm|mov|m4v)(\?|$)/i.test(firstSrc)
    ? firstItem.poster || posterFromVideoSrc(firstSrc)
    : firstSrc;
  // Phones get an 828px copy (`-poster-828.jpg`) next to the full poster when the name follows that pattern.
  const firstPosterSmall = /-poster\.jpg(\?|$)/.test(firstPoster || '')
    ? firstPoster.replace('-poster.jpg', '-poster-828.jpg')
    : null;
  const firstFocus = Array.isArray(firstItem.coverFocus)
    ? `${firstItem.coverFocus[0] * 100}% ${firstItem.coverFocus[1] * 100}%`
    : null;

  const optsRef = useRef();
  optsRef.current = { transition, duration, ease, intensity, scale, aberration, drift, overlayColor, loop };

  const updateIndex = useCallback(
    next => {
      setIndex(next);
      onIndexChange?.(next);
    },
    [onIndexChange]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return undefined;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const engineOptions = {
      items,
      startIndex,
      reducedMotion,
      dprCap: 1.5,
      getOptions: () => optsRef.current,
      onIndexChange: updateIndex
    };

    let engine = null;
    let io = null;
    let visible = true;
    let cancelled = false;
    const sync = () => engine?.setActive(visible && !document.hidden);

    // The first poster is already painted as a plain <img> (fast LCP). WebGL,
    // shaders and video decoding start once the page has loaded and gone idle,
    // so they don't block the main thread while the page becomes interactive.
    const start = () => {
      if (cancelled) return;
      try {
        engine = new MorphEngine(container, engineOptions);
      } catch (err) {
        // No WebGL here: show the posters instead of taking the page down.
        console.warn('[MorphSlider] WebGL unavailable, using still images.', err);
        container.querySelectorAll('canvas').forEach(c => c.remove());
        engine = new FallbackEngine(container, engineOptions);
      }
      engineRef.current = engine;
      updateIndex(startIndex);
      io = new IntersectionObserver(
        ([entry]) => {
          visible = Boolean(entry?.isIntersecting);
          setInView(visible);
          sync();
        },
        { threshold: 0.01 }
      );
      io.observe(container);
      document.addEventListener('visibilitychange', sync);
    };

    let timer = 0;
    let idle = 0;
    const schedule = () => {
      timer = window.setTimeout(() => {
        if ('requestIdleCallback' in window) idle = window.requestIdleCallback(start, { timeout: 1200 });
        else start();
      }, 150);
    };
    if (document.readyState === 'complete') schedule();
    else window.addEventListener('load', schedule, { once: true });

    return () => {
      cancelled = true;
      window.removeEventListener('load', schedule);
      window.clearTimeout(timer);
      if (idle && 'cancelIdleCallback' in window) window.cancelIdleCallback(idle);
      io?.disconnect();
      document.removeEventListener('visibilitychange', sync);
      engine?.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, startIndex]);

  const handleNext = useCallback(() => {
    engineRef.current?.next();
    setNavTick(t => t + 1);
    setProgressKey(k => k + 1);
  }, []);
  const handlePrev = useCallback(() => {
    engineRef.current?.prev();
    setNavTick(t => t + 1);
    setProgressKey(k => k + 1);
  }, []);
  const togglePlay = useCallback(() => {
    setPaused(p => !p);
    setNavTick(t => t + 1);
    setProgressKey(k => k + 1);
  }, []);

  const autoplayBlocked = paused || !inView || (pauseOnHover && hovering);

  useEffect(() => {
    if (!autoplay || autoplayBlocked) return undefined;
    const id = setTimeout(() => {
      engineRef.current?.next();
      setProgressKey(k => k + 1);
    }, Math.max(autoplayDelay, 1) * 1000);
    return () => clearTimeout(id);
  }, [autoplay, autoplayDelay, autoplayBlocked, index, navTick]);

  useEffect(() => {
    setProgressKey(k => k + 1);
  }, [index]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    let startX = 0;
    let width = 1;
    let active = false;

    const onDown = e => {
      const rect = el.getBoundingClientRect();
      width = rect.width || 1;
      startX = e.clientX;
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      engineRef.current?.setPointer(px, 1 - py);
      active = engineRef.current?.beginDrag() ?? false;
      if (active && el.setPointerCapture) {
        try {
          el.setPointerCapture(e.pointerId);
        } catch {}
      }
    };
    const onMove = e => {
      if (!active) return;
      const ndx = (e.clientX - startX) / width;
      engineRef.current?.drag(ndx);
    };
    const onUp = () => {
      if (!active) return;
      active = false;
      engineRef.current?.endDrag();
    };

    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }, []);

  const onKeyDown = useCallback(
    e => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      }
    },
    [handleNext, handlePrev]
  );

  const hasCaptions = items.some(item => item.caption);
  const footerControls =
    controlsPlacement === 'bottom-right' || controlsPlacement === 'bottom-left';
  const timedDots = showIndicators && showProgress && autoplay;
  const DOT_R = 9;
  const DOT_C = 2 * Math.PI * DOT_R;

  return (
    <div
      className={`morph-slider ${className}`.trim()}
      style={{
        borderRadius: `${radius}px`,
        '--ms-swap': `${(duration * 0.66).toFixed(3)}s`,
        '--ms-dot': `${(duration * 0.45).toFixed(3)}s`,
        '--ms-autoplay': `${Math.max(autoplayDelay, 1)}s`,
        '--ms-dot-circ': `${DOT_C}`
      }}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      {...props}
    >
      {firstPoster ? (
        // Painted with the HTML: the hero's first frame (and LCP) never waits for WebGL.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="morph-slider-poster"
          src={firstPoster}
          srcSet={firstPosterSmall ? `${firstPosterSmall} 828w, ${firstPoster} 1920w` : undefined}
          sizes={firstPosterSmall ? '100vw' : undefined}
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          style={firstFocus ? { objectPosition: firstFocus } : undefined}
        />
      ) : null}
      <div
        ref={containerRef}
        className="morph-slider-stage"
        role="group"
        aria-roledescription="carousel"
        aria-label="Image morph slider"
        tabIndex={0}
        onKeyDown={onKeyDown}
      />

      <div className="morph-slider-wash" aria-hidden="true" />

      {showCaptions && hasCaptions && (
        <div className="morph-slider-caption" aria-live="polite">
          {items.map((item, i) =>
            item.caption ? (
              <span
                key={i}
                aria-hidden={i === index ? undefined : true}
                className={`morph-slider-caption-text ${i === index ? 'is-active' : ''}`}
              >
                {item.caption}
              </span>
            ) : null
          )}
        </div>
      )}

      {showControls && !footerControls && (
        <div className="morph-slider-controls">
          <button type="button" className="morph-slider-btn" aria-label="Previous slide" onClick={handlePrev}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button type="button" className="morph-slider-btn" aria-label="Next slide" onClick={handleNext}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      )}

      {showControls && footerControls && (
        <div
          className={`morph-slider-footer-controls morph-slider-footer-controls--${
            controlsPlacement === 'bottom-left' ? 'left' : 'right'
          }`}
        >
          <button type="button" className="morph-slider-btn morph-slider-btn-outline" aria-label="Previous slide" onClick={handlePrev}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M15 5l-7 7 7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          <button type="button" className="morph-slider-btn morph-slider-btn-outline" aria-label="Next slide" onClick={handleNext}>
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <path
                d="M9 5l7 7-7 7"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
          {showPlayPause && (
            <button
              type="button"
              className="morph-slider-btn morph-slider-btn-outline"
              aria-label={paused ? 'Start autoplay' : 'Stop autoplay'}
              onClick={togglePlay}
            >
              {paused ? (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M8 5v14l11-7z" fill="currentColor" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="M7 5h3v14H7zm7 0h3v14h-3z" fill="currentColor" />
                </svg>
              )}
            </button>
          )}
        </div>
      )}

      {showIndicators && (
        <div className="morph-slider-indicators" role="tablist" aria-label="Slides">
          {items.map((item, i) => {
            const active = i === index;
            return (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to slide ${i + 1}`}
                className={`morph-slider-dot${active ? ' is-active' : ''}${
                  timedDots && active ? ' is-timed' : ''
                }`}
                onClick={() => {
                  const engine = engineRef.current;
                  if (!engine || i === index) return;
                  engine.goTo(i > index ? 1 : -1);
                  setNavTick(t => t + 1);
                  setProgressKey(k => k + 1);
                }}
              >
                {timedDots && active ? (
                  <svg
                    key={progressKey}
                    className={`morph-slider-dot-ring${autoplayBlocked ? ' is-paused' : ''}`}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <circle
                      className="morph-slider-dot-ring-track"
                      cx="12"
                      cy="12"
                      r={DOT_R}
                      fill="none"
                      strokeWidth="2"
                    />
                    <circle
                      className="morph-slider-dot-ring-value"
                      cx="12"
                      cy="12"
                      r={DOT_R}
                      fill="none"
                      strokeWidth="2"
                      strokeDasharray={DOT_C}
                      strokeDashoffset={DOT_C}
                    />
                  </svg>
                ) : null}
                <span className="morph-slider-dot-core" />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
