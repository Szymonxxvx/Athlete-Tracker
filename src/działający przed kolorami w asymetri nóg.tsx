import { useEffect, useState } from 'react'

type Athlete = {
  id: number
  name: string
  position: string
}

type SportTest = {
  id: number
  name: string
  unit: string
  direction: 'higher' | 'lower'
  type: 'single' | 'bilateral'
  teamNorm?: number
}

type Measurement = {
  id: number
  athleteId: number
  testId: number
  date: string
  attempts: number[]
  leftAttempts: number[]
  rightAttempts: number[]
}

type IndividualNorms = Record<string, number>

const positions = ['Bramkarz', 'Obrońca', 'Pomocnik', 'Napastnik']

const menu = [
  'Dashboard',
  'Zawodnicy',
  'Analityka',
  'Treningi',
  'Testy sportowe',
  'Siłownia'
]

const menuIcons: Record<string, string> = {
  Dashboard: '◈',
  Zawodnicy: '♙',
  Analityka: '▥',
  Treningi: '⚽',
  'Testy sportowe': '◉',
  Siłownia: '✚'
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) as T : fallback
  } catch {
    return fallback
  }
}

function parseAttempts(value: string): number[] {
  return value
    .split(/[;,\s]+/)
    .map(item => Number(item.replace(',', '.')))
    .filter(value => Number.isFinite(value) && value > 0)
}

function bestAttempt(values: number[], direction: 'higher' | 'lower') {
  if (!values.length) return null
  return direction === 'higher'
    ? Math.max(...values)
    : Math.min(...values)
}

function formatNumber(value: number) {
  return Number(value.toFixed(3)).toString()
}

function getDifference(value: number, norm: number, direction: 'higher' | 'lower') {
  return direction === 'higher' ? norm - value : value - norm
}

function App() {
  const [active, setActive] = useState('Dashboard')

  const [athletes, setAthletes] = useState<Athlete[]>(() =>
    readStorage('athlete-tracker-athletes', [])
  )

  const [tests, setTests] = useState<SportTest[]>(() =>
    readStorage('athlete-tracker-tests', [])
  )

  const [measurements, setMeasurements] = useState<Measurement[]>(() =>
    readStorage('athlete-tracker-measurements', [])
  )

  const [individualNorms, setIndividualNorms] = useState<IndividualNorms>(() =>
    readStorage('athlete-tracker-individual-norms', {})
  )

  const [name, setName] = useState('')
  const [position, setPosition] = useState('Napastnik')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)

  const [testName, setTestName] = useState('')
  const [testUnit, setTestUnit] = useState('')
  const [testDirection, setTestDirection] = useState<'higher' | 'lower'>('higher')
  const [testType, setTestType] = useState<'single' | 'bilateral'>('single')
  const [testTeamNorm, setTestTeamNorm] = useState('')
  const [editingTestId, setEditingTestId] = useState<number | null>(null)

  const [measurementTestId, setMeasurementTestId] = useState('')
  const [measurementDate, setMeasurementDate] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [attemptsInput, setAttemptsInput] = useState('')
  const [leftAttemptsInput, setLeftAttemptsInput] = useState('')
  const [rightAttemptsInput, setRightAttemptsInput] = useState('')

  useEffect(() => {
    localStorage.setItem('athlete-tracker-athletes', JSON.stringify(athletes))
  }, [athletes])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-tests', JSON.stringify(tests))
  }, [tests])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-measurements', JSON.stringify(measurements))
  }, [measurements])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-individual-norms', JSON.stringify(individualNorms))
  }, [individualNorms])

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
      if (selectedAthlete?.id === editingId) {
        setSelectedAthlete({ ...selectedAthlete, name: name.trim(), position })
      }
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
    if (window.confirm('Czy na pewno chcesz usunąć tego zawodnika? Jego wyniki testów również zostaną usunięte.')) {
      setAthletes(current => current.filter(a => a.id !== id))
      setMeasurements(current => current.filter(m => m.athleteId !== id))
      setIndividualNorms(current => {
        const next = { ...current }
        Object.keys(next).forEach(key => {
          if (key.startsWith(`${id}-`)) delete next[key]
        })
        return next
      })
      setSelectedAthlete(null)
    }
  }

  function resetTestForm() {
    setTestName('')
    setTestUnit('')
    setTestDirection('higher')
    setTestType('single')
    setTestTeamNorm('')
    setEditingTestId(null)
  }

  function saveTest() {
    if (!testName.trim() || !testUnit.trim()) {
      alert('Wpisz nazwę testu i jednostkę pomiaru.')
      return
    }

    const norm = testTeamNorm.trim() === '' ? undefined : Number(testTeamNorm)

    if (norm !== undefined && (!Number.isFinite(norm) || norm <= 0)) {
      alert('Norma musi być liczbą większą od zera.')
      return
    }

    if (editingTestId !== null) {
      setTests(current =>
        current.map(test =>
          test.id === editingTestId
            ? {
                ...test,
                name: testName.trim(),
                unit: testUnit.trim(),
                direction: testDirection,
                type: testType,
                teamNorm: norm
              }
            : test
        )
      )
    } else {
      setTests(current => [
        ...current,
        {
          id: Date.now(),
          name: testName.trim(),
          unit: testUnit.trim(),
          direction: testDirection,
          type: testType,
          teamNorm: norm
        }
      ])
    }

    resetTestForm()
  }

  function editTest(test: SportTest) {
    setTestName(test.name)
    setTestUnit(test.unit)
    setTestDirection(test.direction)
    setTestType(test.type)
    setTestTeamNorm(test.teamNorm === undefined ? '' : String(test.teamNorm))
    setEditingTestId(test.id)
  }

  function deleteTest(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć ten test i wszystkie zapisane dla niego wyniki?')) {
      setTests(current => current.filter(test => test.id !== id))
      setMeasurements(current => current.filter(m => m.testId !== id))
      setIndividualNorms(current => {
        const next = { ...current }
        Object.keys(next).forEach(key => {
          if (key.endsWith(`-${id}`)) delete next[key]
        })
        return next
      })

      if (editingTestId === id) resetTestForm()
    }
  }

  function saveMeasurement() {
    if (!selectedAthlete) return

    const test = tests.find(t => t.id === Number(measurementTestId))
    if (!test) {
      alert('Wybierz test.')
      return
    }

    if (!measurementDate) {
      alert('Wybierz datę pomiaru.')
      return
    }

    const attempts = test.type === 'single' ? parseAttempts(attemptsInput) : []
    const leftAttempts = test.type === 'bilateral' ? parseAttempts(leftAttemptsInput) : []
    const rightAttempts = test.type === 'bilateral' ? parseAttempts(rightAttemptsInput) : []

    if (
      (test.type === 'single' && attempts.length === 0) ||
      (test.type === 'bilateral' && (!leftAttempts.length || !rightAttempts.length))
    ) {
      alert('Wpisz przynajmniej jedną prawidłową próbę. Oddzielaj próby przecinkami.')
      return
    }

    setMeasurements(current => [
      ...current,
      {
        id: Date.now(),
        athleteId: selectedAthlete.id,
        testId: test.id,
        date: measurementDate,
        attempts,
        leftAttempts,
        rightAttempts
      }
    ])

    setAttemptsInput('')
    setLeftAttemptsInput('')
    setRightAttemptsInput('')
    alert('Wynik testu został zapisany.')
  }

  function setIndividualNorm(athleteId: number, testId: number, value: string) {
    const key = `${athleteId}-${testId}`

    setIndividualNorms(current => {
      const next = { ...current }
      if (value.trim() === '') {
        delete next[key]
      } else {
        const number = Number(value)
        if (Number.isFinite(number) && number > 0) next[key] = number
      }
      return next
    })
  }

  function deleteMeasurement(id: number) {
    if (window.confirm('Usunąć ten pomiar z historii?')) {
      setMeasurements(current => current.filter(m => m.id !== id))
    }
  }

  function getMeasurementAnalysis(measurement: Measurement, test: SportTest) {
    const left = bestAttempt(measurement.leftAttempts, test.direction)
    const right = bestAttempt(measurement.rightAttempts, test.direction)
    const best = bestAttempt(measurement.attempts, test.direction)

    let asymmetry: number | null = null
    let difference: number | null = null

    if (left !== null && right !== null) {
      difference = Math.abs(left - right)
      const largest = Math.max(Math.abs(left), Math.abs(right))
      asymmetry = largest === 0 ? 0 : difference / largest * 100
    }

    return { left, right, best, asymmetry, difference }
  }

  function renderNormStatus(value: number, norm: number, test: SportTest) {
    const difference = getDifference(value, norm, test.direction)
    const passed = difference <= 0

    return (
      <div style={{
        marginTop: 10,
        padding: 12,
        borderRadius: 9,
        background: passed ? '#12372d' : '#48232c',
        border: `1px solid ${passed ? '#21634b' : '#783743'}`,
        color: passed ? '#86efac' : '#fecaca',
        fontSize: 13
      }}>
        <strong>{passed ? '✓ Norma spełniona' : '✕ Norma niespełniona'}</strong>
        <div style={{ marginTop: 5 }}>
          {passed
            ? `Wynik lepszy od normy o ${formatNumber(Math.abs(difference))} ${test.unit}.`
            : `Brakuje ${formatNumber(difference)} ${test.unit} do wymaganej normy.`}
        </div>
      </div>
    )
  }

  const pageTitle = selectedAthlete
    ? `Profil: ${selectedAthlete.name}`
    : active

  return (
    <div className="app-shell">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #080f1c; }
        button, input, select { font: inherit; }
        button { cursor: pointer; }
        .app-shell {
          min-height: 100vh; background: #080f1c; color: #f1f5f9;
          font-family: Arial, sans-serif;
        }
        .layout { display: flex; min-height: 100vh; }
        .sidebar {
          width: 255px; min-height: 100vh; padding: 28px 20px;
          background: #0c1728; border-right: 1px solid #1e3048; flex-shrink: 0;
        }
        .brand { font-size: 21px; font-weight: 900; letter-spacing: 1px; padding: 0 10px; }
        .brand-accent { color: #38bdf8; }
        .brand-subtitle {
          color: #64748b; font-size: 10px; letter-spacing: 2px;
          margin: 8px 10px 42px;
        }
        .menu-label { color: #64748b; font-size: 10px; letter-spacing: 1.5px; margin: 0 10px 13px; }
        .nav-item {
          display: flex; align-items: center; gap: 13px; width: 100%;
          text-align: left; padding: 14px 15px; margin: 5px 0;
          border: 1px solid transparent; border-radius: 10px;
          background: transparent; color: #94a3b8; font-size: 13px; transition: .2s;
        }
        .nav-item:hover { background: #14243a; color: #e2e8f0; }
        .nav-item.active {
          background: linear-gradient(100deg, #12324d, #142a42);
          border-color: #245174; color: #38bdf8;
        }
        .nav-icon { width: 20px; text-align: center; font-size: 18px; }
        .sidebar-footer {
          margin: 45px 10px 0; padding-top: 20px;
          border-top: 1px solid #1e3048; color: #64748b;
          font-size: 11px; line-height: 1.7;
        }
        .content { flex: 1; width: 0; max-width: 1500px; padding: 38px 42px; }
        .topbar {
          display: flex; justify-content: space-between; align-items: center;
          gap: 15px; margin-bottom: 32px;
        }
        .eyebrow { color: #38bdf8; font-size: 10px; font-weight: bold; letter-spacing: 2px; }
        .page-title { font-size: 27px; margin: 9px 0 7px; font-weight: 800; }
        .muted { color: #94a3b8; }
        .panel {
          background: #111e30; border: 1px solid #223650;
          border-radius: 16px; padding: 25px; margin-bottom: 20px;
        }
        .panel h2 { margin-top: 0; font-size: 19px; }
        .field {
          display: block; width: 100%; padding: 13px 14px;
          border-radius: 9px; background: #091321;
          border: 1px solid #2b405b; color: white; margin-top: 9px; outline: none;
        }
        .field:focus { border-color: #38bdf8; box-shadow: 0 0 0 2px #38bdf822; }
        .primary {
          background: linear-gradient(110deg, #0284c7, #0ea5e9);
          color: white; border: 0; border-radius: 9px;
          padding: 12px 18px; font-weight: bold; transition: .2s;
        }
        .primary:hover { filter: brightness(1.15); transform: translateY(-1px); }
        .secondary {
          background: #24364e; color: #e2e8f0;
          border: 1px solid #344b68; border-radius: 9px; padding: 11px 15px;
        }
        .secondary:hover { background: #304965; }
        .danger {
          background: #54232d; color: #fecaca;
          border: 1px solid #783743; border-radius: 9px; padding: 11px 15px;
        }
        .danger:hover { background: #71303d; }
        .test-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 17px;
        }
        .athlete-row {
          display: flex; justify-content: space-between; align-items: center;
          gap: 12px; flex-wrap: wrap; padding: 18px 0; border-bottom: 1px solid #223650;
        }
        .athlete-row:last-child { border-bottom: 0; }
        .test-card {
          background: #0b1727; border: 1px solid #2a405b;
          border-radius: 12px; padding: 19px; margin-top: 13px;
        }
        .dashboard-welcome {
          position: relative; overflow: hidden;
          background: linear-gradient(115deg, #15334e, #10243b 65%, #102c43);
          border: 1px solid #285071; border-radius: 19px;
          padding: 35px; margin-bottom: 23px;
        }
        .dashboard-welcome:after {
          content: ''; position: absolute; width: 220px; height: 220px;
          border-radius: 50%; right: -65px; top: -95px;
          background: #38bdf8; opacity: .07;
        }
        .dashboard-welcome h2 { font-size: 28px; line-height: 1.3; margin: 13px 0 10px; max-width: 600px; }
        .dashboard-welcome p { font-size: 14px; line-height: 1.7; max-width: 600px; }
        .dashboard-grid {
          display: grid; grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px; margin-bottom: 31px;
        }
        .stat-card {
          background: #111e30; border: 1px solid #223650;
          border-radius: 15px; padding: 22px; min-width: 0; transition: .2s;
        }
        .stat-card:hover { transform: translateY(-3px); border-color: #38bdf8; }
        .stat-icon { font-size: 24px; margin-bottom: 19px; }
        .stat-label { color: #94a3b8; font-size: 12px; }
        .stat-number { font-size: 30px; font-weight: 800; margin-top: 9px; color: #38bdf8; }
        .section-title { font-size: 17px; letter-spacing: .5px; margin: 30px 0 16px; }
        .quick-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 15px;
        }
        .quick-card {
          text-align: left; min-height: 155px; background: #111e30;
          border: 1px solid #223650; border-radius: 15px;
          padding: 21px; color: #f1f5f9; transition: .2s;
        }
        .quick-card:hover { transform: translateY(-3px); border-color: #38bdf8; background: #162a40; }
        .quick-icon { font-size: 25px; margin-bottom: 14px; }
        .quick-title { font-size: 15px; font-weight: bold; margin-bottom: 8px; }
        .quick-description { color: #94a3b8; font-size: 12px; line-height: 1.6; }
        .empty-state { color: #94a3b8; text-align: center; padding: 30px 10px; line-height: 1.7; }
        .profile-heading { display: flex; align-items: center; gap: 17px; margin-bottom: 20px; }
        .profile-avatar {
          width: 58px; height: 58px; border-radius: 16px;
          display: flex; align-items: center; justify-content: center;
          background: #173b57; color: #7dd3fc; font-size: 25px; font-weight: bold;
        }
        .result-value { font-size: 23px; font-weight: 800; color: #7dd3fc; margin-top: 5px; }
        .result-box {
          background: #101f32; border: 1px solid #29425e;
          border-radius: 10px; padding: 13px; margin-top: 10px;
        }
        .small-label { color: #94a3b8; font-size: 12px; }
        .help-text { color: #94a3b8; font-size: 12px; line-height: 1.6; margin-top: 7px; }
        @media(max-width: 1100px) {
          .content { padding: 30px 25px; }
          .dashboard-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
        }
        @media(max-width: 700px) {
          .layout { flex-direction: column; }
          .sidebar {
            width: 100%; min-height: auto; padding: 20px 16px;
            border-right: 0; border-bottom: 1px solid #1e3048;
          }
          .brand-subtitle { margin-bottom: 20px; }
          .menu-label { margin-bottom: 8px; }
          .menu { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 5px; }
          .nav-item { margin: 0; padding: 11px 9px; font-size: 12px; }
          .sidebar-footer { display: none; }
          .content { width: 100%; padding: 23px 16px; }
          .topbar { margin-bottom: 23px; }
          .page-title { font-size: 23px; }
          .dashboard-welcome { padding: 25px 21px; }
          .dashboard-welcome h2 { font-size: 23px; }
          .panel { padding: 19px; }
        }
        @media(max-width: 450px) {
          .dashboard-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .stat-card { padding: 16px; }
          .stat-number { font-size: 25px; }
          .quick-grid, .test-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      <div className="layout">
        <aside className="sidebar">
          <div className="brand">
            ATHLETE<span className="brand-accent"> TRACKER</span>
          </div>
          <div className="brand-subtitle">SPORT PERFORMANCE SYSTEM</div>
          <div className="menu-label">MENU GŁÓWNE</div>

          <nav className="menu">
            {menu.map(item => (
              <button
                key={item}
                className={`nav-item ${active === item ? 'active' : ''}`}
                onClick={() => {
                  setActive(item)
                  setSelectedAthlete(null)
                }}
              >
                <span className="nav-icon">{menuIcons[item]}</span>
                {item}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            ATHLETE TRACKER<br />
            <span style={{ color: '#38bdf8' }}>Personal Performance Platform</span><br />
            Wersja rozwojowa
          </div>
        </aside>

        <main className="content">
          <header className="topbar">
            <div>
              <div className="eyebrow">CENTRUM ZARZĄDZANIA</div>
              <h1 className="page-title">{pageTitle}</h1>
              <div className="muted" style={{ fontSize: 13 }}>
                Monitoruj rozwój i osiągaj kolejne cele.
              </div>
            </div>
          </header>

          {active === 'Dashboard' && (
            <>
              <section className="dashboard-welcome">
                <div className="eyebrow">WITAJ W ATHLETE TRACKER</div>
                <h2>Rozwijaj potencjał swojej drużyny.</h2>
                <p className="muted" style={{ margin: 0 }}>
                  Monitoruj wyniki, analizuj postępy i buduj sportową formę.
                  Wszystkie najważniejsze informacje w jednym miejscu.
                </p>
              </section>

              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-label">Zawodnicy</div>
                  <div className="stat-number">{athletes.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📋</div>
                  <div className="stat-label">Utworzone testy</div>
                  <div className="stat-number">{tests.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📊</div>
                  <div className="stat-label">Zapisane pomiary</div>
                  <div className="stat-number">{measurements.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">📈</div>
                  <div className="stat-label">Status projektu</div>
                  <div className="stat-number" style={{ fontSize: 20 }}>W rozwoju</div>
                </div>
              </div>

              <h2 className="section-title">SZYBKI DOSTĘP</h2>
              <div className="quick-grid">
                <button className="quick-card" onClick={() => setActive('Zawodnicy')}>
                  <div className="quick-icon">👥</div>
                  <div className="quick-title">Zawodnicy</div>
                  <div className="quick-description">Zarządzaj zawodnikami i przeglądaj ich profile.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Testy sportowe')}>
                  <div className="quick-icon">📋</div>
                  <div className="quick-title">Testy sportowe</div>
                  <div className="quick-description">Twórz testy, zapisuj wyniki i ustalaj normy.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Treningi')}>
                  <div className="quick-icon">⚽</div>
                  <div className="quick-title">Treningi</div>
                  <div className="quick-description">W przyszłości planuj i zapisuj treningi piłkarskie.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Analityka')}>
                  <div className="quick-icon">📊</div>
                  <div className="quick-title">Analityka</div>
                  <div className="quick-description">W przyszłości analizuj postępy i wyniki drużyny.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Siłownia')}>
                  <div className="quick-icon">🏋️</div>
                  <div className="quick-title">Siłownia</div>
                  <div className="quick-description">W przyszłości monitoruj trening siłowy i rekordy.</div>
                </button>
              </div>
            </>
          )}

          {active === 'Zawodnicy' && !selectedAthlete && (
            <>
              <section className="panel">
                <h2>{editingId !== null ? 'Edytuj zawodnika' : 'Dodaj zawodnika'}</h2>
                <div className="test-grid">
                  <label>
                    <span className="muted">Imię zawodnika</span>
                    <input className="field" value={name} onChange={e => setName(e.target.value)} placeholder="Wpisz imię" />
                  </label>
                  <label>
                    <span className="muted">Pozycja na boisku</span>
                    <select className="field" value={position} onChange={e => setPosition(e.target.value)}>
                      {positions.map(p => <option key={p}>{p}</option>)}
                    </select>
                  </label>
                </div>
                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={saveAthlete}>
                    {editingId !== null ? 'Zapisz zmiany' : '+ Dodaj zawodnika'}
                  </button>
                  {editingId !== null && (
                    <button className="secondary" style={{ marginLeft: 10 }} onClick={() => {
                      setEditingId(null)
                      setName('')
                      setPosition('Napastnik')
                    }}>Anuluj</button>
                  )}
                </div>
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2>Lista zawodników</h2>
                  <span className="muted">{athletes.length} zawodników</span>
                </div>
                {athletes.length === 0 ? (
                  <div className="empty-state">Nie dodano jeszcze żadnego zawodnika.<br />Dodaj pierwszego zawodnika, aby rozpocząć.</div>
                ) : athletes.map(athlete => (
                  <div className="athlete-row" key={athlete.id}>
                    <div>
                      <div style={{ fontWeight: 700 }}>{athlete.name}</div>
                      <div className="muted" style={{ fontSize: 13, marginTop: 5 }}>{athlete.position}</div>
                    </div>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button className="primary" onClick={() => setSelectedAthlete(athlete)}>Profil</button>
                      <button className="secondary" onClick={() => editAthlete(athlete)}>Edytuj</button>
                      <button className="danger" onClick={() => deleteAthlete(athlete.id)}>Usuń</button>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {selectedAthlete && active === 'Zawodnicy' && (
            <>
              <section className="panel">
                <div className="profile-heading">
                  <div className="profile-avatar">{selectedAthlete.name.charAt(0).toUpperCase()}</div>
                  <div>
                    <h2 style={{ margin: '0 0 6px' }}>{selectedAthlete.name}</h2>
                    <div className="muted" style={{ fontSize: 13 }}>{selectedAthlete.position}</div>
                  </div>
                </div>
                <div style={{ borderTop: '1px solid #223650', paddingTop: 18 }}>
                  <p><span className="muted">Imię:</span> {selectedAthlete.name}</p>
                  <p><span className="muted">Pozycja:</span> {selectedAthlete.position}</p>
                </div>
                <button className="secondary" onClick={() => editAthlete(selectedAthlete)}>Edytuj profil</button>
                <button className="secondary" style={{ marginLeft: 10 }} onClick={() => setSelectedAthlete(null)}>Wróć do listy</button>
              </section>

              <section className="panel">
                <h2>Dodaj wynik testu</h2>
                {tests.length === 0 ? (
                  <div className="empty-state">Najpierw utwórz test w module Testy sportowe.</div>
                ) : (
                  <>
                    <div className="test-grid">
                      <label>
                        <span className="muted">Wybierz test</span>
                        <select className="field" value={measurementTestId} onChange={e => {
                          setMeasurementTestId(e.target.value)
                          setAttemptsInput('')
                          setLeftAttemptsInput('')
                          setRightAttemptsInput('')
                        }}>
                          <option value="">Wybierz test...</option>
                          {tests.map(test => <option key={test.id} value={test.id}>{test.name}</option>)}
                        </select>
                      </label>
                      <label>
                        <span className="muted">Data pomiaru</span>
                        <input className="field" type="date" value={measurementDate} onChange={e => setMeasurementDate(e.target.value)} />
                      </label>
                    </div>

                    {(() => {
                      const selectedTest = tests.find(t => t.id === Number(measurementTestId))
                      if (!selectedTest) return null

                      return selectedTest.type === 'single' ? (
                        <div style={{ marginTop: 17 }}>
                          <label>
                            <span className="muted">Wyniki prób ({selectedTest.unit})</span>
                            <input className="field" value={attemptsInput} onChange={e => setAttemptsInput(e.target.value)} placeholder="Np. 1.82, 1.79, 1.85" />
                          </label>
                          <div className="help-text">Wpisz wszystkie próby, oddzielając je przecinkami. Najlepsza zostanie wybrana automatycznie.</div>
                        </div>
                      ) : (
                        <div className="test-grid" style={{ marginTop: 17 }}>
                          <label>
                            <span className="muted">Próby lewej strony ({selectedTest.unit})</span>
                            <input className="field" value={leftAttemptsInput} onChange={e => setLeftAttemptsInput(e.target.value)} placeholder="Np. 90, 95, 92" />
                          </label>
                          <label>
                            <span className="muted">Próby prawej strony ({selectedTest.unit})</span>
                            <input className="field" value={rightAttemptsInput} onChange={e => setRightAttemptsInput(e.target.value)} placeholder="Np. 100, 98, 102" />
                          </label>
                          <div className="help-text" style={{ gridColumn: '1 / -1' }}>
                            Wpisz próby każdej strony oddzielone przecinkami. Aplikacja wybierze najlepszy wynik lewej i prawej strony oraz obliczy asymetrię.
                          </div>
                        </div>
                      )
                    })()}

                    <div style={{ marginTop: 20 }}>
                      <button className="primary" onClick={saveMeasurement}>+ Zapisz pomiar</button>
                    </div>
                  </>
                )}
              </section>

              <section className="panel">
                <h2>Normy zawodnika</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  Norma indywidualna zastępuje normę drużynową tylko dla tego zawodnika. Pozostaw pole puste, aby korzystać z normy drużynowej.
                </p>

                {tests.length === 0 ? (
                  <div className="empty-state">Nie ma jeszcze utworzonych testów.</div>
                ) : tests.map(test => {
                  const key = `${selectedAthlete.id}-${test.id}`
                  const individual = individualNorms[key]
                  return (
                    <div className="test-card" key={test.id}>
                      <h3 style={{ marginTop: 0 }}>{test.name}</h3>
                      <div className="small-label">
                        Norma drużynowa: {test.teamNorm === undefined ? 'nie ustawiono' : `${test.teamNorm} ${test.unit}`}
                      </div>
                      <label style={{ display: 'block', marginTop: 13 }}>
                        <span className="muted">Norma indywidualna ({test.unit})</span>
                        <input
                          className="field"
                          type="number"
                          min="0"
                          step="any"
                          value={individual === undefined ? '' : individual}
                          onChange={e => setIndividualNorm(selectedAthlete.id, test.id, e.target.value)}
                          placeholder="Pozostaw puste, aby używać normy drużynowej"
                        />
                      </label>
                      <div className="help-text">
                        Aktywna norma: {individual !== undefined
                          ? `${individual} ${test.unit} (indywidualna)`
                          : test.teamNorm !== undefined
                            ? `${test.teamNorm} ${test.unit} (drużynowa)`
                            : 'brak normy – dostępna będzie analiza wyników i progresu'}
                      </div>
                    </div>
                  )
                })}
              </section>

              <section className="panel">
                <h2>Historia testów i progres</h2>
                {measurements.filter(m => m.athleteId === selectedAthlete.id).length === 0 ? (
                  <div className="empty-state">Nie zapisano jeszcze wyników.<br />Dodaj pierwszy pomiar powyżej.</div>
                ) : tests.map(test => {
                  const history = measurements
                    .filter(m => m.athleteId === selectedAthlete.id && m.testId === test.id)
                    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

                  if (!history.length) return null

                  const current = history[0]
                  const previous = history[1]
                  const currentAnalysis = getMeasurementAnalysis(current, test)
                  const previousAnalysis = previous ? getMeasurementAnalysis(previous, test) : null
                  const normKey = `${selectedAthlete.id}-${test.id}`
                  const norm = individualNorms[normKey] ?? test.teamNorm

                  return (
                    <div className="test-card" key={test.id}>
                      <h3 style={{ marginTop: 0 }}>{test.name}</h3>
                      <div className="small-label">Najnowszy pomiar: {current.date}</div>

                      {test.type === 'single' ? (
                        <>
                          <div className="result-box">
                            <div className="small-label">Najlepsza próba</div>
                            <div className="result-value">{currentAnalysis.best} {test.unit}</div>
                            <div className="help-text">Wszystkie próby: {current.attempts.join(', ')}</div>
                          </div>
                          {norm !== undefined && currentAnalysis.best !== null
                            ? renderNormStatus(currentAnalysis.best, norm, test)
                            : <div className="help-text">Nie ustawiono normy. Wynik jest zapisywany i analizowany bez oceny normy.</div>}
                          {previous && previousAnalysis?.best !== null && currentAnalysis.best !== null && (
                            <div className="result-box">
                              <div className="small-label">Zmiana względem poprzedniego pomiaru</div>
                              {(() => {
                                const change = currentAnalysis.best! - previousAnalysis!.best!
                                const improved = test.direction === 'higher' ? change > 0 : change < 0
                                return (
                                  <div style={{ color: change === 0 ? '#cbd5e1' : improved ? '#86efac' : '#fca5a5', marginTop: 6, fontWeight: 700 }}>
                                    {change === 0 ? 'Bez zmian' : `${improved ? 'Poprawa' : 'Pogorszenie'}: ${change > 0 ? '+' : ''}${formatNumber(change)} ${test.unit}`}
                                  </div>
                                )
                              })()}
                            </div>
                          )}
                        </>
                      ) : (
                        <>
                          <div className="test-grid">
                            <div className="result-box">
                              <div className="small-label">Najlepszy wynik – lewa</div>
                              <div className="result-value">{currentAnalysis.left} {test.unit}</div>
                              <div className="help-text">Próby: {current.leftAttempts.join(', ')}</div>
                            </div>
                            <div className="result-box">
                              <div className="small-label">Najlepszy wynik – prawa</div>
                              <div className="result-value">{currentAnalysis.right} {test.unit}</div>
                              <div className="help-text">Próby: {current.rightAttempts.join(', ')}</div>
                            </div>
                          </div>
                          <div className="result-box">
                            <div className="small-label">Różnica między stronami</div>
                            <div className="result-value">{formatNumber(currentAnalysis.difference ?? 0)} {test.unit}</div>
                            <div style={{ marginTop: 8, color: '#fbbf24', fontWeight: 700 }}>
                              Asymetria: {formatNumber(currentAnalysis.asymmetry ?? 0)}%
                            </div>
                            <div className="help-text">
                              Obliczenie: różnica między stronami / większa wartość × 100%.
                            </div>
                          </div>
                          {previousAnalysis && (
                            <div className="result-box">
                              <div className="small-label">Zmiana asymetrii względem poprzedniego pomiaru</div>
                              {(() => {
                                const change = (currentAnalysis.asymmetry ?? 0) - (previousAnalysis.asymmetry ?? 0)
                                return (
                                  <div style={{ color: change < 0 ? '#86efac' : change > 0 ? '#fca5a5' : '#cbd5e1', fontWeight: 700, marginTop: 6 }}>
                                    {change === 0 ? 'Bez zmian' : `${change < 0 ? 'Asymetria zmniejszyła się' : 'Asymetria zwiększyła się'} o ${formatNumber(Math.abs(change))} punktów procentowych`}
                                  </div>
                                )
                              })()}
                            </div>
                          )}
                          {norm !== undefined && currentAnalysis.left !== null && currentAnalysis.right !== null && (
                            <div className="result-box">
                              <div className="small-label">Porównanie obu stron z normą {norm} {test.unit}</div>
                              <div style={{ marginTop: 10 }}>Lewa strona:</div>
                              {renderNormStatus(currentAnalysis.left, norm, test)}
                              <div style={{ marginTop: 10 }}>Prawa strona:</div>
                              {renderNormStatus(currentAnalysis.right, norm, test)}
                            </div>
                          )}
                          {norm === undefined && (
                            <div className="help-text">Nie ustawiono normy. Różnica i asymetria są obliczane niezależnie od norm.</div>
                          )}
                        </>
                      )}

                      <div style={{ marginTop: 18, borderTop: '1px solid #29405a', paddingTop: 12 }}>
                        <strong style={{ fontSize: 13 }}>Poprzednie pomiary</strong>
                        {history.map(item => {
                          const analysis = getMeasurementAnalysis(item, test)
                          return (
                            <div key={item.id} className="athlete-row" style={{ alignItems: 'center' }}>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: 13 }}>{item.date}</div>
                                <div className="muted" style={{ fontSize: 12, marginTop: 5 }}>
                                  {test.type === 'single'
                                    ? `Najlepszy wynik: ${analysis.best} ${test.unit}`
                                    : `Lewa: ${analysis.left} ${test.unit} | Prawa: ${analysis.right} ${test.unit} | Asymetria: ${formatNumber(analysis.asymmetry ?? 0)}%`}
                                </div>
                              </div>
                              <button className="danger" onClick={() => deleteMeasurement(item.id)}>Usuń</button>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </section>
            </>
          )}

          {active === 'Testy sportowe' && (
            <>
              <section className="panel">
                <h2>{editingTestId !== null ? 'Edytuj test' : 'Kreator testów sportowych'}</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  Twórz własne testy. Normy są opcjonalne – możesz ustawić wspólną normę drużynową, a później indywidualną dla wybranego zawodnika.
                </p>

                <div className="test-grid">
                  <label>
                    <span className="muted">Nazwa testu</span>
                    <input className="field" value={testName} onChange={e => setTestName(e.target.value)} placeholder="Np. Sprint 10 metrów" />
                  </label>
                  <label>
                    <span className="muted">Jednostka pomiaru</span>
                    <input className="field" value={testUnit} onChange={e => setTestUnit(e.target.value)} placeholder="Np. sekundy, kg, cm" />
                  </label>
                  <label>
                    <span className="muted">Kierunek progresu</span>
                    <select className="field" value={testDirection} onChange={e => setTestDirection(e.target.value as 'higher' | 'lower')}>
                      <option value="higher">Wyższy wynik = lepiej</option>
                      <option value="lower">Niższy wynik = lepiej</option>
                    </select>
                  </label>
                  <label>
                    <span className="muted">Rodzaj testu</span>
                    <select className="field" value={testType} onChange={e => setTestType(e.target.value as 'single' | 'bilateral')}>
                      <option value="single">Zwykły test</option>
                      <option value="bilateral">Lewa i prawa strona</option>
                    </select>
                  </label>
                  <label>
                    <span className="muted">Norma drużynowa – opcjonalnie ({testUnit || 'jednostka'})</span>
                    <input className="field" type="number" min="0" step="any" value={testTeamNorm} onChange={e => setTestTeamNorm(e.target.value)} placeholder="Pozostaw puste, jeśli bez normy" />
                  </label>
                </div>

                <div className="help-text">
                  Dla sprintu, gdzie niższy czas jest lepszy, wybierz „Niższy wynik = lepiej”. Wtedy aplikacja prawidłowo oceni normę.
                </div>

                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={saveTest}>
                    {editingTestId !== null ? 'Zapisz zmiany' : '+ Utwórz test'}
                  </button>
                  {editingTestId !== null && (
                    <button className="secondary" style={{ marginLeft: 10 }} onClick={resetTestForm}>Anuluj</button>
                  )}
                </div>
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10 }}>
                  <h2>Twoje testy</h2>
                  <span className="muted">{tests.length} testów</span>
                </div>

                {tests.length === 0 ? (
                  <div className="empty-state">Nie utworzono jeszcze żadnego testu.<br />Dodaj pierwszy test powyżej.</div>
                ) : tests.map(test => (
                  <div className="test-card" key={test.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ margin: '0 0 10px' }}>{test.name}</h3>
                        <div className="muted" style={{ fontSize: 13, lineHeight: 1.9 }}>
                          Jednostka: {test.unit}<br />
                          Progres: {test.direction === 'higher' ? 'Wyższy wynik = lepiej' : 'Niższy wynik = lepiej'}<br />
                          Rodzaj: {test.type === 'single' ? 'Zwykły test' : 'Lewa i prawa strona'}<br />
                          Norma drużynowa: {test.teamNorm === undefined ? 'nie ustawiono' : `${test.teamNorm} ${test.unit}`}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button className="secondary" onClick={() => editTest(test)}>Edytuj</button>
                        <button className="danger" onClick={() => deleteTest(test.id)}>Usuń</button>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {active === 'Analityka' && (
            <section className="panel">
              <h2>Analityka drużyny</h2>
              <p className="muted">Podsumowanie zapisanych pomiarów.</p>
              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-label">Zawodnicy</div>
                  <div className="stat-number">{athletes.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Testy</div>
                  <div className="stat-number">{tests.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Pomiary</div>
                  <div className="stat-number">{measurements.length}</div>
                </div>
              </div>
              <p className="help-text">Szczegółowe porównania zawodników i wykresy dodamy w kolejnym etapie.</p>
            </section>
          )}

          {active !== 'Zawodnicy' && active !== 'Dashboard' && active !== 'Testy sportowe' && active !== 'Analityka' && (
            <section className="panel">
              <h2>{active}</h2>
              <p className="muted" style={{ lineHeight: 1.7 }}>
                Ten moduł przygotujemy w kolejnych etapach projektu. Jego funkcje zostaną dodane bez naruszania istniejących danych.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  )
}

export default App