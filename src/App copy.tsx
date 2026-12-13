
import { useState } from 'react'

const menu = ['Dashboard', 'Zawodnicy', 'Treningi', 'Testy sportowe', 'Siłownia', 'Analityka']

function App() {
  const [active, setActive] = useState('Dashboard')

  return (
    <div style={{ background: '#0b1120', color: '#f1f5f9', minHeight: '100vh', fontFamily: 'Arial, sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button { cursor: pointer; }
        .nav-item { display:block; width:100%; text-align:left; padding:13px 16px; margin:5px 0; border:0; border-radius:9px; background:transparent; color:#94a3b8; font-size:14px; }
        .nav-item.active { background:#172b42; color:#38bdf8; }
        .stat { background:#131e30; border:1px solid #26364c; border-radius:14px; padding:22px; }
        .muted { color:#94a3b8; }
        .action { background:#0ea5e9; color:#fff; border:0; border-radius:9px; padding:12px 17px; font-weight:bold; }
        @media(max-width:700px) {
          .layout { flex-direction:column !important; }
          .sidebar { width:100% !important; }
          .menu { display:grid; grid-template-columns:repeat(2,1fr); gap:4px; }
          .content { padding:20px !important; }
          .stats { grid-template-columns:1fr 1fr !important; }
        }
      `}</style>

      <div className="layout" style={{ display:'flex', minHeight:'100vh' }}>
        <aside className="sidebar" style={{ width:245, background:'#0f1929', padding:24, borderRight:'1px solid #26364c' }}>
          <div style={{ fontSize:21, fontWeight:800, letterSpacing:1, marginBottom:5 }}>
            ATHLETE<span style={{ color:'#38bdf8' }}> TRACKER</span>
          </div>
          <div className="muted" style={{ fontSize:11, letterSpacing:2, marginBottom:35 }}>SPORT PERFORMANCE SYSTEM</div>

          <div className="muted" style={{ fontSize:11, marginBottom:12 }}>MENU GŁÓWNE</div>
          <nav className="menu">
            {menu.map(item => (
              <button key={item} onClick={() => setActive(item)} className={`nav-item ${active === item ? 'active' : ''}`}>
                {item}
              </button>
            ))}
          </nav>

          <div style={{ marginTop:45, padding:15, background:'#172b42', borderRadius:12 }}>
            <div style={{ color:'#38bdf8', fontSize:12, fontWeight:700 }}>ATHLETE TRACKER</div>
            <div className="muted" style={{ fontSize:12, marginTop:7 }}>Twój rozwój. Twoje wyniki. Twoja przewaga.</div>
          </div>
        </aside>

        <main className="content" style={{ flex:1, padding:38, maxWidth:1400 }}>
          <header style={{ display:'flex', justifyContent:'space-between', alignItems:'center', gap:15, flexWrap:'wrap', marginBottom:35 }}>
            <div>
              <div className="muted" style={{ fontSize:13 }}>CENTRUM ZARZĄDZANIA</div>
              <h1 style={{ fontSize:29, margin:'9px 0' }}>{active}</h1>
              <div className="muted" style={{ fontSize:13 }}>Monitoruj rozwój i osiągaj kolejne cele.</div>
            </div>
            <div style={{ background:'#172b42', padding:'11px 16px', borderRadius:10, fontSize:13 }}>⚽ Panel trenera</div>
          </header>

          <section className="stats" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:25 }}>
            {[
              ['ZAWODNICY','0','Zarejestrowanych'],
              ['TRENINGI','0','Zapisanych sesji'],
              ['TESTY','0','Wyników testowych'],
              ['REKORDY','0','Nowych rekordów']
            ].map(([name,value,description]) => (
              <div className="stat" key={name}>
                <div className="muted" style={{ fontSize:11, letterSpacing:1 }}>{name}</div>
                <div style={{ fontSize:34, fontWeight:800, margin:'14px 0 7px' }}>{value}</div>
                <div className="muted" style={{ fontSize:12 }}>{description}</div>
              </div>
            ))}
          </section>

          <section className="stat" style={{ marginBottom:20 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', flexWrap:'wrap', gap:15 }}>
              <div>
                <h2 style={{ fontSize:19, margin:'0 0 8px' }}>Witaj w ATHLETE TRACKER</h2>
                <div className="muted" style={{ fontSize:13 }}>Twoje centrum monitorowania formy sportowej.</div>
              </div>
              <button className="action" onClick={() => setActive('Zawodnicy')}>Przejdź do zawodników →</button>
            </div>
          </section>

          <section style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(230px,1fr))', gap:16 }}>
            {[
              ['👥','Zarządzanie zawodnikami','Profile, grupy i historia rozwoju.'],
              ['🏋️','Trening siłowy','Ćwiczenia, ciężary, serie i rekordy.'],
              ['⚽','Trening piłkarski','Planowanie i rejestrowanie sesji.'],
              ['📊','Testy i analityka','Wyniki, progres i asymetria siły.']
            ].map(([icon,title,description]) => (
              <div className="stat" key={title}>
                <div style={{ fontSize:27 }}>{icon}</div>
                <h3 style={{ fontSize:16 }}>{title}</h3>
                <div className="muted" style={{ fontSize:13, lineHeight:1.6 }}>{description}</div>
              </div>
            ))}
          </section>

          <footer className="muted" style={{ fontSize:11, marginTop:35 }}>
            ATHLETE TRACKER · YOUR PERFORMANCE JOURNEY
          </footer>
        </main>
      </div>
    </div>
  )
}

export default App