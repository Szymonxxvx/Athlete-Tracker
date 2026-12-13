# 📝 Dokładne DIFF'y - Zmiana po zmianie

## ZMIANA 1: Typ `matchDraftStats` - 3 nowe pola

**Plik:** `App.tsx`  
**Linia:** ~2160  
**Zmieniono:** Dodano `goalsLeftFoot`, `goalsRightFoot`, `goalsHead`

### BEFORE ❌
```typescript
const [matchDraftStats, setMatchDraftStats] = useState<
  Record<
    number,
    {
      played: boolean
      goals: string
      assists: string
      cleanSheet: boolean
      coachGame: string
      coachEngagement: string
      beyondBonus: string
      coachPlayerNote: string
    }
  >
>({})
```

### AFTER ✅
```typescript
const [matchDraftStats, setMatchDraftStats] = useState<
  Record<
    number,
    {
      played: boolean
      goals: string
      assists: string
      goalsLeftFoot: string      // ← DODANE
      goalsRightFoot: string     // ← DODANE
      goalsHead: string          // ← DODANE
      cleanSheet: boolean
      coachGame: string
      coachEngagement: string
      beyondBonus: string
      coachPlayerNote: string
    }
  >
>({})
```

---

## ZMIANA 2: Funkcja `updateDraftStat()` - Obsługa nowych pól

**Plik:** `App.tsx`  
**Linia:** ~2270  
**Zmieniono:** Dodano 3 nowe pola w union type i w default object

### BEFORE ❌
```typescript
function updateDraftStat(
  athleteId: number,
  field:
    | 'played'
    | 'goals'
    | 'assists'
    | 'cleanSheet'
    | 'coachGame'
    | 'coachEngagement'
    | 'beyondBonus'
    | 'coachPlayerNote',
  value: boolean | string
) {
  setMatchDraftStats(current => {
    const prev = current[athleteId] ?? {
      played: false,
      goals: '0',
      assists: '0',
      cleanSheet: false,
      coachGame: '7',
      coachEngagement: '8',
      beyondBonus: '0',
      coachPlayerNote: ''
    }
    // ...
  })
}
```

### AFTER ✅
```typescript
function updateDraftStat(
  athleteId: number,
  field:
    | 'played'
    | 'goals'
    | 'assists'
    | 'goalsLeftFoot'            // ← DODANE
    | 'goalsRightFoot'           // ← DODANE
    | 'goalsHead'                // ← DODANE
    | 'cleanSheet'
    | 'coachGame'
    | 'coachEngagement'
    | 'beyondBonus'
    | 'coachPlayerNote',
  value: boolean | string
) {
  setMatchDraftStats(current => {
    const prev = current[athleteId] ?? {
      played: false,
      goals: '0',
      assists: '0',
      goalsLeftFoot: '0',         // ← DODANE
      goalsRightFoot: '0',        // ← DODANE
      goalsHead: '0',             // ← DODANE
      cleanSheet: false,
      coachGame: '7',
      coachEngagement: '8',
      beyondBonus: '0',
      coachPlayerNote: ''
    }
    // ...
  })
}
```

---

## ZMIANA 3: Nagłówki tabeli meczów - 3 nowe kolumny

**Plik:** `App.tsx`  
**Linia:** ~6750  
**Zmieniono:** Dodano `BR.L`, `BR.G`, `BR.P` między `BR.` a `AS.`

### BEFORE ❌
```jsx
<div className="match-player-input-row" style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
  <div style={{ textAlign: 'center' }}>GRAŁ</div>
  <div>ZAWODNIK</div>
  <div style={{ textAlign: 'center' }}>BR.</div>
  <div style={{ textAlign: 'center' }}>AS.</div>
  <div style={{ textAlign: 'center' }} title="Czyste konto bramkarza">🧤 CZ.K</div>
  <div style={{ textAlign: 'center' }}>GRA 1-10</div>
  <div style={{ textAlign: 'center' }}>ZAANG</div>
  <div style={{ textAlign: 'center' }}>BONUS +</div>
</div>
```

### AFTER ✅
```jsx
<div className="match-player-input-row" style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
  <div style={{ textAlign: 'center' }}>GRAŁ</div>
  <div>ZAWODNIK</div>
  <div style={{ textAlign: 'center' }}>BR.</div>
  <div style={{ textAlign: 'center' }}>BR.L</div>              {/* ← DODANE */}
  <div style={{ textAlign: 'center' }}>BR.G</div>              {/* ← DODANE */}
  <div style={{ textAlign: 'center' }}>BR.P</div>              {/* ← DODANE */}
  <div style={{ textAlign: 'center' }}>AS.</div>
  <div style={{ textAlign: 'center' }} title="Czyste konto bramkarza">🧤 CZ.K</div>
  <div style={{ textAlign: 'center' }}>GRA 1-10</div>
  <div style={{ textAlign: 'center' }}>ZAANG</div>
  <div style={{ textAlign: 'center' }}>BONUS +</div>
</div>
```

---

## ZMIANA 4: Default stat object w tabeli - 3 nowe pola

**Plik:** `App.tsx`  
**Linia:** ~6830  
**Zmieniono:** Dodano `goalsLeftFoot`, `goalsRightFoot`, `goalsHead` w default object

### BEFORE ❌
```jsx
const stat = matchDraftStats[athlete.id] ?? {
  played: false,
  goals: '0',
  assists: '0',
  cleanSheet: false,
  coachGame: '7',
  coachEngagement: '8',
  beyondBonus: '0',
  coachPlayerNote: ''
}
```

### AFTER ✅
```jsx
const stat = matchDraftStats[athlete.id] ?? {
  played: false,
  goals: '0',
  assists: '0',
  goalsLeftFoot: '0',              {/* ← DODANE */}
  goalsRightFoot: '0',             {/* ← DODANE */}
  goalsHead: '0',                  {/* ← DODANE */}
  cleanSheet: false,
  coachGame: '7',
  coachEngagement: '8',
  beyondBonus: '0',
  coachPlayerNote: ''
}
```

---

## ZMIANA 5: Input'y dla bramek po strefach - 3 nowe pola edycji

**Plik:** `App.tsx`  
**Linia:** ~6900  
**Zmieniono:** Po polu bramek ogółem (BR.), dodano 3 pola dla stref

### BEFORE ❌
```jsx
{/* Bramki */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.goals}
    onChange={e => updateDraftStat(athlete.id, 'goals', e.target.value)}
  />
</div>

{/* Asysty */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.assists}
    onChange={e => updateDraftStat(athlete.id, 'assists', e.target.value)}
  />
</div>
```

### AFTER ✅
```jsx
{/* Bramki */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.goals}
    onChange={e => updateDraftStat(athlete.id, 'goals', e.target.value)}
  />
</div>

{/* Bramki lewą nogą - DODANE */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.goalsLeftFoot}
    title="Bramki lewą nogą"
    onChange={e => updateDraftStat(athlete.id, 'goalsLeftFoot', e.target.value)}
  />
</div>

{/* Bramki głową - DODANE */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.goalsHead}
    title="Bramki głową"
    onChange={e => updateDraftStat(athlete.id, 'goalsHead', e.target.value)}
  />
</div>

{/* Bramki prawą nogą - DODANE */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.goalsRightFoot}
    title="Bramki prawą nogą"
    onChange={e => updateDraftStat(athlete.id, 'goalsRightFoot', e.target.value)}
  />
</div>

{/* Asysty */}
<div style={{ textAlign: 'center' }}>
  <input
    className="field-compact"
    type="number"
    min="0"
    value={stat.assists}
    onChange={e => updateDraftStat(athlete.id, 'assists', e.target.value)}
  />
</div>
```

---

## ZMIANA 6: Logika zapisu meczu w `saveMatch()` - Konwersja bramek po strefach

**Plik:** `App.tsx`  
**Linia:** ~2310  
**Zmieniono:** W funkcji mapowania playerStats, dodano konwersję 3 nowych pól

### BEFORE ❌
```typescript
const playerStats: MatchPlayerStat[] = athletes
  .filter(athlete => matchDraftStats[athlete.id]?.played)
  .map(athlete => {
    const draft = matchDraftStats[athlete.id]
    const goals = Math.max(0, Math.floor(Number(draft?.goals) || 0))
    const assists = Math.max(0, Math.floor(Number(draft?.assists) || 0))
    const cleanSheet = Boolean(draft?.cleanSheet)
    const cGame = Math.min(10, Math.max(1, Number(draft?.coachGame) || 7))
    const cEng = Math.min(10, Math.max(1, Number(draft?.coachEngagement) || 8))
    const bonus = Math.max(0, Math.min(3, Number(draft?.beyondBonus) || 0))

    return {
      athleteId: athlete.id,
      goals,
      assists,
      cleanSheet: cleanSheet || undefined,
      coachMatchGameRating: cGame,
      coachMatchEngagementRating: cEng,
      coachMatchBeyondScaleBonus: bonus > 0 ? bonus : undefined,
      coachMatchPlayerNote: (draft?.coachPlayerNote ?? '').trim() || undefined
    }
  })
```

### AFTER ✅
```typescript
const playerStats: MatchPlayerStat[] = athletes
  .filter(athlete => matchDraftStats[athlete.id]?.played)
  .map(athlete => {
    const draft = matchDraftStats[athlete.id]
    const goals = Math.max(0, Math.floor(Number(draft?.goals) || 0))
    const assists = Math.max(0, Math.floor(Number(draft?.assists) || 0))
    const goalsLeftFoot = Math.max(0, Math.floor(Number(draft?.goalsLeftFoot) || 0))      // ← DODANE
    const goalsRightFoot = Math.max(0, Math.floor(Number(draft?.goalsRightFoot) || 0))  // ← DODANE
    const goalsHead = Math.max(0, Math.floor(Number(draft?.goalsHead) || 0))            // ← DODANE
    const cleanSheet = Boolean(draft?.cleanSheet)
    const cGame = Math.min(10, Math.max(1, Number(draft?.coachGame) || 7))
    const cEng = Math.min(10, Math.max(1, Number(draft?.coachEngagement) || 8))
    const bonus = Math.max(0, Math.min(3, Number(draft?.beyondBonus) || 0))

    return {
      athleteId: athlete.id,
      goals,
      assists,
      goalsLeftFoot: goalsLeftFoot > 0 ? goalsLeftFoot : undefined,          // ← DODANE
      goalsRightFoot: goalsRightFoot > 0 ? goalsRightFoot : undefined,      // ← DODANE
      goalsHead: goalsHead > 0 ? goalsHead : undefined,                     // ← DODANE
      cleanSheet: cleanSheet || undefined,
      coachMatchGameRating: cGame,
      coachMatchEngagementRating: cEng,
      coachMatchBeyondScaleBonus: bonus > 0 ? bonus : undefined,
      coachMatchPlayerNote: (draft?.coachPlayerNote ?? '').trim() || undefined
    }
  })
```

---

## ZMIANA 7: Profil zawodnika - Nowa sekcja "Bramki po strefach"

**Plik:** `App.tsx`  
**Linia:** ~7590  
**Zmieniono:** Dodano nową sekcję pomiędzy "Dane zawodnika" a "Dodaj wynik testu"

### BEFORE ❌
```jsx
<button className="secondary" onClick={() => editAthlete(selectedAthlete)}>Edytuj profil</button>
<button className="secondary" style={{ marginLeft: 10 }} onClick={() => setSelectedAthlete(null)}>Wróć do listy</button>
</section>

<section className="panel">
  <h2>Dodaj wynik testu</h2>
  {tests.length === 0 ? (
    <div className="empty-state">Najpierw utwórz test w module Testy sportowe.</div>
  ) : (
```

### AFTER ✅
```jsx
<button className="secondary" onClick={() => editAthlete(selectedAthlete)}>Edytuj profil</button>
<button className="secondary" style={{ marginLeft: 10 }} onClick={() => setSelectedAthlete(null)}>Wróć do listy</button>
</section>

{/* ← DODANA NOWA SEKCJA */}
<section className="panel">
  <h2>Bramki po strefach ciała (z meczów)</h2>
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16, marginTop: 16 }}>
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#86efac', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).leftFoot}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Lewa noga</div>
    </div>
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#fcd34d', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).head}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Głowa</div>
    </div>
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#86efac', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).rightFoot}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Prawa noga</div>
    </div>
  </div>
  <div className="muted" style={{ fontSize: 12, marginTop: 12 }}>
    💡 Bramki są sumą zarejestrowanych bramek po strefach ze wszystkich meczów. Aby dodać/zmienić, edytuj statystyki w sekcji <strong>Mecze</strong>.
  </div>
</section>

<section className="panel">
  <h2>Dodaj wynik testu</h2>
  {tests.length === 0 ? (
    <div className="empty-state">Najpierw utwórz test w module Testy sportowe.</div>
  ) : (
```

---

## ZMIANA 8: Funkcja `getPlayerGoalsByBody()` - JUŻ ISTNIAŁA

**Plik:** `App.tsx`  
**Linia:** ~2410  
**Zmieniono:** ❌ BRAK - Funkcja już zawierała logikę!

```typescript
function getPlayerGoalsByBody(athleteId: number) {
  const stats = matches.flatMap(m =>
    m.playerStats.filter(ps => ps.athleteId === athleteId)
  )
  return {
    leftFoot: stats.reduce((sum, s) => sum + (s.goalsLeftFoot ?? 0), 0),    // ✓ Już istniało!
    rightFoot: stats.reduce((sum, s) => sum + (s.goalsRightFoot ?? 0), 0),  // ✓ Już istniało!
    head: stats.reduce((sum, s) => sum + (s.goalsHead ?? 0), 0)             // ✓ Już istniało!
  }
}
```

---

## 📊 Podsumowanie zmian

| Liczba zmian | Kategoria | Lokalizacja |
|---|---|---|
| 1 | Typ state | matchDraftStats (linia ~2160) |
| 1 | Funkcja obsługi | updateDraftStat() (linia ~2270) |
| 1 | Nagłówki tabeli | Meczów (linia ~6750) |
| 1 | Default object | stat (linia ~6830) |
| 1 | Input'y edycji | 3 pola (linia ~6900) |
| 1 | Logika zapisu | saveMatch() (linia ~2310) |
| 1 | Interfejs profilu | Nowa sekcja (linia ~7590) |
| **7** | **RAZEM** | - |

---

## ✅ Wdrożenie

```
✓ Dodano 3 nowe pola do matchDraftStats
✓ Dodano obsługę w updateDraftStat()
✓ Dodano 3 kolumny w tabeli meczów
✓ Dodano 3 input'y do edycji
✓ Dodano logikę konwersji w saveMatch()
✓ Dodano sekcję wyświetlania w profilu
✓ Dane zapisują się do Supabase ✨
✓ Nie wpływają na Rudzik Football ✨
✓ Wszystko automatycznie się synchronizuje ✨
```

