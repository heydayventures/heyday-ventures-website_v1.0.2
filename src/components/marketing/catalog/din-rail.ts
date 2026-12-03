import { Camera, Geometry, Mesh, Program, Renderer, Transform, type OGLRenderingContext } from "ogl";

const vertex = /* glsl */ `
  attribute vec3 position;
  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  void main() {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const fragment = /* glsl */ `
  precision highp float;
  uniform float uHot;
  void main() {
    vec3 cool = vec3(0.62, 0.68, 0.74);
    vec3 hot = vec3(0.882, 0.114, 0.282);
    vec3 color = mix(cool, hot, uHot);
    gl_FragColor = vec4(color, 0.42 + uHot * 0.55);
  }
`;

type BankId = "body" | "rail" | "rs485" | "analog" | "ethernet" | "cell" | "buffer";

const HOT_BANKS: Record<string, readonly BankId[]> = {
  "hs-dl-330": ["rs485"],
  "hs-dl-370-pro": ["rs485", "ethernet", "cell", "buffer"],
  "hs-dl-370-pro-analog": ["rs485", "analog", "ethernet", "cell", "buffer"],
};

function boxEdges(
  min: [number, number, number],
  max: [number, number, number],
): number[] {
  const [x0, y0, z0] = min;
  const [x1, y1, z1] = max;
  const corners: Array<[number, number, number]> = [
    [x0, y0, z0],
    [x1, y0, z0],
    [x1, y1, z0],
    [x0, y1, z0],
    [x0, y0, z1],
    [x1, y0, z1],
    [x1, y1, z1],
    [x0, y1, z1],
  ];
  const edges = [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 0],
    [4, 5],
    [5, 6],
    [6, 7],
    [7, 4],
    [0, 4],
    [1, 5],
    [2, 6],
    [3, 7],
  ];
  const data: number[] = [];
  for (const [a, b] of edges) {
    const start = corners[a];
    const end = corners[b];
    if (!start || !end) continue;
    data.push(start[0], start[1], start[2], end[0], end[1], end[2]);
  }
  return data;
}

function bankMesh(
  gl: OGLRenderingContext,
  parent: Transform,
  id: BankId,
  edges: number[],
) {
  const geometry = new Geometry(gl, {
    position: { size: 3, data: new Float32Array(edges) },
  });
  const program = new Program(gl, {
    vertex,
    fragment,
    transparent: true,
    depthTest: false,
    cullFace: false,
    uniforms: { uHot: { value: id === "body" || id === "rail" ? 0 : 0 } },
  });
  const mesh = new Mesh(gl, { geometry, program, mode: gl.LINES, frustumCulled: false });
  mesh.setParent(parent);
  return { id, program };
}

export function mountDinRail({
  gl,
  scene,
  camera,
  highlight,
}: {
  renderer: Renderer;
  gl: OGLRenderingContext;
  scene: Transform;
  camera: Camera;
  highlight: { current: string | undefined };
}) {
  camera.position.set(0.95, 0.48, 2.2);
  camera.lookAt([0, 0, 0]);

  const rig = new Transform();
  rig.position.set(0, -0.02, 0);
  rig.setParent(scene);

  const banks = [
    bankMesh(gl, rig, "body", boxEdges([-0.62, -0.34, -0.14], [0.62, 0.38, 0.14])),
    bankMesh(gl, rig, "rail", boxEdges([-0.78, -0.48, -0.05], [0.78, -0.4, 0.05])),
    bankMesh(
      gl,
      rig,
      "rs485",
      [-0.5, -0.34, -0.18, -0.02].flatMap((x) =>
        boxEdges([x, -0.2, 0.14], [x + 0.08, 0.22, 0.22]),
      ),
    ),
    bankMesh(gl, rig, "analog", boxEdges([0.12, -0.18, 0.14], [0.28, 0.2, 0.24])),
    bankMesh(gl, rig, "ethernet", boxEdges([0.34, 0.02, 0.14], [0.46, 0.16, 0.22])),
    bankMesh(gl, rig, "cell", boxEdges([0.34, -0.2, 0.14], [0.48, -0.04, 0.26])),
    bankMesh(gl, rig, "buffer", boxEdges([-0.16, 0.38, -0.06], [0.16, 0.5, 0.08])),
  ];

  return {
    frame(time: number) {
      rig.rotation.y = time * 0.00028;
      rig.rotation.x = 0.28;
      const hot = new Set(HOT_BANKS[highlight.current ?? ""] ?? []);
      for (const bank of banks) {
        const structure = bank.id === "body" || bank.id === "rail";
        bank.program.uniforms.uHot.value = structure ? 0 : hot.has(bank.id) ? 1 : 0;
      }
    },
    dispose() {
      rig.setParent(null);
    },
  };
}
