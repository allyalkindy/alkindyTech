"use client"

// A live, draggable Earth. The planet is a single WebGL shader that ray-traces
// a sphere and samples NASA imagery (public domain, borders from Natural
// Earth), so it stays pin-sharp at any size. Connection lines, satellites and
// city labels are drawn on a 2D canvas on top, using the same projection.

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

type Vec = [number, number, number]

const RAD = Math.PI / 180

function geo(lat: number, lon: number): Vec {
  return [Math.cos(lat * RAD) * Math.sin(lon * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lon * RAD)]
}

const DAR = geo(-6.8, 39.28)
const ORCHARD = geo(47.54, -122.64)

// Labelled cities are real: home, and a client. The rest show worldwide reach.
const CITIES: { at: Vec; label?: string; country?: string }[] = [
  { at: DAR, label: "Dar es Salaam", country: "Tanzania" },
  { at: ORCHARD },
  { at: geo(51.5, -0.12) },
  { at: geo(40.71, -74) },
  { at: geo(25.2, 55.27) },
  { at: geo(19.07, 72.87) },
  { at: geo(1.35, 103.82) },
  { at: geo(-23.55, -46.63) },
]

const ROUTES = [
  [0, 1], [0, 2], [0, 4], [0, 5], [2, 3], [3, 1], [4, 6], [2, 7], [0, 3],
].map(([a, b], i) => ({ a: CITIES[a].at, b: CITIES[b].at, lime: i % 2 === 0, offset: i * 0.37, speed: 0.16 + (i % 3) * 0.04 }))

const VERTEX = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D map;
uniform vec2 centre;
uniform float radius;
uniform vec3 east, north, front;
out vec4 colour;
const float PI = 3.141592653589793;
void main() {
  vec2 p = (gl_FragCoord.xy - centre) / radius;
  float d = length(p);
  vec3 sun = normalize(vec3(-0.55, 0.55, 0.62));
  if (d > 1.0) {
    // Atmosphere: a thin bright rim that fades into space.
    float side = 0.55 + 0.45 * dot(p / d, sun.xy);
    float a = (exp(-(d - 1.0) * 38.0) * 0.85 + exp(-(d - 1.0) * 8.0) * 0.28) * side;
    colour = vec4(vec3(0.34, 0.52, 1.0) * a, a);
    return;
  }
  vec3 n = vec3(p, sqrt(1.0 - d * d));
  vec3 g = n.x * east + n.y * north + n.z * front;
  float u = atan(g.x, g.z) / (2.0 * PI) + 0.5;
  float v = 0.5 - asin(clamp(g.y, -1.0, 1.0)) / PI;
  // Pick the continuous copy of u so mipmaps don't seam at the date line.
  float u1 = fract(u);
  float u2 = fract(u + 0.5) - 0.5;
  float su = fwidth(u1) <= fwidth(u2) + 0.0001 ? u1 : u2;
  vec3 c = texture(map, vec2(su, v)).rgb;
  float light = 0.95 + 0.65 * max(dot(n, sun), 0.0);
  float city = smoothstep(0.35, 0.9, c.r - c.b * 0.35);
  c = c * light + c * city * 0.8;
  float rim = pow(1.0 - n.z, 2.6);
  c = mix(c, vec3(0.36, 0.55, 1.0), rim * (0.45 + 0.4 * max(dot(n.xy, sun.xy), 0.0)));
  float edge = smoothstep(1.0, 1.0 - 1.5 / radius, d);
  colour = vec4(c * edge + vec3(0.34, 0.52, 1.0) * (1.0 - edge) * 0.8, 1.0);
}`

function setup(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()!
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const at = (name: string) => gl.getUniformLocation(program, name)
  return { centre: at("centre"), radius: at("radius"), east: at("east"), north: at("north"), front: at("front") }
}

function slerp(a: Vec, b: Vec, t: number, angle: number): Vec {
  const s = Math.sin(angle)
  const ka = Math.sin((1 - t) * angle) / s
  const kb = Math.sin(t * angle) / s
  return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]
}

const ease = (p: number) => p * p * (3 - 2 * p)

export function Globe() {
  const wrapRef = useRef<HTMLDivElement>(null)
  const glRef = useRef<HTMLCanvasElement>(null)
  const topRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current!
    const glCanvas = glRef.current!
    const top = topRef.current!
    const gl = glCanvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true })
    const ctx = top.getContext("2d")
    const uniforms = gl && setup(gl)
    // Without the globe there is no flight, so the opening is one plain screen.
    const giveUp = () => {
      wrap.closest("section")!.style.height = "auto"
      setFailed(true)
    }
    if (!gl || !ctx || !uniforms) {
      giveUp()
      return
    }

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    // The hero section receives drags, so text and buttons keep working.
    const stage = wrap.parentElement!
    const track = stage.parentElement!

    // Place names are set in the headline serif, like lettering on a printed map.
    const serif = getComputedStyle(stage.querySelector("h1") ?? document.body).fontFamily
    let width = 0, height = 0, dpr = 1, cx = 0, cy = 0, R = 0
    let baseX = 0, baseY = 0, baseR = 0, dive = 0, dived = 0, sharp = false, arrived = 0, named = 0, onLeft = false, quality = 1, pace = 0.016
    let lon = 42, lat = 12, spin = -3.2, tiltLon = 0, tiltLat = 0, aimLon = 0, aimLat = 0
    let dragging = false, lastX = 0, lastY = 0, lastMove = 0
    let frame = 0, previous = performance.now(), visible = true, loaded = false, disposed = false

    const stars = Array.from({ length: 170 }, (_, i) => {
      const r = (n: number) => (Math.sin(i * n) * 43758.5453) % 1
      return { x: Math.abs(r(12.9898)), y: Math.abs(r(78.233)), size: 0.4 + Math.abs(r(3.7)) * 1.1, phase: i }
    })

    const resize = () => {
      width = wrap.clientWidth
      height = wrap.clientHeight
      const wide = width >= 1024
      dpr = Math.min(window.devicePixelRatio || 1, wide ? 2 : 1.75)
      // Lines and labels stay sharp even when the planet itself is softened.
      for (const [canvas, scale] of [[glCanvas, dpr * quality], [top, dpr]] as const) {
        canvas.width = Math.round(width * scale)
        canvas.height = Math.round(height * scale)
      }
      // Big planet on the right on desktop; rising below the text on phones.
      R = baseR = wide ? Math.min(height * 0.6, width * 0.37) : width * 0.72
      cx = baseX = wide ? width * 0.75 : width * 0.62
      cy = baseY = wide ? height * 0.57 : height - R * 0.34
      onScroll()
    }

    // Scrolling through the opening flies the camera down to Dar es Salaam.
    const onScroll = () => {
      const room = track.offsetHeight - stage.offsetHeight
      dive = still || room < 50 ? 0 : Math.min(Math.max(-track.getBoundingClientRect().top / room, 0), 1)
      stage.style.setProperty("--dive", dive.toFixed(3))
      stage.toggleAttribute("data-away", dive > 0.35)
    }

    const load = (url: string) =>
      new Promise<void>((resolve, reject) => {
        const image = new window.Image()
        image.onload = async () => {
          await image.decode().catch(() => {})
          if (disposed) return
          const texture = gl.createTexture()
          gl.bindTexture(gl.TEXTURE_2D, texture)
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
          gl.generateMipmap(gl.TEXTURE_2D)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT)
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
          const aniso = gl.getExtension("EXT_texture_filter_anisotropic")
          if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8)
          resolve()
        }
        image.onerror = reject
        image.src = url
      })

    let east: Vec = [1, 0, 0], north: Vec = [0, 1, 0], front: Vec = [0, 0, 1]

    // Geographic point -> screen. `lift` raises it above the surface.
    const project = (p: Vec, lift = 1) => {
      const x = (p[0] * east[0] + p[1] * east[1] + p[2] * east[2]) * lift
      const y = (p[0] * north[0] + p[1] * north[1] + p[2] * north[2]) * lift
      const z = (p[0] * front[0] + p[1] * front[1] + p[2] * front[2]) * lift
      return { x: cx + x * R, y: cy - y * R, z, seen: z > 0 || x * x + y * y > 1 }
    }

    const stroke = (points: { x: number; y: number; seen: boolean }[], colour: string, size: number) => {
      ctx.strokeStyle = colour
      ctx.lineWidth = size
      ctx.beginPath()
      let drawing = false
      for (const p of points) {
        if (!p.seen) drawing = false
        else if (drawing) ctx.lineTo(p.x, p.y)
        else {
          ctx.moveTo(p.x, p.y)
          drawing = true
        }
      }
      ctx.stroke()
    }

    const dot = (x: number, y: number, r: number, colour: string) => {
      ctx.fillStyle = colour
      ctx.beginPath()
      ctx.arc(x, y, r, 0, Math.PI * 2)
      ctx.fill()
    }

    const drawOverlay = (t: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.clearRect(0, 0, width, height)
      ctx.lineCap = "round"

      for (const s of stars) {
        const x = (s.x * width + tiltLon * 2.5 * s.size + width) % width
        const y = s.y * height - tiltLat * 2.5 * s.size
        if (Math.hypot(x - cx, y - cy) < R * 1.04) continue
        dot(x, y, s.size * 0.8, `rgba(200,215,255,${0.25 + 0.3 * Math.sin(t * 0.8 + s.phase)})`)
      }

      // Two tilted orbits, each with a satellite.
      for (const [tilt, turn, speed] of [[0.45, 0.4, 0.22], [-0.7, 2.2, -0.16]]) {
        const orbit = (a: number) => {
          const x = Math.cos(a) * 1.2, z = Math.sin(a) * 1.2
          const y = x * Math.sin(tilt)
          const xr = x * Math.cos(tilt)
          const wx = xr * Math.cos(turn) - z * Math.sin(turn)
          const wz = xr * Math.sin(turn) + z * Math.cos(turn)
          return { x: cx + wx * R, y: cy - y * R, seen: wz > 0 || wx * wx + y * y > 1 }
        }
        stroke(Array.from({ length: 121 }, (_, i) => orbit((i / 120) * Math.PI * 2)), "rgba(170,190,255,0.16)", 1)
        const sat = orbit(t * speed)
        if (sat.seen) {
          dot(sat.x, sat.y, 7, "rgba(198,244,50,0.18)")
          dot(sat.x, sat.y, 2.4, "#eaffb0")
        }
      }

      ctx.globalCompositeOperation = "lighter"
      for (const route of ROUTES) {
        const angle = Math.acos(route.a[0] * route.b[0] + route.a[1] * route.b[1] + route.a[2] * route.b[2])
        const at = (k: number) => project(slerp(route.a, route.b, k, angle), 1 + Math.sin(Math.PI * k) * angle * 0.13)
        const rgb = route.lime ? "198,244,50" : "110,130,255"
        stroke(Array.from({ length: 65 }, (_, i) => at(i / 64)), `rgba(${rgb},0.45)`, 1.4)
        // A pulse of light travelling along the route.
        const head = (t * route.speed + route.offset) % 1.35
        for (let i = 0; i < 14; i++) {
          const k0 = head - (i + 1) * 0.022, k1 = head - i * 0.022
          if (k1 <= 0 || k0 >= 1) continue
          const segment = [at(Math.max(k0, 0)), at(Math.min(k1, 1))]
          const fade = 1 - i / 14
          stroke(segment, `rgba(${rgb},${0.22 * fade})`, 9 * fade + 1)
          stroke(segment, `rgba(${rgb},${fade})`, 2.8 * fade + 0.5)
        }
        if (head < 1) {
          const tip = at(head)
          if (tip.seen) {
            dot(tip.x, tip.y, 7, `rgba(${rgb},0.35)`)
            dot(tip.x, tip.y, 2.6, "#ffffff")
          }
        }
      }
      ctx.globalCompositeOperation = "source-over"

      CITIES.forEach((city, i) => {
        const p = project(city.at)
        if (p.z <= 0.05) return
        const ping = (t * (city.label ? 0.35 : 0.6) + i * 0.17) % 1
        ctx.strokeStyle = `rgba(198,244,50,${(1 - ping) * 0.8 * Math.min(p.z * 3, 1)})`
        ctx.lineWidth = 1.2
        ctx.beginPath()
        ctx.arc(p.x, p.y, 3 + ping * (city.label ? 26 : 16), 0, Math.PI * 2)
        ctx.stroke()
        if (!city.label || !city.country) {
          dot(p.x, p.y, 2.2, "#C6F432")
          return
        }
        dot(p.x, p.y, 6.5, "rgba(10,11,16,0.75)")
        dot(p.x, p.y, 4.2, "#C6F432")

        // The name stands on a fine line above the city and grows as we land.
        const wide = width >= 1024
        const size = wide ? 25 * (1 + ease(dived) * 0.6) : 20
        const stem = size * 2.5
        const nameFont = `500 ${size}px ${serif}`
        const countryFont = `italic 400 ${size * 0.72}px ${serif}`
        ctx.font = nameFont
        const w = ctx.measureText(city.label).width
        // It keeps its side while it fits there, and changes only while hidden,
        // so it never jumps across the line. Wide screens keep it on the right,
        // away from the headline.
        const fitsRight = p.x + 12 + w <= width - 8
        const fitsLeft = p.x - 12 - w >= 8
        if (named < 0.03 || still) onLeft = !wide && !fitsRight
        const left = onLeft
        const x = left ? p.x - 12 : p.x + 12
        const start = left ? x - w : x
        const fits = left ? fitsLeft : fitsRight
        const y = p.y - stem

        // It fades away near the headline, the buttons and the screen edges.
        const clear =
          fits && p.z > 0.25 && p.x < width - 4 && y > 80 && p.y < height - 60 &&
          (dived > 0.4 || (wide ? start > width * 0.5 : y > height - R * 0.95))
        named = still ? Number(clear) : named + (Number(clear) - named) * 0.12
        if (named < 0.03) return

        ctx.globalAlpha = named
        ctx.strokeStyle = "#C6F432"
        ctx.lineWidth = 1.25
        ctx.beginPath()
        ctx.moveTo(p.x, p.y - 9)
        ctx.lineTo(p.x, y)
        ctx.stroke()
        // A soft dark edge keeps the letters readable over city lights.
        ctx.textAlign = left ? "right" : "left"
        ctx.lineJoin = "round"
        ctx.lineWidth = 4
        ctx.strokeStyle = "rgba(10,11,16,0.6)"
        for (const [text, face, colour, down] of [
          [city.label, nameFont, "#F4F5F7", 0.74],
          [city.country, countryFont, "#C6F432", 1.62],
        ] as const) {
          ctx.font = face
          ctx.strokeText(text, x, y + size * down)
          ctx.fillStyle = colour
          ctx.fillText(text, x, y + size * down)
        }
        ctx.globalAlpha = 1
      })
    }

    const draw = (now: number) => {
      frame = 0
      const dt = Math.min((now - previous) / 1000, 0.05)
      // A device that can't keep up gets a softer planet instead of a jerky one.
      pace += (Math.min((now - previous) / 1000, 0.1) - pace) * 0.05
      if (pace > 0.034 && quality > 0.4) {
        quality *= 0.75
        pace = 0.016
        resize()
      }
      previous = now
      if (!dragging) {
        lon += spin * dt
        // A flick slows back down to the gentle idle rotation.
        spin += ((still ? 0 : -3.2) - spin) * Math.min(dt * 1.4, 1)
      }
      tiltLon += (aimLon - tiltLon) * Math.min(dt * 4, 1)
      tiltLat += (aimLat - tiltLat) * Math.min(dt * 4, 1)

      dived += (dive - dived) * Math.min(dt * 7, 1)
      const d = ease(dived)
      // On arrival the planet comes in from deep space, still turning.
      if (!arrived) arrived = now
      const far = still ? 0 : Math.pow(1 - Math.min((now - arrived) / 2600, 1), 4)
      R = baseR * (1 + d * 1.5) * (1 - far * 0.8)
      cx = baseX + (width * 0.5 - baseX) * d
      cy = baseY + (height * 0.42 - baseY) * d
      // Turn the short way round, and stay on Dar es Salaam once there.
      const away = ((39.28 - lon + 540) % 360 + 360) % 360 - 180
      const lonR = (lon - far * 150 + away * d + tiltLon * (1 - d * 0.7)) * RAD
      const latR = (Math.max(-60, Math.min(70, lat + tiltLat)) * (1 - d) - 6.8 * d) * RAD
      front = [Math.cos(latR) * Math.sin(lonR), Math.sin(latR), Math.cos(latR) * Math.cos(lonR)]
      east = [Math.cos(lonR), 0, -Math.sin(lonR)]
      north = [-Math.sin(latR) * Math.sin(lonR), Math.cos(latR), -Math.sin(latR) * Math.cos(lonR)]

      gl.viewport(0, 0, glCanvas.width, glCanvas.height)
      gl.uniform2f(uniforms.centre, cx * dpr * quality, (height - cy) * dpr * quality)
      gl.uniform1f(uniforms.radius, R * dpr * quality)
      gl.uniform3fv(uniforms.east, east)
      gl.uniform3fv(uniforms.north, north)
      gl.uniform3fv(uniforms.front, front)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      drawOverlay(still ? 0 : now / 1000)

      if (!still || dragging) request()
    }

    // Only animate while the hero is on screen and the textures are in.
    const request = () => {
      if (!frame && visible && loaded && !disposed) frame = requestAnimationFrame(draw)
    }

    const down = (e: PointerEvent) => {
      if ((e.target as Element).closest("a, button") || e.button !== 0) return
      dragging = true
      lastX = e.clientX
      lastY = e.clientY
      lastMove = e.timeStamp
      spin = 0
      stage.style.cursor = "grabbing"
      request()
    }
    const move = (e: PointerEvent) => {
      if (dragging) {
        const perPixel = 57.3 / R
        const dx = (e.clientX - lastX) * perPixel
        lon -= dx
        lat = Math.max(-35, Math.min(55, lat + (e.clientY - lastY) * perPixel))
        spin = Math.max(-140, Math.min(140, -dx / (Math.max(e.timeStamp - lastMove, 8) / 1000)))
        lastX = e.clientX
        lastY = e.clientY
        lastMove = e.timeStamp
        request()
      } else if (e.pointerType === "mouse" && !still) {
        const box = wrap.getBoundingClientRect()
        aimLon = ((e.clientX - box.left) / box.width - 0.5) * 12
        aimLat = -((e.clientY - box.top) / box.height - 0.5) * 9
      }
    }
    const up = () => {
      dragging = false
      stage.style.cursor = "grab"
    }

    const sizes = new ResizeObserver(() => {
      resize()
      request()
    })
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      previous = performance.now()
      request()
    })

    // Tabbing back up to the buttons brings their screen back.
    const focused = () => {
      if (dive > 0.1) window.scrollTo({ top: 0 })
    }
    stage.addEventListener("focusin", focused)

    resize()
    sizes.observe(wrap)
    seen.observe(wrap)
    stage.style.cursor = "grab"
    // Vertical swipes still scroll the page; sideways swipes turn the globe.
    stage.style.touchAction = "pan-y"
    stage.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move, { passive: true })
    window.addEventListener("pointerup", up)
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("pointercancel", up)

    // Large screens get a sharper map for the flight. It loads once the planet
    // has settled, so it never interrupts the arrival or the scroll.
    let later: ReturnType<typeof setTimeout> | undefined
    function sharpen() {
      const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData
      if (sharp || !loaded || width < 1024 || saveData || gl!.getParameter(gl!.MAX_TEXTURE_SIZE) < 8192) return
      sharp = true
      load("/assets/earth/earth-8k.webp").then(request).catch(() => {})
    }

    // The lettering may arrive after the first drawing.
    document.fonts.ready.then(request)

    load("/assets/earth/earth-4k.webp")
      .then(() => {
        loaded = true
        setReady(true)
        previous = performance.now()
        request()
        later = setTimeout(sharpen, 2800)
      })
      .catch(() => {
        if (!loaded) giveUp()
      })

    return () => {
      disposed = true
      clearTimeout(later)
      cancelAnimationFrame(frame)
      sizes.disconnect()
      seen.disconnect()
      stage.removeEventListener("pointerdown", down)
      stage.removeEventListener("focusin", focused)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("pointercancel", up)
    }
  }, [])

  return (
    <div ref={wrapRef} className="absolute inset-0 select-none">
      {failed ? (
        // No WebGL: the still artwork.
        <Image src="/assets/art/globe.jpg" alt="Earth at night with connections between continents" fill priority sizes="100vw" className="object-cover object-[68%_50%]" />
      ) : (
        <>
          <canvas ref={glRef} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />
          <canvas
            ref={topRef}
            role="img"
            aria-label="A turning globe with lines of light connecting Dar es Salaam to cities around the world"
            className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`}
          />
        </>
      )}
    </div>
  )
}
