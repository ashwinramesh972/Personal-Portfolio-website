import { BACKDROP, SHADOW, SOLID } from './shaders'
import { STRIDE } from './shape'

const SHADOW_SIZE = 1536

function build(gl, { vertex, fragment }) {
  const program = gl.createProgram()
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type)
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const logs = gl.getAttachedShaders(program).map((s) => gl.getShaderInfoLog(s))
    throw new Error([...logs, gl.getProgramInfoLog(program)].join('\n'))
  }
  const at = {}
  for (let i = 0; i < gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS); i++) {
    const { name } = gl.getActiveUniform(program, i)
    at[name.replace('[0]', '')] = gl.getUniformLocation(program, name)
  }
  return { program, at }
}

// Everything that talks to the graphics card. The rest of the world only hands it lists of things to draw.
export function createRenderer(canvas) {
  const gl = canvas.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const solid = build(gl, SOLID)
  const shadow = build(gl, SHADOW)
  const backdrop = build(gl, BACKDROP)
  const empty = gl.createVertexArray()

  const shadowMap = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, shadowMap)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHADOW_SIZE, SHADOW_SIZE, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null)
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL],
  ]) gl.texParameteri(gl.TEXTURE_2D, key, value)
  const shadowBuffer = gl.createFramebuffer()
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer)
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowMap, 0)
  gl.bindFramebuffer(gl.FRAMEBUFFER, null)

  function mesh(shape) {
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape.data), gl.STATIC_DRAW)
    let offset = 0
    ;[3, 3, 3, 1, 2].forEach((size, i) => {
      gl.enableVertexAttribArray(i)
      gl.vertexAttribPointer(i, size, gl.FLOAT, false, STRIDE * 4, offset * 4)
      offset += size
    })
    gl.bindVertexArray(null)
    return { vao, count: shape.data.length / STRIDE }
  }

  // A picture from a 2D canvas. Call `update` after drawing on that canvas again.
  function picture(source) {
    const texture = gl.createTexture()
    const update = () => {
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.generateMipmap(gl.TEXTURE_2D)
    }
    update()
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    const sharp = gl.getExtension('EXT_texture_filter_anisotropic')
    if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 4)
    return { texture, update }
  }

  const three = (at, name, v) => gl.uniform3f(at[name], v[0], v[1], v[2])

  function drawShadows(items, matrix) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowBuffer)
    gl.viewport(0, 0, SHADOW_SIZE, SHADOW_SIZE)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(shadow.program)
    gl.uniformMatrix4fv(shadow.at.uShadow, false, matrix)
    gl.enable(gl.POLYGON_OFFSET_FILL)
    gl.polygonOffset(1.5, 3)
    for (const item of items) {
      if (item.shadow === false) continue
      gl.uniformMatrix4fv(shadow.at.uModel, false, item.matrix)
      gl.bindVertexArray(item.mesh.vao)
      gl.drawArrays(gl.TRIANGLES, 0, item.mesh.count)
    }
    gl.disable(gl.POLYGON_OFFSET_FILL)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  function setSky(at, light) {
    three(at, 'uSkyTop', light.top)
    three(at, 'uSkyLow', light.low)
    three(at, 'uSunDir', light.sunDir)
    three(at, 'uSunCol', light.sun)
  }

  function draw(items, view, light, signs, screen) {
    const withShadows = view.shadows && Math.max(...light.sun) > 0.04
    gl.enable(gl.DEPTH_TEST)
    gl.disable(gl.BLEND)
    if (withShadows) drawShadows(items, view.shadowMatrix)

    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    gl.useProgram(solid.program)
    const { at } = solid
    setSky(at, light)
    gl.uniformMatrix4fv(at.uView, false, view.matrix)
    gl.uniformMatrix4fv(at.uShadow, false, view.shadowMatrix)
    three(at, 'uEye', view.eye)
    three(at, 'uAmbTop', light.ambientTop)
    three(at, 'uAmbLow', light.ambientLow)
    gl.uniform4fv(at.uLamp, light.lamps)
    gl.uniform3fv(at.uLampCol, light.lampColours)
    gl.uniform1f(at.uTime, view.time)
    gl.uniform1f(at.uWalked, view.walked)
    gl.uniform1f(at.uFog, light.fog)
    gl.uniform1f(at.uShadows, withShadows ? 1 : 0)
    ;[shadowMap, signs.texture, screen.texture].forEach((texture, i) => {
      gl.activeTexture(gl.TEXTURE0 + i)
      gl.bindTexture(gl.TEXTURE_2D, texture)
    })
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1i(at.uShadowMap, 0)
    gl.uniform1i(at.uSigns, 1)
    gl.uniform1i(at.uScreen, 2)

    // Signs have soft edges, so they are drawn last, blended over what is behind them.
    for (const pass of [false, true]) {
      if (pass) {
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA)
      }
      for (const item of items) {
        if (Boolean(item.sign) !== pass) continue
        gl.uniformMatrix4fv(at.uModel, false, item.matrix)
        three(at, 'uTint', item.tint ?? [1, 1, 1])
        gl.uniform1f(at.uNear, item.near ?? 0)
        gl.uniform4f(at.uWave, item.wave ?? 0, 0, 0, 0)
        gl.uniform1f(at.uIsScreen, item.screen ? 1 : 0)
        gl.uniform1f(at.uLight, item.light ?? 0)
        gl.bindVertexArray(item.mesh.vao)
        gl.drawArrays(gl.TRIANGLES, 0, item.mesh.count)
      }
      if (!pass) {
        gl.useProgram(backdrop.program)
        setSky(backdrop.at, light)
        three(backdrop.at, 'uForward', view.forward)
        three(backdrop.at, 'uRight', view.right)
        three(backdrop.at, 'uUp', view.up)
        gl.uniform4fv(backdrop.at.uLens, view.lens)
        gl.uniform1f(backdrop.at.uStars, light.stars)
        gl.uniform1f(backdrop.at.uMoon, light.moon)
        gl.bindVertexArray(empty)
        gl.depthFunc(gl.LEQUAL)
        gl.drawArrays(gl.TRIANGLES, 0, 3)
        gl.depthFunc(gl.LESS)
        gl.useProgram(solid.program)
      }
    }
    gl.disable(gl.BLEND)
    gl.bindVertexArray(null)
  }

  const destroy = () => gl.getExtension('WEBGL_lose_context')?.loseContext()

  return { mesh, picture, draw, destroy }
}
