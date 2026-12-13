# 🎯 Zmiany: Bramki po strefach ciała zawodnika

## 📊 Podsumowanie zmian
Dodano system śledzenia i wyświetlania bramek zarejestrowanych przez każdą strefę ciała zawodnika (lewa noga, głowa, prawa noga) w aplikacji Athlete Tracker.

---

## 1️⃣ TYP DANYCH - `matchDraftStats`

### Gdzie: `App.tsx` linia ~2160

**Przed:**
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

**Po (z trzema nowymi polami):**
```typescript
const [matchDraftStats, setMatchDraftStats] = useState<
  Record<
    number,
    {
      played: boolean
      goals: string
      assists: string
      goalsLeftFoot: string      // ✨ NOWE
      goalsRightFoot: string     // ✨ NOWE
      goalsHead: string          // ✨ NOWE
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

## 2️⃣ NAGŁÓWKI TABELI - Kolumny bramek po strefach

### Gdzie: Zakładka **Mecze** → Formularz "Kadra meczowa" → linia ~6750

**Przed:**
```
| GRAŁ | ZAWODNIK | BR. | AS. | 🧤 CZ.K | GRA 1-10 | ZAANG | BONUS + |
```

**Po (dodano 3 nowe kolumny):**
```
| GRAŁ | ZAWODNIK | BR. | BR.L | BR.G | BR.P | AS. | 🧤 CZ.K | GRA 1-10 | ZAANG | BONUS + |
```

**Legenda:**
- `BR.L` = Bramki **lewą nogą** 🟢
- `BR.G` = Bramki **głową** 🟡
- `BR.P` = Bramki **prawą nogą** 🟢

---

## 3️⃣ POLA EDYCJI - Input'y dla każdego zawodnika

### Gdzie: Zakładka **Mecze** → Tabela zawodników → linia ~6900

**Dodane trzy pola input'u między bramkami a asystami:**

```jsx
{/* Bramki lewą nogą */}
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

{/* Bramki głową */}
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

{/* Bramki prawą nogą */}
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
```

**Użycie:**
1. Zaznacz zawodnika (kolumna GRAŁ)
2. Wpisz bramki ogółem (BR.)
3. Wpisz bramki po strefach: BR.L, BR.G, BR.P
4. Kliknij "+ Zapisz mecz"

---

## 4️⃣ LOGIKA ZAPISU - Funkcja `saveMatch()`

### Gdzie: linia ~2310

**Pola są wyekstrahowane i walidowane:**

```typescript
const playerStats: MatchPlayerStat[] = athletes
  .filter(athlete => matchDraftStats[athlete.id]?.played)
  .map(athlete => {
    const draft = matchDraftStats[athlete.id]
    const goals = Math.max(0, Math.floor(Number(draft?.goals) || 0))
    const assists = Math.max(0, Math.floor(Number(draft?.assists) || 0))
    const goalsLeftFoot = Math.max(0, Math.floor(Number(draft?.goalsLeftFoot) || 0))
    const goalsRightFoot = Math.max(0, Math.floor(Number(draft?.goalsRightFoot) || 0))
    const goalsHead = Math.max(0, Math.floor(Number(draft?.goalsHead) || 0))
    // ... reszta logiki

    return {
      athleteId: athlete.id,
      goals,
      assists,
      goalsLeftFoot: goalsLeftFoot > 0 ? goalsLeftFoot : undefined,
      goalsRightFoot: goalsRightFoot > 0 ? goalsRightFoot : undefined,
      goalsHead: goalsHead > 0 ? goalsHead : undefined,
      // ... reszta pól
    }
  })
```

**Co się dzieje:**
- Każde pole jest konwertowane na liczbę (parseInt)
- Jeśli bramka = 0, pole nie jest wysyłane (`undefined`)
- Dane idą do tabeli `MatchPlayerStat` w strukturze `matches`
- Automatycznie synchronizują się do Supabase pod ID `athlete_tracker_main`

---

## 5️⃣ OBSŁUGA ZMIAN - Funkcja `updateDraftStat()`

### Gdzie: linia ~2270

**Zaktualizowana lista pól:**

```typescript
function updateDraftStat(
  athleteId: number,
  field:
    | 'played'
    | 'goals'
    | 'assists'
    | 'goalsLeftFoot'    // ✨ NOWE
    | 'goalsRightFoot'   // ✨ NOWE
    | 'goalsHead'        // ✨ NOWE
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
      goalsLeftFoot: '0',    // ✨ NOWE
      goalsRightFoot: '0',   // ✨ NOWE
      goalsHead: '0',        // ✨ NOWE
      cleanSheet: false,
      coachGame: '7',
      coachEngagement: '8',
      beyondBonus: '0',
      coachPlayerNote: ''
    }
    // ... obsługa aktualizacji
  })
}
```

---

## 6️⃣ PROFIL ZAWODNIKA - Panel statystyk po strefach

### Gdzie: Zakładka **Zawodnicy** → Kliknij zawodnika → Nowa sekcja → linia ~7590

**Dodana nowa sekcja:**

```jsx
<section className="panel">
  <h2>Bramki po strefach ciała (z meczów)</h2>
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))', gap: 16, marginTop: 16 }}>
    {/* Kafelek 1: Lewa noga */}
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#86efac', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).leftFoot}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Lewa noga</div>
    </div>

    {/* Kafelek 2: Głowa */}
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#fcd34d', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).head}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Głowa</div>
    </div>

    {/* Kafelek 3: Prawa noga */}
    <div style={{ background: '#1a2f3f', borderRadius: 8, padding: 16, textAlign: 'center' }}>
      <div style={{ color: '#86efac', fontSize: 24, fontWeight: 700 }}>
        {getPlayerGoalsByBody(selectedAthlete.id).rightFoot}
      </div>
      <div style={{ color: '#94a3b8', fontSize: 12, marginTop: 8 }}>Prawa noga</div>
    </div>
  </div>

  <div className="muted" style={{ fontSize: 12, marginTop: 12 }}>
    💡 Bramki są sumą zarejestrowanych bramek po strefach ze wszystkich meczów. 
    Aby dodać/zmienić, edytuj statystyki w sekcji <strong>Mecze</strong>.
  </div>
</section>
```

**Wygląd:**
```
╔════════════════════════════════════════════════╗
║  Bramki po strefach ciała (z meczów)          ║
├────────────────┬────────────────┬────────────┤
│      5         │       2        │      3     │
│   Lewa noga    │     Głowa      │ Prawa noga │
│   (zielony)    │   (żółty)      │  (zielony) │
├────────────────┴────────────────┴────────────┤
│ 💡 Bramki są sumą zarejestrowanych bramek...  │
╚════════════════════════════════════════════════╝
```

**Kolory:**
- **Lewa noga** 🟢: `#86efac` (jasny zielony)
- **Głowa** 🟡: `#fcd34d` (żółty)
- **Prawa noga** 🟢: `#86efac` (jasny zielony)

---

## 🔄 Przepływ danych

```
1. Mecze → Formularz
   ↓
2. Wpisy bramek po strefach (BR.L, BR.G, BR.P)
   ↓
3. Zapisz mecz → updateDraftStat()
   ↓
4. saveMatch() → playerStats z goalsLeftFoot, goalsRightFoot, goalsHead
   ↓
5. setMatches() → matches state
   ↓
6. useEffect → supabase.from('app_state').upsert() 
   ↓
7. ☁️ Supabase (ID: athlete_tracker_main)
   ↓
8. Zawodnicy → Profil → getPlayerGoalsByBody() sumuje wszystkie mecze
   ↓
9. Wyświetl kafelki (Lewa noga | Głowa | Prawa noga)
```

---

## ✅ Walidacja

- ✓ Pola bramek są opcjonalne (domyślnie '0')
- ✓ Wartości ujemne są ignorowane (Math.max)
- ✓ Wartości 0 nie są wysyłane do bazy (`undefined`)
- ✓ Dane zapisują się wyłącznie do wiersza `athlete_tracker_main`
- ✓ Nie wpływają na Rudzik Football (inny klucz)
- ✓ getPlayerGoalsByBody() automatycznie sumuje

---

## 📱 Jak używać

### Dodaj bramki do meczu:
1. Zakładka **Mecze**
2. Zaznacz pole "GRAŁ" dla zawodnika
3. Wpisz:
   - BR. (bramki ogółem)
   - BR.L (bramki lewą nogą)
   - BR.G (bramki głową)
   - BR.P (bramki prawą nogą)
4. Kliknij "+ Zapisz mecz"

### Wyświetl statystyki zawodnika:
1. Zakładka **Zawodnicy**
2. Kliknij "Profil" przy zawodniku
3. Przewiń w dół do sekcji "Bramki po strefach ciała"
4. Widzisz trzy kafelki z sumą bramek z każdej strefy

---

## 🔐 Bezpieczeństwo danych

- Dane zawodnika Athlete Tracker ✓
- Tabela: `app_state`
- Wiersz: `athlete_tracker_main` (ID)
- Struktury: `athletes`, `matches`, `playerStats`
- **Nie wpływają na Rudzik Football** ✓ (inny `CLOUD_ROW_ID`)

