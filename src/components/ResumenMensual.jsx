import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

export default function ResumenMensual({ onClose }) {
    const { transactions, categories, metas, formatMonto } = useApp()
    const [step, setStep] = useState(0)
    const [show, setShow] = useState(false)

    const month = new Date().toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })

    const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
    const totalSpent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
    const balance = totalIncome - totalSpent
    const saved = transactions.filter(t => t.cat === 'Ahorros' && t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)

    const catMayorGasto = categories.filter(c => c.spent > 0 && c.name !== 'Ahorros').sort((a, b) => b.spent - a.spent)[0]

    const pasos = [
        {
            title: "Tu mes en resumen...",
            subtitle: `Así sobreviviste en ${month}`,
            content: (
                <div style={{ textAlign: 'center', animation: 'scaleUp 0.6s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards' }}>
                    <p style={{ fontSize: 64, margin: '20px 0' }}>{balance >= 0 ? '🚀' : '💥'}</p>
                    <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.7)' }}>Terminaste con</p>
                    <h2 style={{ fontSize: 42, margin: '10px 0', color: balance >= 0 ? '#4ECDC4' : '#FF6B6B' }}>
                        {formatMonto(balance)}
                    </h2>
                </div>
            )
        },
        {
            title: "El Agujero Negro",
            subtitle: "Donde desapareció tu dinero",
            content: catMayorGasto ? (
                <div style={{ textAlign: 'center', animation: 'slideUp 0.6s ease forwards' }}>
                    <div style={{
                        width: 100, height: 100, borderRadius: '50%', background: 'rgba(255,107,107,0.1)',
                        border: '2px solid rgba(255,107,107,0.4)', display: 'flex', alignItems: 'center',
                        justifyContent: 'center', fontSize: 48, margin: '0 auto 20px'
                    }}>
                        {catMayorGasto.icon}
                    </div>
                    <h3 style={{ fontSize: 28, margin: '0 0 10px' }}>{catMayorGasto.name}</h3>
                    <p style={{ fontSize: 24, color: '#FF6B6B', fontWeight: 'bold' }}>
                        {formatMonto(catMayorGasto.spent)}
                    </p>
                    <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.5)', marginTop: 10 }}>
                        ({Math.round((catMayorGasto.spent / (totalSpent || 1)) * 100)}% de tus gastos)
                    </p>
                </div>
            ) : (
                <p style={{ textAlign: 'center', fontSize: 20 }}>No hay gastos registrados. ¡Milagro!</p>
            )
        },
        {
            title: "Las Buenas Noticias",
            subtitle: "Lo que lograste rescatar",
            content: (
                <div style={{ textAlign: 'center', animation: 'floatAnim 3s ease-in-out infinite' }}>
                    <p style={{ fontSize: 64, margin: '20px 0' }}>⭐</p>
                    <h3 style={{ fontSize: 24, margin: '0 0 10px' }}>Ahorraste</h3>
                    <h2 style={{ fontSize: 42, color: '#FFD93D', margin: 0 }}>
                        {formatMonto(saved)}
                    </h2>
                    <p style={{ fontSize: 16, color: 'rgba(255,255,255,0.6)', marginTop: 20 }}>
                        {saved > 0 ? 'Nada mal para un humano.' : 'Absolutamente nada. Decepción.'}
                    </p>
                </div>
            )
        }
    ]

    useEffect(() => {
        setShow(true)
    }, [])

    const nextStep = () => {
        if (step < pasos.length - 1) {
            setStep(s => s + 1)
        } else {
            setShow(false)
            setTimeout(onClose, 400) // Esperar animación de salida
        }
    }

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            background: 'rgba(10,10,30,0.95)', backdropFilter: 'blur(30px)',
            zIndex: 1000, display: 'flex', flexDirection: 'column',
            opacity: show ? 1 : 0, transition: 'opacity 0.4s ease',
            padding: '40px 20px', paddingBottom: 'calc(40px + env(safe-area-inset-bottom))'
        }}>
            <style>{`
        @keyframes scaleUp {
          from { transform: scale(0.8); opacity: 0; }
          to { transform: scale(1); opacity: 1; }
        }
        @keyframes slideUp {
          from { transform: translateY(40px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @keyframes floatAnim {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        .progress-bar {
          height: 4px; background: rgba(255,255,255,0.2); border-radius: 4px; flex: 1; overflow: hidden;
        }
        .progress-fill {
          height: 100%; background: #fff; transition: width 0.3s ease;
        }
      `}</style>

            {/* Indicadores de progreso */}
            <div style={{ display: 'flex', gap: 6, marginBottom: 40, marginTop: 'env(safe-area-inset-top)' }}>
                {pasos.map((_, i) => (
                    <div key={i} className="progress-bar">
                        <div className="progress-fill" style={{ width: i <= step ? '100%' : '0%' }} />
                    </div>
                ))}
            </div>

            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <p style={{
                    color: '#4ECDC4', fontSize: 14, textTransform: 'uppercase',
                    letterSpacing: 2, textAlign: 'center', margin: '0 0 10px'
                }}>
                    {pasos[step].subtitle}
                </p>
                <h1 style={{
                    fontSize: 32, fontWeight: 800, textAlign: 'center',
                    margin: '0 0 40px', color: '#fff'
                }}>
                    {pasos[step].title}
                </h1>

                <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {pasos[step].content}
                </div>
            </div>

            <button
                onClick={nextStep}
                style={{
                    background: '#fff', color: '#000', border: 'none', borderRadius: 24,
                    padding: '18px', fontSize: 18, fontWeight: 700, marginTop: 20, cursor: 'pointer',
                    boxShadow: '0 8px 24px rgba(255,255,255,0.2)'
                }}
            >
                {step < pasos.length - 1 ? 'Continuar' : 'Cerrar Resumen'}
            </button>
        </div>
    )
}
