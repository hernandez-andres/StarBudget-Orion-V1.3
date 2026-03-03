import { useEffect, useState } from 'react'

export default function OrionAvatar({ size = 60, mood = 'neutral', animated = true }) {
  const [blink, setBlink] = useState(false)
  const [antenaPulse, setAntenaPulse] = useState(false)

  useEffect(() => {
    if (!animated) return
    const blinkInterval = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 150)
    }, 3000 + Math.random() * 2000)

    const antenaInterval = setInterval(() => {
      setAntenaPulse(true)
      setTimeout(() => setAntenaPulse(false), 600)
    }, 4000)

    return () => { clearInterval(blinkInterval); clearInterval(antenaInterval) }
  }, [animated])

  const moodColors = {
    neutral:  { skin: '#F4C89A', hair: '#2C1810', eyes: '#4ECDC4', glow: '#4ECDC4' },
    happy:    { skin: '#F4C89A', hair: '#2C1810', eyes: '#FFD93D', glow: '#FFD93D' },
    sarcastic:{ skin: '#F4C89A', hair: '#2C1810', eyes: '#C8C0E8', glow: '#C8C0E8' },
    warning:  { skin: '#F4C89A', hair: '#2C1810', eyes: '#FF9F43', glow: '#FF9F43' },
    angry:    { skin: '#F4A07A', hair: '#2C1810', eyes: '#FF6B6B', glow: '#FF6B6B' },
    thinking: { skin: '#F4C89A', hair: '#2C1810', eyes: '#B7D5C8', glow: '#B7D5C8' },
  }

  const c = moodColors[mood] || moodColors.neutral
  const s = size
  const cx = s / 2

  // Expresiones según mood
  const getMouth = () => {
    switch (mood) {
      case 'happy':
        return <path d={`M ${cx-8} ${s*0.62} Q ${cx} ${s*0.70} ${cx+8} ${s*0.62}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      case 'angry':
        return <path d={`M ${cx-8} ${s*0.66} Q ${cx} ${s*0.60} ${cx+8} ${s*0.66}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
      case 'sarcastic':
        return <>
          <path d={`M ${cx-8} ${s*0.64} Q ${cx-2} ${s*0.68} ${cx+8} ${s*0.62}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <circle cx={cx+6} cy={s*0.61} r="1.5" fill={c.hair} opacity="0.6"/>
        </>
      case 'thinking':
        return <path d={`M ${cx-6} ${s*0.64} Q ${cx} ${s*0.67} ${cx+6} ${s*0.64}`} stroke={c.hair} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      default:
        return <path d={`M ${cx-7} ${s*0.64} Q ${cx} ${s*0.68} ${cx+7} ${s*0.64}`} stroke={c.hair} strokeWidth="1.6" fill="none" strokeLinecap="round"/>
    }
  }

  const getEyebrows = () => {
    switch (mood) {
      case 'angry':
        return <>
          <path d={`M ${cx-10} ${s*0.42} L ${cx-4} ${s*0.44}`} stroke={c.hair} strokeWidth="2" strokeLinecap="round"/>
          <path d={`M ${cx+4} ${s*0.44} L ${cx+10} ${s*0.42}`} stroke={c.hair} strokeWidth="2" strokeLinecap="round"/>
        </>
      case 'sarcastic':
        return <>
          <path d={`M ${cx-10} ${s*0.43} Q ${cx-6} ${s*0.40} ${cx-3} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <path d={`M ${cx+3} ${s*0.41} Q ${cx+6} ${s*0.39} ${cx+10} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
        </>
      case 'thinking':
        return <>
          <path d={`M ${cx-10} ${s*0.43} Q ${cx-6} ${s*0.41} ${cx-3} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <path d={`M ${cx+3} ${s*0.43} Q ${cx+7} ${s*0.40} ${cx+10} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
        </>
      default:
        return <>
          <path d={`M ${cx-10} ${s*0.43} Q ${cx-6} ${s*0.41} ${cx-3} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
          <path d={`M ${cx+3} ${s*0.43} Q ${cx+7} ${s*0.41} ${cx+10} ${s*0.43}`} stroke={c.hair} strokeWidth="1.8" fill="none" strokeLinecap="round"/>
        </>
    }
  }

  return (
    <svg width={s} height={s} viewBox={`0 0 ${s} ${s}`} style={{ overflow: 'visible' }}>
      <defs>
        <radialGradient id={`glow_${mood}`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={c.glow} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={c.glow} stopOpacity="0"/>
        </radialGradient>
        <radialGradient id="skinGrad" cx="40%" cy="35%" r="60%">
          <stop offset="0%" stopColor="#FAD5A5"/>
          <stop offset="100%" stopColor={c.skin}/>
        </radialGradient>
      </defs>

      {/* Aura exterior */}
      <circle cx={cx} cy={cx} r={s*0.48}
        fill={`url(#glow_${mood})`}
        opacity={antenaPulse ? 0.8 : 0.4}
        style={{ transition: 'opacity 0.3s ease' }}
      />

      {/* Cuello */}
      <rect x={cx-5} y={s*0.78} width={10} height={s*0.12}
        rx={3} fill={c.skin} opacity="0.9"/>

      {/* Cuerpo / chaqueta futurista */}
      <path d={`M ${cx-18} ${s*0.88} Q ${cx-20} ${s*0.82} ${cx-8} ${s*0.80} L ${cx+8} ${s*0.80} Q ${cx+20} ${s*0.82} ${cx+18} ${s*0.88} Z`}
        fill="#1a1a2e" opacity="0.9"/>
      {/* Detalle chaqueta — línea luminosa */}
      <path d={`M ${cx} ${s*0.80} L ${cx} ${s*0.88}`}
        stroke={c.glow} strokeWidth="1.5" opacity="0.6"/>
      <circle cx={cx} cy={s*0.83} r="2"
        fill={c.glow} opacity={antenaPulse ? 1 : 0.6}
        style={{ transition: 'opacity 0.3s ease' }}/>

      {/* Cara base */}
      <ellipse cx={cx} cy={s*0.46} rx={s*0.28} ry={s*0.30}
        fill="url(#skinGrad)"/>

      {/* Cabello */}
      <path d={`M ${cx-s*0.25} ${s*0.38} Q ${cx-s*0.18} ${s*0.18} ${cx} ${s*0.16} Q ${cx+s*0.18} ${s*0.18} ${cx+s*0.25} ${s*0.38}`}
        fill={c.hair} opacity="0.95"/>
      {/* Mechón lateral */}
      <path d={`M ${cx-s*0.25} ${s*0.36} Q ${cx-s*0.30} ${s*0.32} ${cx-s*0.22} ${s*0.28}`}
        fill={c.hair} opacity="0.8"/>
      {/* Detalle cabello futurista — raya de color */}
      <path d={`M ${cx+s*0.06} ${s*0.17} Q ${cx+s*0.14} ${s*0.19} ${cx+s*0.18} ${s*0.25}`}
        stroke={c.glow} strokeWidth="1.5" fill="none" opacity="0.7"/>

      {/* Orejas */}
      <ellipse cx={cx-s*0.28} cy={s*0.47} rx={s*0.04} ry={s*0.06} fill={c.skin}/>
      <ellipse cx={cx+s*0.28} cy={s*0.47} rx={s*0.04} ry={s*0.06} fill={c.skin}/>
      {/* Arete futurista */}
      <circle cx={cx+s*0.30} cy={s*0.48} r="1.5" fill={c.glow} opacity="0.8"/>

      {/* Cejas */}
      {getEyebrows()}

      {/* Ojos */}
      <ellipse cx={cx-s*0.10} cy={s*0.49} rx={s*0.07} ry={blink ? s*0.005 : s*0.065}
        fill="white" style={{ transition: 'ry 0.08s ease' }}/>
      <ellipse cx={cx+s*0.10} cy={s*0.49} rx={s*0.07} ry={blink ? s*0.005 : s*0.065}
        fill="white" style={{ transition: 'ry 0.08s ease' }}/>

      {/* Iris */}
      {!blink && <>
        <circle cx={cx-s*0.10} cy={s*0.49} r={s*0.045} fill={c.eyes} opacity="0.9"/>
        <circle cx={cx+s*0.10} cy={s*0.49} r={s*0.045} fill={c.eyes} opacity="0.9"/>
        {/* Pupila */}
        <circle cx={cx-s*0.10} cy={s*0.49} r={s*0.025} fill="#0a0a1a"/>
        <circle cx={cx+s*0.10} cy={s*0.49} r={s*0.025} fill="#0a0a1a"/>
        {/* Brillo */}
        <circle cx={cx-s*0.085} cy={s*0.478} r={s*0.010} fill="white" opacity="0.9"/>
        <circle cx={cx+s*0.115} cy={s*0.478} r={s*0.010} fill="white" opacity="0.9"/>
        {/* Glow en ojos */}
        <circle cx={cx-s*0.10} cy={s*0.49} r={s*0.055}
          fill="none" stroke={c.eyes} strokeWidth="0.8" opacity="0.4"/>
        <circle cx={cx+s*0.10} cy={s*0.49} r={s*0.055}
          fill="none" stroke={c.eyes} strokeWidth="0.8" opacity="0.4"/>
      </>}

      {/* Nariz */}
      <path d={`M ${cx} ${s*0.52} Q ${cx+3} ${s*0.56} ${cx} ${s*0.58}`}
        stroke={c.skin} strokeWidth="1.2" fill="none" opacity="0.6"
        style={{ filter: 'brightness(0.85)' }}/>

      {/* Boca */}
      {getMouth()}

      {/* Mejillas — rubor sutil */}
      <ellipse cx={cx-s*0.18} cy={s*0.56} rx={s*0.07} ry={s*0.04}
        fill="#FFB3A7" opacity="0.25"/>
      <ellipse cx={cx+s*0.18} cy={s*0.56} rx={s*0.07} ry={s*0.04}
        fill="#FFB3A7" opacity="0.25"/>

      {/* Detalle futurista — líneas en sien */}
      <path d={`M ${cx-s*0.26} ${s*0.43} L ${cx-s*0.22} ${s*0.43}`}
        stroke={c.glow} strokeWidth="1" opacity="0.5"/>
      <path d={`M ${cx-s*0.26} ${s*0.46} L ${cx-s*0.23} ${s*0.46}`}
        stroke={c.glow} strokeWidth="0.8" opacity="0.3"/>

    </svg>
  )
}