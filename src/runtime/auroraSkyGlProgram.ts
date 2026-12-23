import { AURORA_SKY_FRAGMENT_SHADER, AURORA_SKY_VERTEX_SHADER } from "./auroraSkyShader";

type GlUniforms = {
  readonly resolution: WebGLUniformLocation | null;
  readonly time: WebGLUniformLocation | null;
  readonly morning: WebGLUniformLocation | null;
  readonly nebulaMix: WebGLUniformLocation | null;
  readonly auroraMix: WebGLUniformLocation | null;
  readonly auroraIntensity: WebGLUniformLocation | null;
  readonly parallaxOffset: WebGLUniformLocation | null;
};

export type GlResources = {
  readonly gl: WebGL2RenderingContext;
  readonly program: WebGLProgram;
  readonly vertexShader: WebGLShader;
  readonly fragmentShader: WebGLShader;
  readonly buffer: WebGLBuffer;
  readonly vao: WebGLVertexArrayObject;
  readonly uniforms: GlUniforms;
};

type GlFrameUniforms = {
  readonly elapsedSec: number;
  readonly morningProgress: number;
  readonly nebulaMix: number;
  readonly auroraMix: number;
  readonly auroraIntensity: number;
  readonly parallaxX: number;
  readonly parallaxY: number;
};

function compileShader(gl: WebGL2RenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type);
  if (shader === null) {
    return null;
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkSkyProgram(
  gl: WebGL2RenderingContext,
  vertexShader: WebGLShader,
  fragmentShader: WebGLShader,
): WebGLProgram | null {
  const program = gl.createProgram();
  if (program === null) {
    return null;
  }
  gl.attachShader(program, vertexShader);
  gl.attachShader(program, fragmentShader);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

function createQuadVao(
  gl: WebGL2RenderingContext,
  program: WebGLProgram,
): { readonly buffer: WebGLBuffer; readonly vao: WebGLVertexArrayObject } | null {
  const buffer = gl.createBuffer();
  const vao = gl.createVertexArray();
  if (buffer === null || vao === null) {
    if (buffer !== null) gl.deleteBuffer(buffer);
    if (vao !== null) gl.deleteVertexArray(vao);
    return null;
  }
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const posLoc = gl.getAttribLocation(program, "aPosition");
  gl.enableVertexAttribArray(posLoc);
  gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
  gl.bindVertexArray(null);
  return { buffer, vao };
}

function readUniformLocations(gl: WebGL2RenderingContext, program: WebGLProgram): GlUniforms {
  return {
    resolution: gl.getUniformLocation(program, "uResolution"),
    time: gl.getUniformLocation(program, "uTime"),
    morning: gl.getUniformLocation(program, "uMorning"),
    nebulaMix: gl.getUniformLocation(program, "uNebulaMix"),
    auroraMix: gl.getUniformLocation(program, "uAuroraMix"),
    auroraIntensity: gl.getUniformLocation(program, "uAuroraIntensity"),
    parallaxOffset: gl.getUniformLocation(program, "uParallaxOffset"),
  };
}

export function initWebGlResources(canvas: HTMLCanvasElement): GlResources | null {
  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "default",
    preserveDrawingBuffer: false,
  });
  if (gl === null) {
    return null;
  }
  const vertexShader = compileShader(gl, gl.VERTEX_SHADER, AURORA_SKY_VERTEX_SHADER);
  const fragmentShader = compileShader(gl, gl.FRAGMENT_SHADER, AURORA_SKY_FRAGMENT_SHADER);
  if (vertexShader === null || fragmentShader === null) {
    if (vertexShader !== null) gl.deleteShader(vertexShader);
    if (fragmentShader !== null) gl.deleteShader(fragmentShader);
    return null;
  }
  const program = linkSkyProgram(gl, vertexShader, fragmentShader);
  if (program === null) {
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }
  const quad = createQuadVao(gl, program);
  if (quad === null) {
    gl.deleteProgram(program);
    gl.deleteShader(vertexShader);
    gl.deleteShader(fragmentShader);
    return null;
  }
  return {
    gl,
    program,
    vertexShader,
    fragmentShader,
    buffer: quad.buffer,
    vao: quad.vao,
    uniforms: readUniformLocations(gl, program),
  };
}

export function renderGlFrame(
  resources: GlResources,
  canvas: HTMLCanvasElement,
  uniformState: GlFrameUniforms,
): void {
  const { gl, program, vao, uniforms } = resources;
  Reflect.apply(WebGL2RenderingContext.prototype.useProgram, gl, [program]);
  gl.bindVertexArray(vao);
  gl.uniform2f(uniforms.resolution, canvas.width, canvas.height);
  gl.uniform1f(uniforms.time, uniformState.elapsedSec);
  gl.uniform1f(uniforms.morning, uniformState.morningProgress);
  gl.uniform1f(uniforms.nebulaMix, uniformState.nebulaMix);
  gl.uniform1f(uniforms.auroraMix, uniformState.auroraMix);
  gl.uniform1f(uniforms.auroraIntensity, uniformState.auroraIntensity);
  gl.uniform2f(uniforms.parallaxOffset, uniformState.parallaxX, uniformState.parallaxY);
  gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.bindVertexArray(null);
}

export function disposeWebGlResources(resources: GlResources): void {
  const { gl, program, vertexShader, fragmentShader, buffer, vao } = resources;
  gl.deleteBuffer(buffer);
  gl.deleteVertexArray(vao);
  gl.deleteProgram(program);
  gl.deleteShader(vertexShader);
  gl.deleteShader(fragmentShader);
}
