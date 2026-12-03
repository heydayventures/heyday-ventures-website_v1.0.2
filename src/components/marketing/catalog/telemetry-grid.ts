import { Camera, Mesh, Plane, Program, Renderer, Transform, type OGLRenderingContext } from "ogl";

const vertex = /* glsl */ `
  attribute vec3 position;
  attribute vec2 uv;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uTime;
  uniform float uHot;
  void main() {
    vec2 grid = vUv * vec2(28.0, 12.0);
    vec2 cell = abs(fract(grid) - 0.5);
    float line = smoothstep(0.48, 0.5, max(cell.x, cell.y));
    float drift = 0.55 + 0.45 * sin(uTime * 0.001 + vUv.x * 8.0 + vUv.y * 3.0);
    float alpha = line * drift * (0.22 + uHot * 0.18);
    gl_FragColor = vec4(0.882, 0.114, 0.282, alpha);
  }
`;

export function mountTelemetryGrid({
  gl,
  scene,
  highlight,
}: {
  renderer: Renderer;
  gl: OGLRenderingContext;
  scene: Transform;
  camera: Camera;
  highlight: { current: string | undefined };
}) {
  const geometry = new Plane(gl, { width: 3.4, height: 1.6 });
  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    uniforms: {
      uTime: { value: 0 },
      uHot: { value: 0 },
    },
  });
  const mesh = new Mesh(gl, { geometry, program });
  mesh.setParent(scene);

  return {
    frame(time: number) {
      program.uniforms.uTime.value = time;
      program.uniforms.uHot.value = highlight.current ? 1 : 0;
    },
    dispose() {
      mesh.setParent(null);
    },
  };
}
