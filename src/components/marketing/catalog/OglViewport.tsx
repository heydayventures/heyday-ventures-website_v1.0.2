"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Camera, Renderer, Transform, type OGLRenderingContext } from "ogl";

export type OglMount = (args: {
  renderer: Renderer;
  gl: OGLRenderingContext;
  scene: Transform;
  camera: Camera;
  highlight: { current: string | undefined };
}) => {
  frame: (time: number) => void;
  dispose?: () => void;
};

export function OglViewport({
  mount,
  fallback,
  highlight,
  className,
}: {
  mount: OglMount;
  fallback: ReactNode;
  highlight?: string;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const highlightRef = useRef(highlight);
  const [fallbackOn, setFallbackOn] = useState(false);

  useEffect(() => {
    highlightRef.current = highlight;
  }, [highlight]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setFallbackOn(true);
      return;
    }

    let renderer: Renderer;
    try {
      renderer = new Renderer({
        alpha: true,
        antialias: false,
        dpr: Math.min(window.devicePixelRatio || 1, 1.5),
      });
    } catch {
      setFallbackOn(true);
      return;
    }

    if (
      !renderer.gl ||
      !(renderer.gl instanceof WebGLRenderingContext || renderer.gl instanceof WebGL2RenderingContext)
    ) {
      setFallbackOn(true);
      return;
    }
    const canvas = renderer.gl.canvas as HTMLCanvasElement;

    canvas.className = "h-full w-full";
    host.appendChild(canvas);

    const gl = renderer.gl;
    const scene = new Transform();
    const camera = new Camera(gl, { fov: 40, near: 0.1, far: 20 });
    camera.position.set(0, 0, 2.2);

    let session: ReturnType<OglMount>;
    try {
      session = mount({ renderer, gl, scene, camera, highlight: highlightRef });
    } catch {
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      setFallbackOn(true);
      return;
    }

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      renderer.setSize(width, height);
      camera.perspective({ aspect: width / height });
    };
    resize();

    let frameId = 0;
    let visible = true;
    const loop = (time: number) => {
      if (!visible) return;
      frameId = window.requestAnimationFrame(loop);
      session.frame(time);
      renderer.render({ scene, camera });
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry?.isIntersecting ?? false;
        if (visible) {
          window.cancelAnimationFrame(frameId);
          frameId = window.requestAnimationFrame(loop);
        } else {
          window.cancelAnimationFrame(frameId);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(host);

    const onResize = () => resize();
    window.addEventListener("resize", onResize);
    frameId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(frameId);
      observer.disconnect();
      window.removeEventListener("resize", onResize);
      session.dispose?.();
      canvas.remove();
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mount]);

  return (
    <div className={className} ref={hostRef} aria-hidden>
      {fallbackOn ? fallback : null}
    </div>
  );
}
