import { TimelineClip } from '../types/editor';

export class WebGLVideoRenderer {
  private canvas: HTMLCanvasElement;
  private gl: WebGL2RenderingContext | WebGLRenderingContext | null = null;
  private program: WebGLProgram | null = null;
  private texture: WebGLTexture | null = null;
  private positionBuffer: WebGLBuffer | null = null;
  private texCoordBuffer: WebGLBuffer | null = null;

  // Uniform locations
  private uBrightness: WebGLUniformLocation | null = null;
  private uContrast: WebGLUniformLocation | null = null;
  private uSaturation: WebGLUniformLocation | null = null;
  private uTemperature: WebGLUniformLocation | null = null;
  private uTint: WebGLUniformLocation | null = null;
  private uSharpness: WebGLUniformLocation | null = null;
  private uShaderEffect: WebGLUniformLocation | null = null;
  private uSplitRatio: WebGLUniformLocation | null = null;
  private uTime: WebGLUniformLocation | null = null;
  private uResolution: WebGLUniformLocation | null = null;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.initGL();
  }

  private initGL() {
    this.gl = (this.canvas.getContext('webgl2') || this.canvas.getContext('webgl')) as WebGLRenderingContext;
    if (!this.gl) {
      console.warn('[WebGL] WebGL not supported, falling back to 2D canvas');
      return;
    }

    const gl = this.gl;

    const vsSource = `
      attribute vec2 a_position;
      attribute vec2 a_texCoord;
      varying vec2 v_texCoord;
      void main() {
        gl_Position = vec4(a_position, 0.0, 1.0);
        v_texCoord = a_texCoord;
      }
    `;

    const fsSource = `
      precision mediump float;
      varying vec2 v_texCoord;
      uniform sampler2D u_image;
      uniform float u_brightness;
      uniform float u_contrast;
      uniform float u_saturation;
      uniform float u_temperature;
      uniform float u_tint;
      uniform float u_sharpness;
      uniform int u_shaderEffect;
      uniform float u_splitRatio;
      uniform float u_time;
      uniform vec2 u_resolution;

      vec3 adjustTemperature(vec3 color, float temp) {
        // temp in [-50, 50]
        float t = temp / 100.0;
        color.r += t * 0.4;
        color.b -= t * 0.4;
        return color;
      }

      vec3 adjustTint(vec3 color, float tint) {
        float t = tint / 100.0;
        color.g += t * 0.3;
        color.r += t * 0.15;
        color.b += t * 0.15;
        return color;
      }

      vec3 rgb2hsv(vec3 c) {
        vec4 K = vec4(0.0, -1.0 / 3.0, 2.0 / 3.0, -1.0);
        vec4 p = mix(vec4(c.bg, K.wz), vec4(c.gb, K.xy), step(c.b, c.g));
        vec4 q = mix(vec4(p.xyw, c.r), vec4(c.r, p.yzx), step(p.x, c.r));
        float d = q.x - min(q.w, q.y);
        float e = 1.0e-10;
        return vec3(abs(q.z + (q.w - q.y) / (6.0 * d + e)), d / (q.x + e), q.x);
      }

      vec3 hsv2rgb(vec3 c) {
        vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
        vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
        return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
      }

      void main() {
        vec2 uv = v_texCoord;
        
        // Base sample
        vec4 texColor = texture2D(u_image, uv);
        vec3 color = texColor.rgb;

        // If split screen comparison mode is active
        if (u_splitRatio > 0.0 && uv.x < u_splitRatio) {
          // Left side: Raw original frame
          // Draw thin white divider line
          if (abs(uv.x - u_splitRatio) < 0.002) {
            gl_FragColor = vec4(0.2, 0.8, 1.0, 1.0);
          } else {
            gl_FragColor = vec4(color, 1.0);
          }
          return;
        }

        // 1. CUDA-like Convolution Sharpening
        if (u_sharpness > 0.0) {
          vec2 step = 1.0 / u_resolution;
          vec3 n = texture2D(u_image, uv + vec2(0.0, step.y)).rgb;
          vec3 s = texture2D(u_image, uv - vec2(0.0, step.y)).rgb;
          vec3 e = texture2D(u_image, uv + vec2(step.x, 0.0)).rgb;
          vec3 w = texture2D(u_image, uv - vec2(step.x, 0.0)).rgb;
          vec3 laplacian = 4.0 * color - (n + s + e + w);
          float sharpFactor = (u_sharpness / 100.0) * 0.8;
          color = clamp(color + laplacian * sharpFactor, 0.0, 1.0);
        }

        // 2. Brightness & Contrast
        color += (u_brightness / 100.0) * 0.5;
        color = (color - 0.5) * u_contrast + 0.5;

        // 3. Saturation
        float gray = dot(color, vec3(0.2126, 0.7152, 0.0722));
        color = mix(vec3(gray), color, u_saturation);

        // 4. Color Temp & Tint
        color = adjustTemperature(color, u_temperature);
        color = adjustTint(color, u_tint);

        // 5. GPU Shader Presets
        if (u_shaderEffect == 1) {
          // Glow / Bloom
          vec3 bloom = max(vec3(0.0), color - 0.5) * 0.6;
          color += bloom;
        } else if (u_shaderEffect == 2) {
          // Cyberpunk Neon LUT
          color.r = pow(color.r, 0.8) * 1.15;
          color.g = pow(color.g, 1.1) * 0.9;
          color.b = pow(color.b, 0.75) * 1.3;
        } else if (u_shaderEffect == 3) {
          // VHS Scanlines & Chromatic Aberration
          float scanline = sin(uv.y * 600.0 + u_time * 5.0) * 0.06;
          color -= scanline;
          float rOffset = 0.003 * sin(u_time * 2.0);
          color.r = texture2D(u_image, uv + vec2(rOffset, 0.0)).r;
          color.b = texture2D(u_image, uv - vec2(rOffset, 0.0)).b;
        } else if (u_shaderEffect == 4) {
          // Chromatic Aberration
          color.r = texture2D(u_image, uv + vec2(0.004, 0.0)).r;
          color.b = texture2D(u_image, uv - vec2(0.004, 0.0)).b;
        } else if (u_shaderEffect == 5) {
          // Vignette
          float dist = distance(uv, vec2(0.5, 0.5));
          color *= smoothstep(0.8, 0.25, dist);
        } else if (u_shaderEffect == 6) {
          // Cinema Teal-Orange
          vec3 hsv = rgb2hsv(color);
          if (hsv.y > 0.1) {
            if (hsv.z > 0.5) hsv.x = 0.08; // Orange highlights
            else hsv.x = 0.52; // Teal shadows
          }
          color = hsv2rgb(hsv);
        }

        // Clamp
        color = clamp(color, 0.0, 1.0);
        gl_FragColor = vec4(color, 1.0);
      }
    `;

    const vertexShader = this.compileShader(gl.VERTEX_SHADER, vsSource);
    const fragmentShader = this.compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vertexShader || !fragmentShader) return;

    this.program = gl.createProgram();
    if (!this.program) return;

    gl.attachShader(this.program, vertexShader);
    gl.attachShader(this.program, fragmentShader);
    gl.linkProgram(this.program);

    if (!gl.getProgramParameter(this.program, gl.LINK_STATUS)) {
      console.error('[WebGL] Link error:', gl.getProgramInfoLog(this.program));
      return;
    }

    gl.useProgram(this.program);

    // Buffers setup
    const positions = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1,
    ]);
    this.positionBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, positions, gl.STATIC_DRAW);

    const texCoords = new Float32Array([
      0, 1,
      1, 1,
      0, 0,
      0, 0,
      1, 1,
      1, 0,
    ]);
    this.texCoordBuffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texCoordBuffer);
    gl.bufferData(gl.ARRAY_BUFFER, texCoords, gl.STATIC_DRAW);

    // Get uniform locations
    this.uBrightness = gl.getUniformLocation(this.program, 'u_brightness');
    this.uContrast = gl.getUniformLocation(this.program, 'u_contrast');
    this.uSaturation = gl.getUniformLocation(this.program, 'u_saturation');
    this.uTemperature = gl.getUniformLocation(this.program, 'u_temperature');
    this.uTint = gl.getUniformLocation(this.program, 'u_tint');
    this.uSharpness = gl.getUniformLocation(this.program, 'u_sharpness');
    this.uShaderEffect = gl.getUniformLocation(this.program, 'u_shaderEffect');
    this.uSplitRatio = gl.getUniformLocation(this.program, 'u_splitRatio');
    this.uTime = gl.getUniformLocation(this.program, 'u_time');
    this.uResolution = gl.getUniformLocation(this.program, 'u_resolution');

    // Create Texture
    this.texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }

  private compileShader(type: number, source: string): WebGLShader | null {
    if (!this.gl) return null;
    const shader = this.gl.createShader(type);
    if (!shader) return null;
    this.gl.shaderSource(shader, source);
    this.gl.compileShader(shader);
    if (!this.gl.getShaderParameter(shader, this.gl.COMPILE_STATUS)) {
      console.error('[WebGL] Shader compile error:', this.gl.getShaderInfoLog(shader));
      this.gl.deleteShader(shader);
      return null;
    }
    return shader;
  }

  /**
   * Render a frame from HTMLVideoElement or Image with GPU shader pipeline
   */
  public renderFrame(
    source: TexImageSource | null,
    clipProperties: Partial<TimelineClip>,
    splitRatio: number = 0.0,
    currentTimeSec: number = 0
  ) {
    if (!this.gl || !this.program || !source) return;
    const gl = this.gl;

    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.useProgram(this.program);

    // Bind Position Attribute
    const aPosition = gl.getAttribLocation(this.program, 'a_position');
    gl.enableVertexAttribArray(aPosition);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.positionBuffer);
    gl.vertexAttribPointer(aPosition, 2, gl.FLOAT, false, 0, 0);

    // Bind TexCoord Attribute
    const aTexCoord = gl.getAttribLocation(this.program, 'a_texCoord');
    gl.enableVertexAttribArray(aTexCoord);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.texCoordBuffer);
    gl.vertexAttribPointer(aTexCoord, 2, gl.FLOAT, false, 0, 0);

    // Upload Texture from Video/Canvas Frame
    gl.bindTexture(gl.TEXTURE_2D, this.texture);
    try {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } catch (e) {
      // Handle cross-origin or unloaded video
      return;
    }

    // Set Uniforms
    gl.uniform1f(this.uBrightness, clipProperties.brightness || 0);
    gl.uniform1f(this.uContrast, clipProperties.contrast !== undefined ? clipProperties.contrast : 1.0);
    gl.uniform1f(this.uSaturation, clipProperties.saturation !== undefined ? clipProperties.saturation : 1.0);
    gl.uniform1f(this.uTemperature, clipProperties.temperature || 0);
    gl.uniform1f(this.uTint, clipProperties.tint || 0);
    gl.uniform1f(this.uSharpness, clipProperties.sharpness || 0);

    let effectId = 0;
    switch (clipProperties.shaderEffect) {
      case 'glow': effectId = 1; break;
      case 'cyberpunk': effectId = 2; break;
      case 'vhs': effectId = 3; break;
      case 'chromatic': effectId = 4; break;
      case 'vignette': effectId = 5; break;
      case 'cinema_lut': effectId = 6; break;
      default: effectId = 0; break;
    }
    gl.uniform1i(this.uShaderEffect, effectId);
    gl.uniform1f(this.uSplitRatio, splitRatio);
    gl.uniform1f(this.uTime, currentTimeSec);
    gl.uniform2f(this.uResolution, this.canvas.width, this.canvas.height);

    // Draw frame
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  /**
   * Release WebGL GPU resources, buffers, textures and program
   */
  public dispose() {
    if (!this.gl) return;
    const gl = this.gl;

    try {
      if (this.positionBuffer) {
        gl.deleteBuffer(this.positionBuffer);
        this.positionBuffer = null;
      }
      if (this.texCoordBuffer) {
        gl.deleteBuffer(this.texCoordBuffer);
        this.texCoordBuffer = null;
      }
      if (this.texture) {
        gl.deleteTexture(this.texture);
        this.texture = null;
      }
      if (this.program) {
        gl.deleteProgram(this.program);
        this.program = null;
      }
    } catch (e) {
      console.warn('[WebGL] Error during dispose:', e);
    }
  }
}

