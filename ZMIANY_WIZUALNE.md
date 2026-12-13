# 🎨 Wizualizacja zmian - Interfejs

## 1. Tabela meczów - Formularz kadry

### PRZED
```
┌─────┬────────────────────┬──────┬────┬──────┬────────┬────────┬────────┐
│GRAŁ │   ZAWODNIK         │ BR.  │AS. │🧤 CZ │GRA 1-10│ ZAANG  │BONUS + │
├─────┼────────────────────┼──────┼────┼──────┼────────┼────────┼────────┤
│ ☑   │ ⚽ Jan Kowalski    │ [2]  │[1] │ ☐    │ [7]    │  [8]   │ [0]    │
│     │ Napastnik          │      │    │      │        │        │        │
├─────┼────────────────────┼──────┼────┼──────┼────────┼────────┼────────┤
│ ☑   │ 🧤 Piotr Nowak    │ [0]  │[0] │ ☑    │ [9]    │  [9]   │ [0]    │
│     │ Bramkarz           │      │    │      │        │        │        │
└─────┴────────────────────┴──────┴────┴──────┴────────┴────────┴────────┘
```

### PO (Z NOWYMI KOLUMNAMI)
```
┌─────┬────────────────────┬──────┬──────┬──────┬──────┬────┬──────┬────────┬────────┬────────┐
│GRAŁ │   ZAWODNIK         │ BR.  │BR.L* │BR.G* │BR.P* │AS. │🧤 CZ │GRA 1-10│ ZAANG  │BONUS + │
├─────┼────────────────────┼──────┼──────┼──────┼──────┼────┼──────┼────────┼────────┼────────┤
│ ☑   │ ⚽ Jan Kowalski    │ [2]  │ [1]  │ [0]  │ [1]  │[1] │ ☐    │ [7]    │  [8]   │ [0]    │
│     │ Napastnik          │      │      │      │      │    │      │        │        │        │
├─────┼────────────────────┼──────┼──────┼──────┼──────┼────┼──────┼────────┼────────┼────────┤
│ ☑   │ 🧤 Piotr Nowak    │ [0]  │ [0]  │ [0]  │ [0]  │[0] │ ☑    │ [9]    │  [9]   │ [0]    │
│     │ Bramkarz           │      │      │      │      │    │      │        │        │        │
└─────┴────────────────────┴──────┴──────┴──────┴──────┴────┴──────┴────────┴────────┴────────┘

* BR.L = Bramki lewą nogą (nowe)
* BR.G = Bramki głową (nowe)
* BR.P = Bramki prawą nogą (nowe)
```

---

## 2. Profil zawodnika - Nowa sekcja

### PRZED - brak sekcji bramek po strefach
```
╔════════════════════════════════════════╗
║  Dane zawodnika                        ║
├────────────────────────────────────────┤
│  Jan Kowalski                          │
│  Napastnik • PIN gracza: 09            │
│                                        │
│  Rating Ogólny: 7.5                    │
│  Rating (ubiegły tydzień): 7.8         │
│  Bramki / Asysty / Cz. konta: 5 / 2 / — │
│  Rozegrane mecze: 8                    │
├────────────────────────────────────────┤
│ [Edytuj profil] [Wróć do listy]       │
╚════════════════════════════════════════╝

╔════════════════════════════════════════╗
║  Dodaj wynik testu                     ║
│  ...                                   │
╚════════════════════════════════════════╝
```

### PO - Z NOWĄ SEKCJĄ BRAMEK
```
╔════════════════════════════════════════╗
║  Dane zawodnika                        ║
├────────────────────────────────────────┤
│  Jan Kowalski                          │
│  Napastnik • PIN gracza: 09            │
│                                        │
│  Rating Ogólny: 7.5                    │
│  Rating (ubiegły tydzień): 7.8         │
│  Bramki / Asysty / Cz. konta: 5 / 2 / — │
│  Rozegrane mecze: 8                    │
├────────────────────────────────────────┤
│ [Edytuj profil] [Wróć do listy]       │
╚════════════════════════════════════════╝

╔════════════════════════════════════════╗  ✨ NOWA SEKCJA
║  Bramki po strefach ciała (z meczów)  ║
├────────────────────────────────────────┤
│                                        │
│  ┌──────────┬──────────┬──────────┐   │
│  │    5     │    2     │    1     │   │
│  │          │          │          │   │
│  │Lewa noga │  Głowa   │Prawa noga│   │
│  │  🟢      │  🟡      │   🟢     │   │
│  └──────────┴──────────┴──────────┘   │
│                                        │
│  💡 Bramki są sumą zarejestrowanych   │
│  bramek po strefach ze wszystkich     │
│  meczów. Aby dodać/zmienić, edytuj    │
│  statystyki w sekcji Mecze.           │
├────────────────────────────────────────┤
╚════════════════════════════════════════╝

╔════════════════════════════════════════╗
║  Dodaj wynik testu                     ║
│  ...                                   │
╚════════════════════════════════════════╝
```

---

## 3. Kolory kafelków

### Lewa noga 🟢
```
╔──────────────────╗
│       5          │  Kolor: #86efac (jasny zielony)
│                  │  Font weight: 700
│   Lewa noga      │  Font size: 24px
╚──────────────────╝  tło: #1a2f3f (ciemnoniebieski)
```

### Głowa 🟡
```
╔──────────────────╗
│       2          │  Kolor: #fcd34d (żółty)
│                  │  Font weight: 700
│     Głowa        │  Font size: 24px
╚──────────────────╝  tło: #1a2f3f (ciemnoniebieski)
```

### Prawa noga 🟢
```
╔──────────────────╗
│       1          │  Kolor: #86efac (jasny zielony)
│                  │  Font weight: 700
│   Prawa noga     │  Font size: 24px
╚──────────────────╝  tło: #1a2f3f (ciemnoniebieski)
```

---

## 4. Schemat przepływu danych

```
                     FORMULARZ MECZU
                     (Zakładka Mecze)
                            │
                            ▼
                 ┌─────────────────────┐
                 │ Zaznacz zawodnika   │
                 │ (kolumna GRAŁ)      │
                 └─────────────────────┘
                            │
                            ▼
              ┌────────────────────────────┐
              │ Wpisz statystyki:          │
              │ • BR.   (bramki ogółem)    │
              │ • BR.L  (lewa noga)        │  ✨ NOWE
              │ • BR.G  (głowa)            │  ✨ NOWE
              │ • BR.P  (prawa noga)       │  ✨ NOWE
              │ • AS.   (asysty)           │
              └────────────────────────────┘
                            │
                            ▼
                  ┌──────────────────────┐
                  │ updateDraftStat()    │
                  │ (obsługa zmian)      │
                  └──────────────────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ + Zapisz mecz       │
                 └─────────────────────┘
                            │
                            ▼
                 ┌─────────────────────┐
                 │ saveMatch()         │
                 │ (walidacja danych)  │
                 └─────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
   goalLeft         goalHead           goalRight
   (konwersja)      (konwersja)        (konwersja)
        │                   │                   │
        └───────────────────┼───────────────────┘
                            │
                            ▼
              ┌────────────────────────────┐
              │ MatchPlayerStat array      │
              │ {                          │
              │   athleteId: 1,            │
              │   goals: 2,                │
              │   goalsLeftFoot: 1,     ✨ │
              │   goalsHead: 0,         ✨ │
              │   goalsRightFoot: 1,    ✨ │
              │   assists: 1,              │
              │   ...                      │
              │ }                          │
              └────────────────────────────┘
                            │
                            ▼
              ┌────────────────────────────┐
              │ setMatches(matches array)  │
              └────────────────────────────┘
                            │
                            ▼
              ┌────────────────────────────┐
              │ useEffect -> Supabase      │
              │ app_state.upsert({         │
              │   id: athlete_tracker_main │
              │   payload: {               │
              │     matches: [...]       ✨ │
              │   }                        │
              │ })                        │
              └────────────────────────────┘
                            │
                            ▼
                        ☁️ CHMURA
              (Supabase - athlete_tracker_main)
                            │
                            ▼
              ┌────────────────────────────┐
              │  PROFIL ZAWODNIKA          │
              │  (Zakładka Zawodnicy)      │
              └────────────────────────────┘
                            │
                            ▼
              ┌────────────────────────────┐
              │ getPlayerGoalsByBody()     │
              │ (sumowanie bramek)         │
              │ • leftFoot = suma BR.L   ✨│
              │ • head = suma BR.G       ✨│
              │ • rightFoot = suma BR.P  ✨│
              └────────────────────────────┘
                            │
        ┌───────────────────┼───────────────────┐
        ▼                   ▼                   ▼
    Kafelek 1          Kafelek 2           Kafelek 3
   (Lewa noga)        (Głowa)          (Prawa noga)
       5                  2                   1
      🟢                  🟡                  🟢
```

---

## 5. Linie kodu - Gdzie szukać zmian

| Funkcjonalność | Plik | Linia | Opis |
|---|---|---|---|
| Typ matchDraftStats | App.tsx | ~2160 | Dodane 3 nowe pola |
| Funkcja updateDraftStat | App.tsx | ~2270 | Obsługa nowych pól |
| Nagłówki tabeli meczów | App.tsx | ~6750 | BR.L, BR.G, BR.P |
| Input'y dla bramek | App.tsx | ~6900 | 3 nowe pola edycji |
| Logika saveMatch() | App.tsx | ~2310 | Konwersja i zapis |
| Panel profilu (nowy) | App.tsx | ~7590 | Sekcja statystyk |

---

## 6. Testy - Co zaobserwować

```
✓ Mecz #1: Jan Kowalski (napastnik)
  - BR. = 3
  - BR.L = 2
  - BR.G = 1
  - BR.P = 0
  
  Wynik: W profilu zawodnika po 1 meczu:
  Lewa noga: 2  Głowa: 1  Prawa noga: 0

✓ Mecz #2: Jan Kowalski
  - BR. = 2
  - BR.L = 1
  - BR.G = 1
  - BR.P = 0
  
  Wynik: W profilu zawodnika po 2 meczach:
  Lewa noga: 3  Głowa: 2  Prawa noga: 0

✓ Dane w Supabase:
  - Tabela: app_state
  - Wiersz: athlete_tracker_main
  - Payload.matches zawiera playerStats z goalsLeftFoot, goalsHead, goalsRightFoot
```

---

## 7. Bezpieczeństwo

✅ **Dane Athlete Tracker** - wyodrębnione  
✅ **Klucz Supabase** - `athlete_tracker_main` (inny niż Rudzik Football)  
✅ **Tabela** - `app_state` (wspólna, ale różne wiersze)  
✅ **Synchronizacja** - automatyczna (useEffect z zależnościami)  
✅ **Offline** - dane lokalne safe (zapis przy powrocie do sieci)  

