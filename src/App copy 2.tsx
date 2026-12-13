import { useEffect, useState } from 'react'

type Athlete = {
  id: number
  name: string
  position: string
}

const positions = ['Bramkarz', 'Obrońca', 'Pomocnik', 'Napastnik']

const menu = ['Dashboard', 'Zawodnicy', 'Analityka', 'Treningi', 'Testy sportowe', 'Siłownia']

function App() {
  const [active, setActive] = useState('Dashboard')
  const [athletes, setAthletes] = useState<Athlete[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('athlete-tracker-athletes') || '[]')
    } catch {
      return []
    }
  })

  const [name, setName] = useState('')
  const [position, setPosition] = useState('Napastnik')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)

  useEffect(() => {
    localStorage.setItem('athlete-tracker-athletes', JSON.stringify(athletes))
  }, [athletes])

  function saveAthlete() {
    if (!name.trim()) {
      alert('Wpisz imię zawodnika.')
      return
    }

    if (editingId !== null) {
      setAthletes(current =>
        current.map(a =>
          a.id === editingId ? { ...a, name: name.trim(), position } : a
        )
      )
    } else {
      setAthletes(current => [
        ...current,
        { id: Date.now(), name: name.trim(), position }
      ])
    }

    setName('')
    setPosition('Napastnik')
    setEditingId(null)
  }

  function editAthlete(athlete: Athlete) {
    setName(athlete.name)
    setPosition(athlete.position)
    setEditingId(athlete.id)
    setSelectedAthlete(null)
  }

  function deleteAthlete(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć tego zawodnika?')) {
      setAthletes(current => current.filter(a => a.id !== id))
      setSelectedAthlete(null)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: '#0b1120', color: '#f1f5f9', fontFamily: 'Arial, sans-serif' }}>
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; }
        button, input, select { font: inherit; }
        button { cursor: pointer; }
        .layout { display:flex; min-height:100vh; }
        .sidebar { width:245px; padding:24px; background:#0f1929; border-right:1px solid #26364c; flex-shrink:0; }
        .content { flex:1; padding:38px; max-width:1400px; }
        .muted { color:#94a3b8; }
        .nav-item { display:block; width:100%; text-align:left; padding:13px 16px; margin:5px 0; border:0; border-radius:9px; background:transparent; color:#94a3b8; }
        .nav-item.active { background:#172b42; color:#38bdf8; }
        .panel { background:#131e30; border:1px solid #26364c; border-radius:14px; padding:22px; margin-bottom:18px; }
        .field { width:100%; padding:12px; border-radius:8px; background:#0b1120; border:1px solid #34445c; color:white; margin-top:8px; }
        .primary { background:#0ea5e9; color:white; border:0; border-radius:8px; padding:12px 18px; font-weight:bold; }
        .secondary { background:#24364e; color:white; border:0; border-radius:8px; padding:10px 14px; }
        .danger { background:#54232d; color:#fecaca; border:0; border-radius:8px; padding:10px 14px; }
        .athlete-row { display:flex; justify-content:space-between; align-items:center; gap:12px; flex-wrap:wrap; padding:17px 0; border-bottom:1px solid #26364c; }
        @media(max-width:700px) {
          .layout { flex-direction:column; }
          .sidebar { width:100%; }
          .content { padding:20px; }
          .menu { display:grid; grid-template-columns:repeat(2,1fr); }
        }
      `}</style>

      <div className="layout">
        <aside className="sidebar">
          <div style={{ fontSize:21, fontWeight:800 }}>
            ATHLETE<span style={{ color:'#38bdf8' }}> TRACKER</span>
          </div>
          <div className="muted" style={{ fontSize:11, marginTop:6, marginBottom:30 }}>
            SPORT PERFORMANCE SYSTEM
          </div>

          <div className="muted" style={{ fontSize:11, marginBottom:10 }}>MENU GŁÓWNE</div>
          <nav className="menu">
            {menu.map(item => (
              <button key={item} className={`nav-item ${active === item ? 'active' : ''}`}
                onClick={() => { setActive(item); setSelectedAthlete(null) }}>
                {item}
              </button>
            ))}
          </nav>
        </aside>

        <main className="content">
          <header style={{ marginBottom:30 }}>
            <div className="muted" style={{ fontSize:12 }}>CENTRUM ZARZĄDZANIA</div>
            <h1 style={{ margin:'10px 0' }}>
              {selectedAthlete ? `Profil: ${selectedAthlete.name}` : active}
            </h1>
            <div className="muted" style={{ fontSize:13 }}>
              Monitoruj rozwój i osiągaj kolejne cele.
            </div>
          </header>

          {active === 'Zawodnicy' && !selectedAthlete && (
            <>
              <section className="panel">
                <h2 style={{ marginTop:0 }}>Dodaj zawodnika</h2>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(200px,1fr))', gap:16 }}>
                  <label>
                    <span className="muted">Imię zawodnika</span>
                    <input className="field" value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="Wpisz imię" />
                  </label>
                  <label>
                    <span className="muted">Pozycja na boisku</span>
                    <select className="field" value={position}
                      onChange={e => setPosition(e.target.value)}>
                      {positions.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                </div>
                <div style={{ marginTop:18 }}>
                  <button className="primary" onClick={saveAthlete}>
                    {editingId !== null ? 'Zapisz zmiany' : '+ Dodaj zawodnika'}
                  </button>
                  {editingId !== null && (
                    <button className="secondary" style={{ marginLeft:10 }}
                      onClick={() => { setEditingId(null); setName('') }}>
                      Anuluj
                    </button>
                  )}
                </div>
              </section>

              <section className="panel">
                <div style={{ display:'flex', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
                  <h2 style={{ marginTop:0 }}>Lista zawodników</h2>
                  <span className="muted">{athletes.length} zawodników</span>
                </div>

                {athletes.length === 0 ? (
                  <div className="muted" style={{ padding:'25px 0', textAlign:'center' }}>
                    Nie dodano jeszcze żadnego zawodnika.
                  </div>
                ) : athletes.map(athlete => (
                  <div className="athlete-row" key={athlete.id}>
                    <div>
                      <div style={{ fontWeight:700 }}>{athlete.name}</div>
                      <div className="muted" style={{ fontSize:13, marginTop:5 }}>{athlete.position}</div>
                    </div>
                    <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                      <button className="primary" onClick={() => setSelectedAthlete(athlete)}>Profil</button>
                      <button className="secondary" onClick={() => editAthlete(athlete)}>Edytuj</button>
                      <button className="danger" onClick={() => deleteAthlete(athlete.id)}>Usuń</button>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {selectedAthlete && (
            <>
              <section className="panel">
                <h2>Informacje o zawodniku</h2>
                <p><span className="muted">Imię:</span> {selectedAthlete.name}</p>
                <p><span className="muted">Pozycja:</span> {selectedAthlete.position}</p>
                <button className="secondary" onClick={() => editAthlete(selectedAthlete)}>Edytuj profil</button>
                <button className="secondary" style={{ marginLeft:10 }}
                  onClick={() => setSelectedAthlete(null)}>Wróć do listy</button>
              </section>
              <section className="panel">
                <h2>Historia testów sportowych</h2>
                <p className="muted">Tutaj pojawią się wyniki testów i historia progresu zawodnika.</p>
                <p className="muted" style={{ fontSize:12 }}>Moduł testów dodamy w kolejnym etapie.</p>
              </section>
            </>
          )}

          {active === 'Dashboard' && (
            <section className="panel">
              <h2>Witaj w ATHLETE TRACKER!</h2>
              <p className="muted">Twoje centrum monitorowania formy sportowej.</p>
              <h3>Liczba zawodników: {athletes.length}</h3>
              <button className="primary" onClick={() => setActive('Zawodnicy')}>Przejdź do zawodników</button>
            </section>
          )}

          {active !== 'Zawodnicy' && active !== 'Dashboard' && (
            <section className="panel">
              <h2>{active}</h2>
              <p className="muted">Ten moduł przygotujemy w kolejnych etapach projektu.</p>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default App