import { useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext.jsx'

export default function StarBackground() {
  const canvasRef = useRef(null)
  const { starColor, darkMode } = useApp()

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    let animationId
    let time = 0

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }
    resize()
    window.addEventListener('resize', resize)

    // Generar estrellas
    const STAR_COUNT = 120
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: Math.random(),
      y: Math.random(),
      size: Math.random() * 2.2 + 0.3,
      speed: Math.random() * 0.4 + 0.1,
      phase: Math.random() * Math.PI * 2,
      twinkleSpeed: Math.random() * 0.02 + 0.005,
    }))

    // Generar nebulosas
    const nebulas = [
      { x: 0.15, y: 0.2, rx: 0.25, ry: 0.18, color: '78,205,196', opacity: 0.035, rotation: 0.3 },
      { x: 0.8, y: 0.35, rx: 0.22, ry: 0.16, color: '200,192,232', opacity: 0.04, rotation: -0.5 },
      { x: 0.5, y: 0.7, rx: 0.3, ry: 0.2, color: '255,107,107', opacity: 0.025, rotation: 0.8 },
      { x: 0.25, y: 0.75, rx: 0.2, ry: 0.14, color: '255,211,61', opacity: 0.02, rotation: -0.2 },
      { x: 0.85, y: 0.8, rx: 0.18, ry: 0.22, color: '78,205,196', opacity: 0.03, rotation: 1.2 },
    ]

    // Generar galaxias
    const galaxies = [
      { x: 0.72, y: 0.18, size: 0.06, angle: 0.4, color: '200,192,232' },
      { x: 0.18, y: 0.55, size: 0.05, angle: -0.6, color: '78,205,196' },
      { x: 0.6, y: 0.88, size: 0.04, angle: 0.9, color: '255,211,61' },
    ]

    // Estrellas fugaces
    let shootingStars = []
    const spawnShootingStar = () => {
      shootingStars.push({
        x: Math.random() * 0.6,
        y: Math.random() * 0.4,
        length: Math.random() * 0.15 + 0.08,
        speed: Math.random() * 0.008 + 0.005,
        opacity: 1,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        progress: 0,
      })
    }

    const getStarColor = (opacity = 1) => {
      if (starColor === 'random') {
        const colors = ['#FFFFFF', '#FFD93D', '#4ECDC4', '#C8C0E8', '#FF6B9D', '#FF9F43']
        return colors[Math.floor(Math.random() * colors.length)]
      }
      return starColor
    }

    const hexToRgb = (hex) => {
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      return `${r},${g},${b}`
    }

    const drawNebula = (nebula) => {
      const x = nebula.x * canvas.width
      const y = nebula.y * canvas.height
      const rx = nebula.rx * canvas.width
      const ry = nebula.ry * canvas.height

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(nebula.rotation + time * 0.0001)

      const gradient = ctx.createRadialGradient(0, 0, 0, 0, rx * 0.5, Math.max(rx, ry))
      gradient.addColorStop(0, `rgba(${nebula.color}, ${nebula.opacity * 2.5})`)
      gradient.addColorStop(0.4, `rgba(${nebula.color}, ${nebula.opacity * 1.2})`)
      gradient.addColorStop(0.7, `rgba(${nebula.color}, ${nebula.opacity * 0.5})`)
      gradient.addColorStop(1, `rgba(${nebula.color}, 0)`)

      ctx.scale(1, ry / rx)
      ctx.beginPath()
      ctx.arc(0, 0, rx, 0, Math.PI * 2)
      ctx.fillStyle = gradient
      ctx.fill()
      ctx.restore()
    }

    const drawGalaxy = (galaxy) => {
      const x = galaxy.x * canvas.width
      const y = galaxy.y * canvas.height
      const size = galaxy.size * Math.min(canvas.width, canvas.height)

      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(galaxy.angle + time * 0.0003)

      // Núcleo brillante
      const coreGradient = ctx.createRadialGradient(0, 0, 0, 0, 0, size * 0.15)
      coreGradient.addColorStop(0, `rgba(${galaxy.color}, 0.5)`)
      coreGradient.addColorStop(1, `rgba(${galaxy.color}, 0)`)
      ctx.beginPath()
      ctx.arc(0, 0, size * 0.15, 0, Math.PI * 2)
      ctx.fillStyle = coreGradient
      ctx.fill()

      // Brazos espirales
      for (let arm = 0; arm < 2; arm++) {
        ctx.save()
        ctx.rotate(arm * Math.PI)
        for (let i = 0; i < 60; i++) {
          const t = i / 60
          const r = t * size
          const angle = t * Math.PI * 3
          const px = Math.cos(angle) * r
          const py = Math.sin(angle) * r * 0.4
          const dotSize = (1 - t) * 1.5 + 0.3
          const op = (1 - t) * 0.35

          ctx.beginPath()
          ctx.arc(px, py, dotSize, 0, Math.PI * 2)
          ctx.fillStyle = `rgba(${galaxy.color}, ${op})`
          ctx.fill()
        }
        ctx.restore()
      }

      // Halo exterior
      const haloGradient = ctx.createRadialGradient(0, 0, size * 0.3, 0, 0, size * 0.9)
      haloGradient.addColorStop(0, `rgba(${galaxy.color}, 0.06)`)
      haloGradient.addColorStop(1, `rgba(${galaxy.color}, 0)`)
      ctx.scale(1, 0.45)
      ctx.beginPath()
      ctx.arc(0, 0, size * 0.9, 0, Math.PI * 2)
      ctx.fillStyle = haloGradient
      ctx.fill()

      ctx.restore()
    }

    const draw = () => {
      time++
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Fondo base
      const bgGradient = ctx.createLinearGradient(0, 0, canvas.width * 0.3, canvas.height)
      bgGradient.addColorStop(0, darkMode ? '#08081a' : '#0d0d20')
      bgGradient.addColorStop(0.5, darkMode ? '#0a0d18' : '#0d1020')
      bgGradient.addColorStop(1, darkMode ? '#080a18' : '#0a0d1a')
      ctx.fillStyle = bgGradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Nebulosas
      nebulas.forEach(drawNebula)

      // Galaxias
      galaxies.forEach(drawGalaxy)

      // Polvo estelar — capa de micropartículas
      for (let i = 0; i < 40; i++) {
        const x = ((i * 73.1 + time * 0.01) % 1) * canvas.width
        const y = ((i * 37.7) % 1) * canvas.height
        const op = 0.05 + Math.sin(time * 0.01 + i) * 0.03
        ctx.beginPath()
        ctx.arc(x, y, 0.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${op})`
        ctx.fill()
      }

      // Estrellas principales
      stars.forEach((star, i) => {
        const x = star.x * canvas.width
        const y = star.y * canvas.height
        const twinkle = Math.sin(time * star.twinkleSpeed + star.phase)
        const opacity = 0.3 + twinkle * 0.5
        const size = star.size * (0.8 + twinkle * 0.3)

        if (opacity <= 0) return

        const color = starColor === 'random'
          ? ['255,255,255', '255,211,61', '78,205,196', '200,192,232', '255,107,157'][i % 5]
          : hexToRgb(starColor === '#FFFFFF' ? '#ffffff' : starColor)

        // Brillo exterior
        if (size > 1.5) {
          const glowGradient = ctx.createRadialGradient(x, y, 0, x, y, size * 3)
          glowGradient.addColorStop(0, `rgba(${color}, ${opacity * 0.3})`)
          glowGradient.addColorStop(1, `rgba(${color}, 0)`)
          ctx.beginPath()
          ctx.arc(x, y, size * 3, 0, Math.PI * 2)
          ctx.fillStyle = glowGradient
          ctx.fill()
        }

        // Estrella principal
        ctx.beginPath()
        ctx.arc(x, y, size, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, ${Math.min(opacity, 1)})`
        ctx.fill()

        // Cruz de luz en estrellas grandes
        if (size > 1.8 && opacity > 0.6) {
          ctx.save()
          ctx.strokeStyle = `rgba(${color}, ${opacity * 0.4})`
          ctx.lineWidth = 0.5
          ctx.beginPath()
          ctx.moveTo(x - size * 3, y)
          ctx.lineTo(x + size * 3, y)
          ctx.moveTo(x, y - size * 3)
          ctx.lineTo(x, y + size * 3)
          ctx.stroke()
          ctx.restore()
        }
      })

      // Estrellas fugaces
      if (Math.random() < 0.003) spawnShootingStar()

      shootingStars = shootingStars.filter(ss => ss.progress < 1)
      shootingStars.forEach(ss => {
        ss.progress += ss.speed
        ss.opacity = Math.sin(ss.progress * Math.PI)

        const startX = ss.x * canvas.width
        const startY = ss.y * canvas.height
        const dist = ss.length * canvas.width
        const endX = startX + Math.cos(ss.angle) * dist * ss.progress
        const endY = startY + Math.sin(ss.angle) * dist * ss.progress
        const trailX = startX + Math.cos(ss.angle) * dist * Math.max(0, ss.progress - 0.3)
        const trailY = startY + Math.sin(ss.angle) * dist * Math.max(0, ss.progress - 0.3)

        const gradient = ctx.createLinearGradient(trailX, trailY, endX, endY)
        gradient.addColorStop(0, `rgba(255,255,255,0)`)
        gradient.addColorStop(0.7, `rgba(255,255,255,${ss.opacity * 0.4})`)
        gradient.addColorStop(1, `rgba(255,255,255,${ss.opacity})`)

        ctx.save()
        ctx.strokeStyle = gradient
        ctx.lineWidth = 1.5
        ctx.lineCap = 'round'
        ctx.beginPath()
        ctx.moveTo(trailX, trailY)
        ctx.lineTo(endX, endY)
        ctx.stroke()

        // Punto brillante al frente
        ctx.beginPath()
        ctx.arc(endX, endY, 1.5, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(255,255,255,${ss.opacity})`
        ctx.fill()
        ctx.restore()
      })

      animationId = requestAnimationFrame(draw)
    }

    draw()

    return () => {
      cancelAnimationFrame(animationId)
      window.removeEventListener('resize', resize)
    }
  }, [starColor, darkMode])

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0, left: '50%',
        transform: 'translateX(-50%)',
        width: '100%', maxWidth: 390,
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  )
}