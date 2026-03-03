export default function Breadcrumbs({ current, onNavigate }) {
  const breadcrumbs = [
    { label: 'Inicio', screen: 'Dashboard' },
  ]

  if (current !== 'Dashboard') {
    breadcrumbs.push({ label: current, screen: current })
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, paddingTop: 8 }}>
      {breadcrumbs.map((breadcrumb, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button 
            onClick={() => onNavigate && onNavigate(breadcrumb.screen)}
            style={{
              background: 'none', border: 'none',
              cursor: breadcrumb.screen === current ? 'default' : 'pointer',
              fontSize: 12, fontWeight: 600,
              color: breadcrumb.screen === current ? 'rgba(78,205,196,0.8)' : 'rgba(255,255,255,0.4)',
              textDecoration: breadcrumb.screen === current ? 'none' : 'none',
              transition: 'color 0.2s ease',
              padding: 0,
            }}
          >
            {breadcrumb.label}
          </button>
          {i < breadcrumbs.length - 1 && (
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 10 }}>›</span>
          )}
        </div>
      ))}
    </div>
  )
}
