import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { createClient } from '@supabase/supabase-js'

const SUPABASE_URL = 'https://huasjbtenfshqdxchdyk.supabase.co'
const SUPABASE_ANON_KEY = 'sb_publishable_E8Is3JbZ4BKyCihsw7bN3Q_i-khu8jH'
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
const CLOUD_ROW_ID = 'athlete_tracker_main'

type Athlete = {
  id: number
  name: string
  position: string
  pin?: string
  avatar?: string
  jerseyNumber?: string
}

type SportTest = {
  id: number
  name: string
  unit: string
  direction: 'higher' | 'lower'
  type: 'single' | 'bilateral'
  teamNorm?: number
  category?: 'physical' | 'technical'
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

type MatchPlayerStat = {
  athleteId: number
  goals: number
  assists: number
  goalsLeftFoot?: number
  goalsRightFoot?: number
  goalsHead?: number
  cleanSheet?: boolean
  engagement?: number
  gameRating?: number
  fatigue?: number
  playerNote?: string
  coachMatchGameRating?: number
  coachMatchEngagementRating?: number
  coachMatchBeyondScaleBonus?: number
  coachMatchPlayerNote?: string
  minutesPlayed?: number
  mvpPlayerVotes?: number
  mvpCoachVotes?: number
}

type HallFormation = '1-2-1-1' | '1-1-2-1' | '1-2-2' | '1-3-1'

type HallLineup = {
  formation: HallFormation
  goalkeeper: number
  fieldPlayers: number[]
}

type MatchRecord = {
  id: number
  date: string
  opponent: string
  result: string
  coachPrivateNote?: string
  playerStats: MatchPlayerStat[]
  matchType?: 'ligowy' | 'sparing' | 'turniej'
  tournamentType?: 'trawa' | 'hala'
  hallLineup?: HallLineup
}

type MatchRankingRow = {
  athleteId: number
  athleteName: string
  position: string
  avatar?: string
  matches: number
  goals: number
  assists: number
  cleanSheets: number
  points: number
  perMatch: number
  avgEngagement: number | null
  avgFatigue: number | null
  place: number
}

type TrainingPlayerAttendance = {
  athleteId: number
  present: boolean
  coachEngagement?: number
}

type TrainingNote = {
  id: number
  date: string
  title: string
  introPart?: string
  mainPart?: string
  closingPart?: string
  descriptivePlan?: string
  images?: string[]
  rating: number
  comment?: string
  attendance?: TrainingPlayerAttendance[]
}

type PlayerTrainingWeekSurvey = {
  id: string
  athleteId: number
  weekStart: string
  weekEnd: string
  engagement: number
  note?: string
  submittedAt: string
}

type ChallengeEntry = {
  athleteId: number
  value?: number
  completed: boolean
  proofImage?: string
  note?: string
  submittedAt: string
}

type Challenge = {
  id: number
  title: string
  description?: string
  startDate: string
  endDate: string
  mode: 'metric' | 'completion'
  unit?: string
  direction?: 'higher' | 'lower'
  requirePhoto: boolean
  active: boolean
  entries: ChallengeEntry[]
}

type WeeklyPlayerRating = {
  athleteId: number
  plannedSessions: number
  attendedSessions: number
  gameScore?: number
  engagementScore?: number
  beyondScaleBonus?: number
  coachAdjustment: number
  finalRating: number
  displayRating?: number
  breakdown: {
    base: number
    attendancePts: number
    matchPts: number
    challengePts: number
    surveyPts: number
    coachPts: number
  }
  privateFeedback?: string
}

type WeeklyRatingRecord = {
  id: number
  weekStart: string
  weekEnd: string
  label: string
  plannedSessions: number
  groupAverage: number
  entries: WeeklyPlayerRating[]
  updatedAt: string
}

type GymExerciseEntry = {
  id: number
  name: string
  setsReps: string
  weight: number
  note?: string
}

type GymWorkout = {
  id: number
  date: string
  title: string
  notes?: string
  exercises: GymExerciseEntry[]
}

type GymGoal = {
  id: number
  exerciseName: string
  targetWeight: number
}

type IndividualNorms = Record<string, number>

type AsymmetrySettings = {
  greenMax: number
  yellowMax: number
}

type RankingRow = {
  athleteId: number
  athleteName: string
  avatar?: string
  value: number
  place: number
  gap: number | null
  proofImage?: string
  note?: string
}

type PlayerTestSummary =
  | {
      kind: 'single'
      test: SportTest
      latestDate: string
      bestValue: number | null
      place: number | null
      totalParticipants: number
      gapToAhead: number | null
    }
  | {
      kind: 'bilateral'
      test: SportTest
      latestDate: string
      leftBest: number | null
      rightBest: number | null
      asymmetryBest: number | null
      leftPlace: number | null
      rightPlace: number | null
      asymPlace: number | null
      totalParticipants: number
    }

type AnalyticsSection = 'matches' | 'physical' | 'technical' | 'gym' | 'trainings' | null

const DEFAULT_ASYMMETRY_SETTINGS: AsymmetrySettings = {
  greenMax: 10,
  yellowMax: 15
}

const DEFAULT_COACH_PIN = '1234'

const positions = ['Bramkarz', 'Obrońca', 'Pomocnik', 'Napastnik']

const avatars = ['⚽', '🧤', '🧑‍🦰', '👨‍🦱', '👨‍🦲', '👨‍🦳', '🧔', '👨', '👨‍💼', '👨‍🎓', '👨‍🏫', '👨‍⚕️', '👨‍🍳', '👨‍🚒', '👨‍🚔', '👨‍💻', '👨‍🎨', '🤸', '⛹️', '🏃', '🚴', '🤾', '🏋️']

const menu = [
  'Dashboard',
  'Zawodnicy',
  'Rating zawodników',
  'Analityka',
  'Mecze',
  'Wyzwania',
  'Treningi',
  'Testy sportowe',
  'Siłownia',
  'Ustawienia'
]

const menuIcons: Record<string, string> = {
  Dashboard: '◈',
  Zawodnicy: '♙',
  'Rating zawodników': '⭐',
  Analityka: '▥',
  Mecze: '🏆',
  Wyzwania: '🔥',
  Treningi: '⚽',
  'Testy sportowe': '◉',
  Siłownia: '✚',
  Ustawienia: '⚙'
}

function generateAthletePin(seed: number): string {
  const num = ((seed * 9301 + 49297) % 9000) + 1000
  return String(Math.floor(num))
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
  return Number(value.toFixed(2)).toString()
}

function getDifference(value: number, norm: number, direction: 'higher' | 'lower') {
  return direction === 'higher' ? norm - value : value - norm
}

function normalizeExerciseName(name: string) {
  return name.trim().toLowerCase()
}

function getRatingBadgeStyle(rating: number) {
  if (rating >= 8.5) {
    return {
      bg: '#13315c',
      border: '#38bdf8',
      color: '#7dd3fc',
      label: 'TOP FORMA'
    }
  }
  if (rating >= 7.0) {
    return {
      bg: '#13362b',
      border: '#21634b',
      color: '#86efac',
      label: 'DOBRA FORMA'
    }
  }
  if (rating >= 5.5) {
    return {
      bg: '#3d2e14',
      border: '#75561e',
      color: '#fcd34d',
      label: 'PRZECIĘTNY'
    }
  }
  return {
    bg: '#48232c',
    border: '#783743',
    color: '#fecaca',
    label: 'DO POPRAWY'
  }
}

function getTrainingRatingStyle(rating: number) {
  if (rating >= 8) {
    return {
      bg: '#13362b',
      border: '#21634b',
      color: '#86efac',
      label: 'Bardzo dobry'
    }
  }
  if (rating >= 5) {
    return {
      bg: '#3d2e14',
      border: '#75561e',
      color: '#fcd34d',
      label: 'Przeciętny / OK'
    }
  }
  return {
    bg: '#48232c',
    border: '#783743',
    color: '#fecaca',
    label: 'Do poprawy'
  }
}

function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const maxWidth = 950
        const scale = img.width > maxWidth ? maxWidth / img.width : 1
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * scale)
        canvas.height = Math.round(img.height * scale)
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(reader.result as string)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.75))
      }
      img.onerror = () => reject(new Error('Nie udało się wczytać obrazu.'))
      img.src = reader.result as string
    }
    reader.onerror = () => reject(new Error('Błąd odczytu pliku.'))
    reader.readAsDataURL(file)
  })
}

function getCurrentMondayDate(): string {
  const now = new Date()
  const day = now.getDay()
  const diff = now.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(now.setDate(diff))
  return monday.toLocaleDateString('en-CA')
}

function getCurrentSundayDate(): string {
  const mondayStr = getCurrentMondayDate()
  const d = new Date(mondayStr)
  d.setDate(d.getDate() + 6)
  return d.toLocaleDateString('en-CA')
}

function getWeekRangeForDate(dateStr: string): { weekStart: string; weekEnd: string } {
  const parsed = new Date(`${dateStr}T12:00:00`)
  if (Number.isNaN(parsed.getTime())) {
    return { weekStart: getCurrentMondayDate(), weekEnd: getCurrentSundayDate() }
  }
  const day = parsed.getDay()
  const diffToMonday = parsed.getDate() - day + (day === 0 ? -6 : 1)
  const monday = new Date(parsed)
  monday.setDate(diffToMonday)
  const sunday = new Date(monday)
  sunday.setDate(monday.getDate() + 6)
  return {
    weekStart: monday.toLocaleDateString('en-CA'),
    weekEnd: sunday.toLocaleDateString('en-CA')
  }
}

function App() {
  const [active, setActive] = useState('Dashboard')

  const [cloudStatus, setCloudStatus] = useState<'loading' | 'synced' | 'saving' | 'error'>('loading')
  const [cloudErrorMsg, setCloudErrorMsg] = useState<string>('')
  const isInitialCloudLoadDone = useRef(false)
  const skipNextCloudPush = useRef(false)

  const [coachPin, setCoachPin] = useState<string>(() =>
    readStorage('athlete-tracker-coach-pin', DEFAULT_COACH_PIN)
  )
  const [coachAuthenticated, setCoachAuthenticated] = useState<boolean>(false)
  const [roleGateStep, setRoleGateStep] = useState<'select' | 'coach-pin'>('select')
  const [gateCoachPinInput, setGateCoachPinInput] = useState<string>('')
  const [gateCoachPinError, setGateCoachPinError] = useState<string>('')

  const [pinModalOpen, setPinModalOpen] = useState<boolean>(false)
  const [pinAttemptInput, setPinAttemptInput] = useState<string>('')
  const [pinError, setPinError] = useState<string>('')

  const [athletes, setAthletes] = useState<Athlete[]>(() =>
    readStorage<Athlete[]>('athlete-tracker-athletes', []).map((a, idx) => ({
      ...a,
      pin: a.pin ?? generateAthletePin(a.id + idx)
    }))
  )

  const [tests, setTests] = useState<SportTest[]>(() =>
    readStorage<SportTest[]>('athlete-tracker-tests', []).map(test => ({
      ...test,
      category: test.category ?? 'physical'
    }))
  )

  const [measurements, setMeasurements] = useState<Measurement[]>(() =>
    readStorage('athlete-tracker-measurements', [])
  )

  const [matches, setMatches] = useState<MatchRecord[]>(() =>
    readStorage('athlete-tracker-matches', [])
  )

  const [challenges, setChallenges] = useState<Challenge[]>(() =>
    readStorage('athlete-tracker-challenges', [])
  )

  const [trainingNotes, setTrainingNotes] = useState<TrainingNote[]>(() =>
    readStorage('athlete-tracker-trainings', [])
  )

  const [playerTrainingSurveys, setPlayerTrainingSurveys] = useState<PlayerTrainingWeekSurvey[]>(() =>
    readStorage('athlete-tracker-player-training-surveys', [])
  )

  const [weeklyRatings, setWeeklyRatings] = useState<WeeklyRatingRecord[]>(() =>
    readStorage('athlete-tracker-weekly-ratings', [])
  )

  const [previewImage, setPreviewImage] = useState<string | null>(null)

  const [coachBodyweight, setCoachBodyweight] = useState<number>(() =>
    readStorage('athlete-tracker-coach-bw', 80)
  )
  const [gymWorkouts, setGymWorkouts] = useState<GymWorkout[]>(() =>
    readStorage('athlete-tracker-gym-workouts', [])
  )
  const [gymGoals, setGymGoals] = useState<GymGoal[]>(() =>
    readStorage('athlete-tracker-gym-goals', [])
  )

  const [individualNorms, setIndividualNorms] = useState<IndividualNorms>(() =>
    readStorage('athlete-tracker-individual-norms', {})
  )

  const [asymmetrySettings, setAsymmetrySettings] = useState<AsymmetrySettings>(() => {
    const saved = readStorage<AsymmetrySettings>(
      'athlete-tracker-asymmetry-settings',
      DEFAULT_ASYMMETRY_SETTINGS
    )

    if (
      !Number.isFinite(saved.greenMax) ||
      !Number.isFinite(saved.yellowMax) ||
      saved.greenMax < 0 ||
      saved.yellowMax <= saved.greenMax ||
      saved.yellowMax > 100
    ) {
      return DEFAULT_ASYMMETRY_SETTINGS
    }

    return saved
  })

  const [surveyMode, setSurveyMode] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.has('ankieta') || params.has('wyzwanie') || params.has('zawodnik') || params.has('rating')
  })
  const [playerPortalTab, setPlayerPortalTab] = useState<'match' | 'trainingWeek' | 'challenge' | 'rating' | 'tests'>(() => {
    const params = new URLSearchParams(window.location.search)
    if (params.has('wyzwanie')) return 'challenge'
    if (params.has('rating')) return 'rating'
    return 'match'
  })

  const [portalLoginAthleteId, setPortalLoginAthleteId] = useState<string>('')
  const [portalLoginPinInput, setPortalLoginPinInput] = useState<string>('')
  const [loggedInAthleteId, setLoggedInAthleteId] = useState<number | null>(null)
  const [portalLoginError, setPortalLoginError] = useState<string>('')

  const [surveyMatchId, setSurveyMatchId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('ankieta') ?? ''
  })
  const [surveyGameRating, setSurveyGameRating] = useState<number>(7)
  const [surveyEngagement, setSurveyEngagement] = useState<number>(8)
  const [surveyFatigue, setSurveyFatigue] = useState<number>(7)
  const [surveyPlayerNote, setSurveyPlayerNote] = useState<string>('')
  const [surveySubmittedBanner, setSurveySubmittedBanner] = useState<string | null>(null)

  const [playerTrainWeekStart, setPlayerTrainWeekStart] = useState<string>(getCurrentMondayDate)
  const [playerTrainWeekEng, setPlayerTrainWeekEng] = useState<number>(8)
  const [playerTrainWeekNote, setPlayerTrainWeekNote] = useState<string>('')

  const [playerChallengeId, setPlayerChallengeId] = useState<string>(() => {
    const params = new URLSearchParams(window.location.search)
    return params.get('wyzwanie') ?? ''
  })
  const [playerChallengeValue, setPlayerChallengeValue] = useState<string>('')
  const [playerChallengeCompleted, setPlayerChallengeCompleted] = useState<boolean>(true)
  const [playerChallengePhoto, setPlayerChallengePhoto] = useState<string | undefined>(undefined)
  const [playerChallengeNote, setPlayerChallengeNote] = useState<string>('')

  const [weekStartInput, setWeekStartInput] = useState<string>(getCurrentMondayDate)
  const [weekEndInput, setWeekEndInput] = useState<string>(getCurrentSundayDate)
  const [weekManualPlannedSessions, setWeekManualPlannedSessions] = useState<number | null>(null)
  const [weekLabelInput, setWeekLabelInput] = useState<string>('')
  const [weekDraftAttended, setWeekDraftAttended] = useState<Record<number, number>>({})
  const [weekDraftGameScore, setWeekDraftGameScore] = useState<Record<number, number>>({})
  const [weekDraftEngagementScore, setWeekDraftEngagementScore] = useState<Record<number, number>>({})
  const [weekDraftBeyondBonus, setWeekDraftBeyondBonus] = useState<Record<number, number>>({})
  const [weekDraftCoachAdj, setWeekDraftCoachAdj] = useState<Record<number, number>>({})
  const [weekDraftFeedback, setWeekDraftFeedback] = useState<Record<number, string>>({})

  const [chTitle, setChTitle] = useState('')
  const [chDescription, setChDescription] = useState('')
  const [chStartDate, setChStartDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [chEndDate, setChEndDate] = useState(() => {
    const d = new Date()
    d.setDate(d.getDate() + 7)
    return d.toLocaleDateString('en-CA')
  })
  const [chMode, setChMode] = useState<'metric' | 'completion'>('metric')
  const [chUnit, setChUnit] = useState('min')
  const [chDirection, setChDirection] = useState<'higher' | 'lower'>('lower')
  const [chRequirePhoto, setChRequirePhoto] = useState<boolean>(true)

  const [coachChEntryAthleteId, setCoachChEntryAthleteId] = useState<Record<number, string>>({})
  const [coachChEntryValue, setCoachChEntryValue] = useState<Record<number, string>>({})

  const [name, setName] = useState('')
  const [position, setPosition] = useState('Napastnik')
  const [avatar, setAvatar] = useState('⚽')
  const [athletePinInput, setAthletePinInput] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [selectedAthlete, setSelectedAthlete] = useState<Athlete | null>(null)
  
  const [editingAthleteProfile, setEditingAthleteProfile] = useState(false)
  const [editingAthleteName, setEditingAthleteName] = useState('')
  const [editingAthletePin, setEditingAthletePin] = useState('')

  const [editingPlayerProfile, setEditingPlayerProfile] = useState(false)
  const [editingPlayerName, setEditingPlayerName] = useState('')
  const [editingPlayerPin, setEditingPlayerPin] = useState('')

  const [testName, setTestName] = useState('')
  const [testUnit, setTestUnit] = useState('')
  const [testDirection, setTestDirection] = useState<'higher' | 'lower'>('higher')
  const [testType, setTestType] = useState<'single' | 'bilateral'>('single')
  const [testTeamNorm, setTestTeamNorm] = useState('')
  const [editingTestId, setEditingTestId] = useState<number | null>(null)

  const [testCategoryView, setTestCategoryView] =
    useState<'physical' | 'technical' | null>(null)

  const [analyticsSection, setAnalyticsSection] =
    useState<AnalyticsSection>(null)

  const [measurementTestId, setMeasurementTestId] = useState('')
  const [measurementDate, setMeasurementDate] = useState(
    new Date().toLocaleDateString('en-CA')
  )
  const [attemptsInput, setAttemptsInput] = useState('')
  const [leftAttemptsInput, setLeftAttemptsInput] = useState('')
  const [rightAttemptsInput, setRightAttemptsInput] = useState('')

  const [matchDate, setMatchDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [matchOpponent, setMatchOpponent] = useState('')
  const [matchResult, setMatchResult] = useState('')
  const [matchCoachNote, setMatchCoachNote] = useState('')
  const [matchType, setMatchType] = useState<'ligowy' | 'sparing' | 'turniej'>('ligowy')
  const [tournamentType, setTournamentType] = useState<'trawa' | 'hala'>('trawa')
  const [matchTypeFilter, setMatchTypeFilter] = useState<'wszystkie' | 'ligowy' | 'sparing' | 'turniej'>('wszystkie')
  const [tournamentTypeFilter, setTournamentTypeFilter] = useState<'wszystkie' | 'trawa' | 'hala'>('wszystkie')
  const [hallFormation, setHallFormation] = useState<HallFormation>('1-2-1-1')
  const [hallGoalkeeper, setHallGoalkeeper] = useState<number | null>(null)
  const [hallFieldPlayers, setHallFieldPlayers] = useState<number[]>([])
  // const [selectedAthleteForStats, setSelectedAthleteForStats] = useState<number | null>(null)
  const [hallMinutesPlayed, setHallMinutesPlayed] = useState<Record<number, number>>({})
  const [hallMVPVotes, setHallMVPVotes] = useState<Record<number, { player: number; coach: number }>>({})
  const [hallScorebordModalOpen, setHallScorebordModalOpen] = useState<{ matchId: number; athleteId: number } | null>(null)
  const [hallScoreboardDraft, setHallScoreboardDraft] = useState<{
    goalsLeft: string
    goalsRight: string
    goalsHead: string
    assists: string
    minutes: string
    cleanSheet: boolean
    coachMVP: string
    coachNote: string
  }>({
    goalsLeft: '',
    goalsRight: '',
    goalsHead: '',
    assists: '',
    minutes: '',
    cleanSheet: false,
    coachMVP: '',
    coachNote: ''
  })
  const [matchDraftStats, setMatchDraftStats] = useState<
    Record<
      number,
      {
        played: boolean
        goals: string
        assists: string
        goalsLeftFoot: string
        goalsRightFoot: string
        goalsHead: string
        cleanSheet: boolean
        coachGame: string
        coachEngagement: string
        beyondBonus: string
        coachPlayerNote: string
      }
    >
  >({})

  const [editingMatchNoteId, setEditingMatchNoteId] = useState<number | null>(null)
  const [editingMatchNoteText, setEditingMatchNoteText] = useState<string>('')
  const [editingPlayerMatchNoteKey, setEditingPlayerMatchNoteKey] = useState<string | null>(null)
  const [editingPlayerMatchNoteText, setEditingPlayerMatchNoteText] = useState<string>('')

  const [trainingDate, setTrainingDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [trainingTitle, setTrainingTitle] = useState('')
  const [trainingIntro, setTrainingIntro] = useState('')
  const [trainingMain, setTrainingMain] = useState('')
  const [trainingClosing, setTrainingClosing] = useState('')
  const [trainingDescriptive, setTrainingDescriptive] = useState('')
  const [trainingImages, setTrainingImages] = useState<string[]>([])
  const [trainingRating, setTrainingRating] = useState<number>(8)
  const [trainingComment, setTrainingComment] = useState('')
  const [editingTrainingId, setEditingTrainingId] = useState<number | null>(null)
  const [trainingDraftAttendance, setTrainingDraftAttendance] = useState<
    Record<number, { present: boolean; coachEngagement: number }>
  >({})

  const [goalExerciseInput, setGoalExerciseInput] = useState('')
  const [goalTargetInput, setGoalTargetInput] = useState('')
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null)

  const [workoutDate, setWorkoutDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [workoutTitle, setWorkoutTitle] = useState('Trening A')
  const [workoutNotes, setWorkoutNotes] = useState('')
  const [draftExercises, setDraftExercises] = useState<GymExerciseEntry[]>([])

  const [exNameInput, setExNameInput] = useState('')
  const [exSetsRepsInput, setExSetsRepsInput] = useState('')
  const [exWeightInput, setExWeightInput] = useState('')
  const [exNoteInput, setExNoteInput] = useState('')

  function applyCloudPayload(parsed: Record<string, unknown>) {
    skipNextCloudPush.current = true
    if (Array.isArray(parsed.athletes)) {
      setAthletes(
        (parsed.athletes as Athlete[]).map((a, idx) => ({
          ...a,
          pin: a.pin ?? generateAthletePin(a.id + idx)
        }))
      )
    }
    if (Array.isArray(parsed.tests)) setTests(parsed.tests as SportTest[])
    if (Array.isArray(parsed.measurements)) setMeasurements(parsed.measurements as Measurement[])
    if (Array.isArray(parsed.matches)) setMatches(parsed.matches as MatchRecord[])
    if (Array.isArray(parsed.challenges)) setChallenges(parsed.challenges as Challenge[])
    if (Array.isArray(parsed.weeklyRatings)) setWeeklyRatings(parsed.weeklyRatings as WeeklyRatingRecord[])
    if (Array.isArray(parsed.trainingNotes)) setTrainingNotes(parsed.trainingNotes as TrainingNote[])
    if (Array.isArray(parsed.playerTrainingSurveys)) {
      setPlayerTrainingSurveys(parsed.playerTrainingSurveys as PlayerTrainingWeekSurvey[])
    }
    if (typeof parsed.coachBodyweight === 'number') setCoachBodyweight(parsed.coachBodyweight)
    if (Array.isArray(parsed.gymWorkouts)) setGymWorkouts(parsed.gymWorkouts as GymWorkout[])
    if (Array.isArray(parsed.gymGoals)) setGymGoals(parsed.gymGoals as GymGoal[])
    if (parsed.individualNorms && typeof parsed.individualNorms === 'object') {
      setIndividualNorms(parsed.individualNorms as IndividualNorms)
    }
    if (parsed.asymmetrySettings && typeof parsed.asymmetrySettings === 'object') {
      setAsymmetrySettings(parsed.asymmetrySettings as AsymmetrySettings)
    }
    if (typeof parsed.coachPin === 'string' && parsed.coachPin.trim()) {
      setCoachPin(parsed.coachPin.trim())
    }
  }

  async function pullFromCloud(silent = false) {
    // If 'app_state' table doesn't exist in Supabase, create it with this SQL query in Supabase SQL editor:
    // CREATE TABLE IF NOT EXISTS app_state (
    //   id TEXT PRIMARY KEY,
    //   payload JSONB NOT NULL,
    //   updated_at TIMESTAMP DEFAULT NOW()
    // );
    // ALTER TABLE app_state ENABLE ROW LEVEL SECURITY;
    // CREATE POLICY "Allow public access" ON app_state FOR ALL USING (true) WITH CHECK (true);
    
    if (!silent) setCloudStatus('loading')
    try {
      const { data, error } = await supabase
        .from('app_state')
        .select('payload')
        .eq('id', CLOUD_ROW_ID)
        .maybeSingle()

      if (error) {
        // Check if error is due to table not existing or RLS policy
        if (error.message.includes('relation') || error.message.includes('permission')) {
          // Table doesn't exist or access denied - work offline
          setCloudStatus('synced')
          setCloudErrorMsg('')
          isInitialCloudLoadDone.current = true
          return
        }
        setCloudStatus('error')
        setCloudErrorMsg(error.message)
        isInitialCloudLoadDone.current = true
        return
      }

      if (data && data.payload && typeof data.payload === 'object') {
        applyCloudPayload(data.payload as Record<string, unknown>)
      }
      isInitialCloudLoadDone.current = true
      setCloudStatus('synced')
      setCloudErrorMsg('')
    } catch (err) {
      // Network error or connection issue - work offline
      setCloudStatus('synced')
      setCloudErrorMsg('')
      isInitialCloudLoadDone.current = true
    }
  }

  useEffect(() => {
    pullFromCloud()

    const channel = supabase
      .channel('app_state_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'app_state',
          filter: `id=eq.${CLOUD_ROW_ID}`
        },
        payload => {
          const nextRow = payload.new as { payload?: Record<string, unknown> } | undefined
          if (nextRow?.payload && typeof nextRow.payload === 'object') {
            applyCloudPayload(nextRow.payload)
            setCloudStatus('synced')
            setCloudErrorMsg('')
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-coach-pin', JSON.stringify(coachPin))
  }, [coachPin])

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
    localStorage.setItem('athlete-tracker-matches', JSON.stringify(matches))
  }, [matches])

  useEffect(() => {
    try {
      localStorage.setItem('athlete-tracker-challenges', JSON.stringify(challenges))
    } catch {
      // ignore local storage quota
    }
  }, [challenges])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-weekly-ratings', JSON.stringify(weeklyRatings))
  }, [weeklyRatings])

  useEffect(() => {
    try {
      localStorage.setItem('athlete-tracker-trainings', JSON.stringify(trainingNotes))
    } catch {
      // ignore local storage quota
    }
  }, [trainingNotes])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-player-training-surveys', JSON.stringify(playerTrainingSurveys))
  }, [playerTrainingSurveys])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-coach-bw', JSON.stringify(coachBodyweight))
  }, [coachBodyweight])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-gym-workouts', JSON.stringify(gymWorkouts))
  }, [gymWorkouts])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-gym-goals', JSON.stringify(gymGoals))
  }, [gymGoals])

  useEffect(() => {
    localStorage.setItem('athlete-tracker-individual-norms', JSON.stringify(individualNorms))
  }, [individualNorms])

  useEffect(() => {
    localStorage.setItem(
      'athlete-tracker-asymmetry-settings',
      JSON.stringify(asymmetrySettings)
    )
  }, [asymmetrySettings])

  useEffect(() => {
    if (!isInitialCloudLoadDone.current) return
    if (skipNextCloudPush.current) {
      skipNextCloudPush.current = false
      return
    }

    setCloudStatus('saving')
    const timer = window.setTimeout(async () => {
      try {
        const payload = {
          version: 7,
          updatedAt: new Date().toISOString(),
          athletes,
          tests,
          measurements,
          matches,
          challenges,
          weeklyRatings,
          trainingNotes,
          playerTrainingSurveys,
          coachBodyweight,
          gymWorkouts,
          gymGoals,
          individualNorms,
          asymmetrySettings,
          coachPin
        }

        const { error } = await supabase.from('app_state').upsert({
          id: CLOUD_ROW_ID,
          payload,
          updated_at: new Date().toISOString()
        })

        if (error) {
          // Check if error is due to table not existing or RLS policy
          if (error.message.includes('relation') || error.message.includes('permission')) {
            // Table doesn't exist or access denied - work offline but don't show error
            setCloudStatus('synced')
            setCloudErrorMsg('')
            return
          }
          setCloudStatus('error')
          setCloudErrorMsg(error.message)
        } else {
          setCloudStatus('synced')
          setCloudErrorMsg('')
        }
      } catch (err) {
        // Network error - work offline but keep data safe
        setCloudStatus('synced')
        setCloudErrorMsg('')
      }
    }, 600)

    return () => window.clearTimeout(timer)
  }, [
    athletes,
    tests,
    measurements,
    matches,
    challenges,
    weeklyRatings,
    trainingNotes,
    playerTrainingSurveys,
    coachBodyweight,
    gymWorkouts,
    gymGoals,
    individualNorms,
    asymmetrySettings,
    coachPin
  ])

  // Automatyczne wyliczanie obecności i średniego zaangażowania z zakładki Treningi dla wybranego tygodnia
  function getAutoTrainingWeekStats(athleteId: number, wStart: string, wEnd: string) {
    const weekSessions = trainingNotes.filter(t => t.date >= wStart && t.date <= wEnd)
    const sessionsWithAttendance = weekSessions.filter(
      t => Array.isArray(t.attendance) && t.attendance.length > 0
    )

    if (sessionsWithAttendance.length === 0) {
      return {
        hasAutoData: false,
        autoPlanned: 0,
        autoAttended: 0,
        autoAvgCoachEngagement: null as number | null
      }
    }

    let attendedCount = 0
    const engScores: number[] = []

    sessionsWithAttendance.forEach(session => {
      const rec = session.attendance?.find(a => a.athleteId === athleteId)
      if (rec?.present) {
        attendedCount += 1
        if (typeof rec.coachEngagement === 'number' && Number.isFinite(rec.coachEngagement)) {
          engScores.push(rec.coachEngagement)
        }
      }
    })

    const avgEng =
      engScores.length > 0
        ? Math.round(engScores.reduce((a, b) => a + b, 0) / engScores.length)
        : null

    return {
      hasAutoData: true,
      autoPlanned: sessionsWithAttendance.length,
      autoAttended: attendedCount,
      autoAvgCoachEngagement: avgEng
    }
  }

  const weekTrainingSessionsCount = trainingNotes.filter(
    t =>
      t.date >= weekStartInput &&
      t.date <= weekEndInput &&
      Array.isArray(t.attendance) &&
      t.attendance.length > 0
  ).length

  const effectiveWeekPlannedSessions =
    weekManualPlannedSessions !== null
      ? weekManualPlannedSessions
      : weekTrainingSessionsCount > 0
        ? weekTrainingSessionsCount
        : 3

  function setAthleteAttendedSessions(athleteId: number, value: number) {
    const clamped = Math.max(0, Math.min(effectiveWeekPlannedSessions, Math.floor(value)))
    setWeekDraftAttended(prev => ({
      ...prev,
      [athleteId]: clamped
    }))
  }

  function incrementAllAthletesAttendance(delta: number) {
    setWeekDraftAttended(prev => {
      const next = { ...prev }
      athletes.forEach(a => {
        const auto = getAutoTrainingWeekStats(a.id, weekStartInput, weekEndInput)
        const baseVal =
          prev[a.id] !== undefined
            ? prev[a.id]
            : auto.hasAutoData
              ? auto.autoAttended
              : 0
        const currentVal = Math.min(baseVal, effectiveWeekPlannedSessions)
        next[a.id] = Math.max(0, Math.min(effectiveWeekPlannedSessions, currentVal + delta))
      })
      return next
    })
  }

  function setAllAthletesFullAttendance() {
    setWeekDraftAttended(() => {
      const next: Record<number, number> = {}
      athletes.forEach(a => {
        next[a.id] = effectiveWeekPlannedSessions
      })
      return next
    })
  }

  function getPlayerGoalsByBody(athleteId: number) {
    const stats = matches.flatMap(m =>
      m.playerStats.filter(ps => ps.athleteId === athleteId)
    )
    return {
      leftFoot: stats.reduce((sum, s) => sum + (s.goalsLeftFoot ?? 0), 0),
      rightFoot: stats.reduce((sum, s) => sum + (s.goalsRightFoot ?? 0), 0),
      head: stats.reduce((sum, s) => sum + (s.goalsHead ?? 0), 0)
    }
  }

  function calculateLiveWeeklyRating(
    athlete: Athlete,
    wStart: string,
    wEnd: string
  ): WeeklyPlayerRating {
    const base = 5.0

    const autoStats = getAutoTrainingWeekStats(athlete.id, wStart, wEnd)
    const planned = Math.max(1, Math.floor(effectiveWeekPlannedSessions) || 1)
    const rawAttended =
      weekDraftAttended[athlete.id] !== undefined
        ? weekDraftAttended[athlete.id]
        : autoStats.hasAutoData
          ? autoStats.autoAttended
          : 0
    const attended = Math.max(0, Math.min(planned, rawAttended))
    const ratio = attended / planned
    const attendancePts = Number((-0.8 + ratio * 1.7).toFixed(2))

    const isDefenderOrGk = athlete.position === 'Bramkarz' || athlete.position === 'Obrońca'
    let matchPts = 0
    let matchBeyondSum = 0

    matches.forEach(m => {
      if (m.date >= wStart && m.date <= wEnd) {
        const stat = m.playerStats.find(ps => ps.athleteId === athlete.id)
        if (stat) {
          matchPts += 0.15
          matchPts += stat.goals * (isDefenderOrGk ? 0.85 : 0.7)
          matchPts += stat.assists * (isDefenderOrGk ? 0.7 : 0.55)
          if (stat.cleanSheet) {
            matchPts += 0.7
          }
          if (typeof stat.coachMatchBeyondScaleBonus === 'number' && stat.coachMatchBeyondScaleBonus > 0) {
            matchBeyondSum += stat.coachMatchBeyondScaleBonus
          }
        }
      }
    })
    matchPts = Number(matchPts.toFixed(2))

    let challengePts = 0
    challenges.forEach(ch => {
      const overlapsWeek = ch.startDate <= wEnd && ch.endDate >= wStart
      if (!overlapsWeek) return

      const entry = ch.entries.find(e => e.athleteId === athlete.id)
      if (entry) {
        challengePts += 0.4
        if (ch.mode === 'metric') {
          const ranking = getChallengeRankingRows(ch)
          const row = ranking.find(r => r.athleteId === athlete.id)
          if (row && row.place <= 3) {
            challengePts += 0.25
          }
        }
      }
    })
    challengePts = Number(challengePts.toFixed(2))

    const gameScore = weekDraftGameScore[athlete.id] ?? 6
    const engagementScore =
      weekDraftEngagementScore[athlete.id] !== undefined
        ? weekDraftEngagementScore[athlete.id]
        : autoStats.autoAvgCoachEngagement !== null
          ? autoStats.autoAvgCoachEngagement
          : 7
    const combinedSkillEngAvg = (gameScore + engagementScore) / 2
    const surveyPts = Number(((combinedSkillEngAvg - 6) * 0.42).toFixed(2))

    const coachPts = Number((weekDraftCoachAdj[athlete.id] ?? 0).toFixed(1))

    const weekBeyondBonus = Number((weekDraftBeyondBonus[athlete.id] ?? 0).toFixed(1))
    const totalBeyondBonus = Number((weekBeyondBonus + matchBeyondSum).toFixed(1))

    const rawBeforeBonus = base + attendancePts + matchPts + challengePts + surveyPts + coachPts
    const baseClamped = Math.min(10, Math.max(1, rawBeforeBonus))
    const finalRating = Number(baseClamped.toFixed(1))
    const displayRating = Number(Math.max(1, baseClamped + totalBeyondBonus).toFixed(1))

    return {
      athleteId: athlete.id,
      plannedSessions: planned,
      attendedSessions: attended,
      gameScore,
      engagementScore,
      beyondScaleBonus: totalBeyondBonus,
      coachAdjustment: coachPts,
      finalRating,
      displayRating,
      breakdown: {
        base,
        attendancePts,
        matchPts,
        challengePts,
        surveyPts,
        coachPts
      },
      privateFeedback: (weekDraftFeedback[athlete.id] ?? '').trim() || undefined
    }
  }

  function getOverallPlayerRatings() {
    const rows = athletes
      .map(athlete => {
        const playerEntries = weeklyRatings
          .map(w => {
            const en = w.entries.find(e => e.athleteId === athlete.id)
            if (!en) return null
            const scoreForAvg =
              typeof en.displayRating === 'number'
                ? en.displayRating
                : Number((en.finalRating + (en.beyondScaleBonus ?? 0)).toFixed(1))
            return {
              ...en,
              scoreForAvg,
              weekStart: w.weekStart,
              label: w.label
            }
          })
          .filter((e): e is NonNullable<typeof e> => e !== null)

        if (playerEntries.length === 0) return null

        const avgRating = Number(
          (
            playerEntries.reduce((sum, e) => sum + e.scoreForAvg, 0) / playerEntries.length
          ).toFixed(1)
        )
        const bestRating = Math.max(...playerEntries.map(e => e.scoreForAvg))
        const totalAttended = playerEntries.reduce((sum, e) => sum + (e.attendedSessions ?? 0), 0)
        const totalPlanned = playerEntries.reduce((sum, e) => sum + (e.plannedSessions ?? 1), 0)
        const attendancePct = totalPlanned > 0 ? Math.round((totalAttended / totalPlanned) * 100) : 0
        const latestWeek = playerEntries[0]

        return {
          athleteId: athlete.id,
          athleteName: athlete.name,
          position: athlete.position,
          avatar: athlete.avatar ?? '⚽',
          weeksCount: playerEntries.length,
          overallRating: avgRating,
          lastWeekRating: latestWeek.scoreForAvg,
          lastWeekLabel: latestWeek.label,
          bestRating,
          totalAttended,
          totalPlanned,
          attendancePct
        }
      })
      .filter((r): r is NonNullable<typeof r> => r !== null)

    rows.sort(
      (a, b) =>
        b.overallRating - a.overallRating ||
        b.attendancePct - a.attendancePct ||
        a.athleteName.localeCompare(b.athleteName, 'pl')
    )

    const overallGroupAverage =
      rows.length > 0
        ? Number(
            (rows.reduce((sum, r) => sum + r.overallRating, 0) / rows.length).toFixed(1)
          )
        : null

    return {
      rows: rows.map((r, idx) => ({ ...r, place: idx + 1 })),
      overallGroupAverage
    }
  }

  function saveWeeklyRatingRecord() {
    if (!weekStartInput || !weekEndInput) {
      alert('Wybierz datę początku i końca tygodnia.')
      return
    }
    if (athletes.length === 0) {
      alert('Najpierw dodaj zawodników w zakładce Zawodnicy.')
      return
    }

    const entries = athletes.map(a =>
      calculateLiveWeeklyRating(a, weekStartInput, weekEndInput)
    )
    const groupAverage =
      entries.length > 0
        ? Number(
            (
              entries.reduce(
                (sum, item) => sum + (item.displayRating ?? item.finalRating),
                0
              ) / entries.length
            ).toFixed(2)
          )
        : 0

    const label =
      weekLabelInput.trim() || `Tydzień: ${weekStartInput} – ${weekEndInput}`

    setWeeklyRatings(current => {
      const filtered = current.filter(
        w => !(w.weekStart === weekStartInput && w.weekEnd === weekEndInput)
      )
      return [
        {
          id: Date.now(),
          weekStart: weekStartInput,
          weekEnd: weekEndInput,
          label,
          plannedSessions: effectiveWeekPlannedSessions,
          groupAverage,
          entries,
          updatedAt: new Date().toLocaleDateString('en-CA')
        },
        ...filtered
      ].sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    })

    alert(
      `Stan tygodnia zapisany! Średni Rating Grupy w tym tygodniu: ${groupAverage.toFixed(1)}.`
    )
  }

  function loadWeekIntoDraft(record: WeeklyRatingRecord) {
    setWeekStartInput(record.weekStart)
    setWeekEndInput(record.weekEnd)
    setWeekManualPlannedSessions(record.plannedSessions || 3)
    setWeekLabelInput(record.label)
    const attMap: Record<number, number> = {}
    const gameMap: Record<number, number> = {}
    const engMap: Record<number, number> = {}
    const bonusMap: Record<number, number> = {}
    const adjMap: Record<number, number> = {}
    const fbMap: Record<number, string> = {}

    record.entries.forEach(en => {
      attMap[en.athleteId] = en.attendedSessions ?? 0
      gameMap[en.athleteId] = en.gameScore ?? 6
      engMap[en.athleteId] = en.engagementScore ?? 7
      bonusMap[en.athleteId] = en.beyondScaleBonus ?? 0
      adjMap[en.athleteId] = en.coachAdjustment
      fbMap[en.athleteId] = en.privateFeedback ?? ''
    })

    setWeekDraftAttended(attMap)
    setWeekDraftGameScore(gameMap)
    setWeekDraftEngagementScore(engMap)
    setWeekDraftBeyondBonus(bonusMap)
    setWeekDraftCoachAdj(adjMap)
    setWeekDraftFeedback(fbMap)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deleteWeeklyRatingRecord(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć ten zapisany tydzień z historii ratingów?')) {
      setWeeklyRatings(current => current.filter(w => w.id !== id))
    }
  }

  function exportBackupFile() {
    const backupData = {
      version: 7,
      exportedAt: new Date().toISOString(),
      athletes,
      tests,
      measurements,
      matches,
      challenges,
      weeklyRatings,
      trainingNotes,
      playerTrainingSurveys,
      coachBodyweight,
      gymWorkouts,
      gymGoals,
      individualNorms,
      asymmetrySettings,
      coachPin
    }

    const blob = new Blob([JSON.stringify(backupData, null, 2)], {
      type: 'application/json'
    })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `athlete-tracker-kopia-${new Date().toLocaleDateString('en-CA')}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  function importBackupFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result))
        if (!parsed || typeof parsed !== 'object') {
          throw new Error('Nieprawidłowy format pliku.')
        }

        if (
          !window.confirm(
            'Wczytanie kopii zapasowej zastąpi obecne dane danymi z pliku i zsynchronizuje je z chmurą. Kontynuować?'
          )
        ) {
          return
        }

        if (Array.isArray(parsed.athletes)) {
          setAthletes(
            parsed.athletes.map((a: Athlete, idx: number) => ({
              ...a,
              pin: a.pin ?? generateAthletePin(a.id + idx)
            }))
          )
        }
        if (Array.isArray(parsed.tests)) setTests(parsed.tests)
        if (Array.isArray(parsed.measurements)) setMeasurements(parsed.measurements)
        if (Array.isArray(parsed.matches)) setMatches(parsed.matches)
        if (Array.isArray(parsed.challenges)) setChallenges(parsed.challenges)
        if (Array.isArray(parsed.weeklyRatings)) setWeeklyRatings(parsed.weeklyRatings)
        if (Array.isArray(parsed.trainingNotes)) setTrainingNotes(parsed.trainingNotes)
        if (Array.isArray(parsed.playerTrainingSurveys)) {
          setPlayerTrainingSurveys(parsed.playerTrainingSurveys)
        }
        if (typeof parsed.coachBodyweight === 'number') setCoachBodyweight(parsed.coachBodyweight)
        if (Array.isArray(parsed.gymWorkouts)) setGymWorkouts(parsed.gymWorkouts)
        if (Array.isArray(parsed.gymGoals)) setGymGoals(parsed.gymGoals)
        if (parsed.individualNorms && typeof parsed.individualNorms === 'object') {
          setIndividualNorms(parsed.individualNorms)
        }
        if (parsed.asymmetrySettings && typeof parsed.asymmetrySettings === 'object') {
          setAsymmetrySettings(parsed.asymmetrySettings)
        }
        if (typeof parsed.coachPin === 'string' && parsed.coachPin.trim()) {
          setCoachPin(parsed.coachPin.trim())
        }

        alert('Kopia zapasowa została wczytana i wysłana do chmury!')
      } catch {
        alert('Nie udało się odczytać pliku kopii zapasowej. Upewnij się, że wybierasz prawidłowy plik .json.')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  function createChallenge() {
    if (!chTitle.trim()) {
      alert('Wpisz nazwę wyzwania.')
      return
    }
    if (!chStartDate || !chEndDate) {
      alert('Wybierz datę rozpoczęcia i zakończenia wyzwania.')
      return
    }
    if (chMode === 'metric' && !chUnit.trim()) {
      alert('Wpisz jednostkę pomiaru (np. min, sek, km, podbicia).')
      return
    }

    const newChallenge: Challenge = {
      id: Date.now(),
      title: chTitle.trim(),
      description: chDescription.trim() || undefined,
      startDate: chStartDate,
      endDate: chEndDate,
      mode: chMode,
      unit: chMode === 'metric' ? chUnit.trim() : undefined,
      direction: chMode === 'metric' ? chDirection : undefined,
      requirePhoto: chRequirePhoto,
      active: true,
      entries: []
    }

    setChallenges(current => [newChallenge, ...current])
    setChTitle('')
    setChDescription('')
    alert('Wyzwanie zostało opublikowane!')
  }

  function toggleChallengeActive(id: number) {
    setChallenges(current =>
      current.map(ch => (ch.id === id ? { ...ch, active: !ch.active } : ch))
    )
  }

  function deleteChallenge(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć to wyzwanie i wszystkie zgłoszenia zawodników?')) {
      setChallenges(current => current.filter(ch => ch.id !== id))
    }
  }

  function saveCoachChallengeEntry(challenge: Challenge) {
    const aId = Number(coachChEntryAthleteId[challenge.id] ?? '')
    if (!aId) {
      alert('Wybierz zawodnika z listy.')
      return
    }

    let numericVal: number | undefined = undefined
    if (challenge.mode === 'metric') {
      const raw = (coachChEntryValue[challenge.id] ?? '').replace(',', '.')
      numericVal = Number(raw)
      if (!Number.isFinite(numericVal) || numericVal <= 0) {
        alert('Wpisz prawidłowy wynik liczbowy.')
        return
      }
    }

    setChallenges(current =>
      current.map(ch => {
        if (ch.id !== challenge.id) return ch
        const existing = ch.entries.find(e => e.athleteId === aId)
        const newEntry: ChallengeEntry = {
          athleteId: aId,
          value: numericVal,
          completed: true,
          proofImage: existing?.proofImage,
          note: existing?.note,
          submittedAt: new Date().toLocaleDateString('en-CA')
        }
        const filtered = ch.entries.filter(e => e.athleteId !== aId)
        return {
          ...ch,
          entries: [...filtered, newEntry]
        }
      })
    )

    setCoachChEntryAthleteId(prev => ({ ...prev, [challenge.id]: '' }))
    setCoachChEntryValue(prev => ({ ...prev, [challenge.id]: '' }))
  }

  function toggleCompletionByCoach(challengeId: number, athleteId: number) {
    setChallenges(current =>
      current.map(ch => {
        if (ch.id !== challengeId) return ch
        const exists = ch.entries.find(e => e.athleteId === athleteId)
        if (exists) {
          return {
            ...ch,
            entries: ch.entries.filter(e => e.athleteId !== athleteId)
          }
        }
        return {
          ...ch,
          entries: [
            ...ch.entries,
            {
              athleteId,
              completed: true,
              submittedAt: new Date().toLocaleDateString('en-CA')
            }
          ]
        }
      })
    )
  }

  function removeChallengeEntry(challengeId: number, athleteId: number) {
    if (window.confirm('Usunąć wpis tego zawodnika z wyzwania?')) {
      setChallenges(current =>
        current.map(ch =>
          ch.id === challengeId
            ? { ...ch, entries: ch.entries.filter(e => e.athleteId !== athleteId) }
            : ch
        )
      )
    }
  }

  function getChallengeRankingRows(challenge: Challenge): RankingRow[] {
    if (challenge.mode !== 'metric') return []

    const validEntries = challenge.entries.filter(
      e => typeof e.value === 'number' && Number.isFinite(e.value)
    )

    const mapped = validEntries.flatMap(entry => {
      const athlete = athletes.find(a => a.id === entry.athleteId)
      if (!athlete || entry.value === undefined) return []
      return [{
        athleteId: athlete.id,
        athleteName: athlete.name,
        avatar: athlete.avatar ?? '⚽',
        value: entry.value,
        proofImage: entry.proofImage,
        note: entry.note
      }]
    })

    const lowerIsBetter = challenge.direction === 'lower'
    mapped.sort((a, b) => {
      const diff = lowerIsBetter ? a.value - b.value : b.value - a.value
      return diff || a.athleteName.localeCompare(b.athleteName, 'pl')
    })

    return mapped.map((row, idx) => ({
      ...row,
      place: idx + 1,
      gap: idx === 0 ? null : Math.abs(mapped[idx - 1].value - row.value)
    }))
  }

  function toggleTrainingAthletePresent(athleteId: number, present: boolean) {
    setTrainingDraftAttendance(prev => ({
      ...prev,
      [athleteId]: {
        present,
        coachEngagement: prev[athleteId]?.coachEngagement ?? 8
      }
    }))
  }

  function setTrainingAthleteEngagement(athleteId: number, rating: number) {
    const clamped = Math.min(10, Math.max(1, Math.floor(rating) || 1))
    setTrainingDraftAttendance(prev => ({
      ...prev,
      [athleteId]: {
        present: true,
        coachEngagement: clamped
      }
    }))
  }

  function setAllTrainingAthletesPresent(present: boolean) {
    setTrainingDraftAttendance(prev => {
      const next: typeof prev = {}
      athletes.forEach(a => {
        next[a.id] = {
          present,
          coachEngagement: prev[a.id]?.coachEngagement ?? 8
        }
      })
      return next
    })
  }

  function setAllTrainingAthletesEngagement(rating: number) {
    setTrainingDraftAttendance(prev => {
      const next: typeof prev = {}
      athletes.forEach(a => {
        const wasPresent = prev[a.id]?.present ?? true
        next[a.id] = {
          present: wasPresent,
          coachEngagement: rating
        }
      })
      return next
    })
  }

  function resetTrainingForm() {
    setTrainingTitle('')
    setTrainingIntro('')
    setTrainingMain('')
    setTrainingClosing('')
    setTrainingDescriptive('')
    setTrainingImages([])
    setTrainingRating(8)
    setTrainingComment('')
    setTrainingDraftAttendance({})
    setEditingTrainingId(null)
  }

  async function handleTrainingImagesUpload(e: ChangeEvent<HTMLInputElement>) {
    const files = e.target.files
    if (!files || files.length === 0) return

    const compressedList: string[] = []
    for (let i = 0; i < files.length; i++) {
      try {
        const base64 = await compressImageFile(files[i])
        compressedList.push(base64)
      } catch {
        alert(`Nie udało się wczytać pliku: ${files[i].name}`)
      }
    }

    setTrainingImages(current => [...current, ...compressedList])
    e.target.value = ''
  }

  function removeDraftTrainingImage(index: number) {
    setTrainingImages(current => current.filter((_, idx) => idx !== index))
  }

  function saveTrainingNote() {
    if (!trainingDate) {
      alert('Wybierz datę treningu.')
      return
    }
    if (!trainingTitle.trim()) {
      alert('Wpisz nazwę lub temat treningu.')
      return
    }

    const attendanceList: TrainingPlayerAttendance[] = athletes.map(a => {
      const draft = trainingDraftAttendance[a.id]
      const present = draft ? draft.present : false
      return {
        athleteId: a.id,
        present,
        coachEngagement: present ? (draft?.coachEngagement ?? 8) : undefined
      }
    })

    const payload: Omit<TrainingNote, 'id'> = {
      date: trainingDate,
      title: trainingTitle.trim(),
      introPart: trainingIntro.trim() || undefined,
      mainPart: trainingMain.trim() || undefined,
      closingPart: trainingClosing.trim() || undefined,
      descriptivePlan: trainingDescriptive.trim() || undefined,
      images: trainingImages.length > 0 ? trainingImages : undefined,
      rating: trainingRating,
      comment: trainingComment.trim() || undefined,
      attendance: athletes.length > 0 ? attendanceList : undefined
    }

    if (editingTrainingId !== null) {
      setTrainingNotes(current =>
        current.map(item =>
          item.id === editingTrainingId ? { id: item.id, ...payload } : item
        )
      )
    } else {
      setTrainingNotes(current => [
        {
          id: Date.now(),
          ...payload
        },
        ...current
      ])
    }

    // Wyczyść ręczne nadpisania dla tego tygodnia, żeby Rating tygodniowy od razu pobrał świeże dane
    setWeekManualPlannedSessions(null)
    setWeekDraftAttended({})
    setWeekDraftEngagementScore({})
    resetTrainingForm()
  }

  function startEditTrainingNote(item: TrainingNote) {
    setEditingTrainingId(item.id)
    setTrainingDate(item.date)
    setTrainingTitle(item.title)
    setTrainingIntro(item.introPart ?? '')
    setTrainingMain(item.mainPart ?? '')
    setTrainingClosing(item.closingPart ?? '')
    setTrainingDescriptive(item.descriptivePlan ?? '')
    setTrainingImages(item.images ?? [])
    setTrainingRating(item.rating)
    setTrainingComment(item.comment ?? '')

    const attMap: Record<number, { present: boolean; coachEngagement: number }> = {}
    if (Array.isArray(item.attendance)) {
      item.attendance.forEach(rec => {
        attMap[rec.athleteId] = {
          present: rec.present,
          coachEngagement: rec.coachEngagement ?? 8
        }
      })
    }
    setTrainingDraftAttendance(attMap)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function deleteTrainingNote(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć ten wpis treningowy?')) {
      setTrainingNotes(current => current.filter(item => item.id !== id))
      if (editingTrainingId === id) resetTrainingForm()
    }
  }

  function openPlayerPortal(tab: 'match' | 'trainingWeek' | 'challenge' | 'rating' | 'tests', targetId?: number) {
    setPlayerPortalTab(tab)
    if (tab === 'match') {
      const mId = targetId ? String(targetId) : matches[0] ? String(matches[0].id) : ''
      setSurveyMatchId(mId)
      setSurveyGameRating(7)
      setSurveyEngagement(8)
      setSurveyFatigue(7)
      setSurveyPlayerNote('')
    } else if (tab === 'challenge') {
      const activeCh = challenges.filter(c => c.active)
      const cId = targetId
        ? String(targetId)
        : activeCh[0]
          ? String(activeCh[0].id)
          : challenges[0]
            ? String(challenges[0].id)
            : ''
      setPlayerChallengeId(cId)
      setPlayerChallengeValue('')
      setPlayerChallengeCompleted(true)
      setPlayerChallengePhoto(undefined)
      setPlayerChallengeNote('')
    }
    setSurveySubmittedBanner(null)
    setPinModalOpen(false)
    setSurveyMode(true)
  }

  function syncPlayerDraftForMatch(athleteId: number, matchIdStr: string) {
    const m = matches.find(item => item.id === Number(matchIdStr))
    const existing = m?.playerStats.find(ps => ps.athleteId === athleteId)
    setSurveyGameRating(existing?.gameRating ?? 7)
    setSurveyEngagement(existing?.engagement ?? 8)
    setSurveyFatigue(existing?.fatigue ?? 7)
    setSurveyPlayerNote(existing?.playerNote ?? '')
  }

  function syncPlayerDraftForTrainingWeek(athleteId: number, wStart: string) {
    const existing = playerTrainingSurveys.find(
      s => s.athleteId === athleteId && s.weekStart === wStart
    )
    setPlayerTrainWeekEng(existing?.engagement ?? 8)
    setPlayerTrainWeekNote(existing?.note ?? '')
  }

  function handlePortalLogin() {
    const aId = Number(portalLoginAthleteId)
    if (!aId) {
      setPortalLoginError('Najpierw wybierz swoje imię i nazwisko z listy.')
      return
    }
    const athlete = athletes.find(a => a.id === aId)
    if (!athlete) return

    const expectedPin = athlete.pin ?? generateAthletePin(athlete.id)
    if (portalLoginPinInput.trim() === expectedPin) {
      setLoggedInAthleteId(athlete.id)
      setPortalLoginPinInput('')
      setPortalLoginError('')
      setSurveySubmittedBanner(null)
      const defaultMatch = surveyMatchId || (matches[0] ? String(matches[0].id) : '')
      setSurveyMatchId(defaultMatch)
      syncPlayerDraftForMatch(athlete.id, defaultMatch)
      syncPlayerDraftForTrainingWeek(athlete.id, playerTrainWeekStart)
    } else {
      setPortalLoginError('Nieprawidłowy kod PIN. Sprawdź swój 4-cyfrowy PIN u trenera.')
    }
  }

  function logoutFromPlayerPortal() {
    setLoggedInAthleteId(null)
    setPortalLoginAthleteId('')
    setPortalLoginPinInput('')
    setPortalLoginError('')
    setSurveySubmittedBanner(null)
  }

  function savePlayerProfile() {
    if (!editingPlayerName.trim()) {
      alert('Wpisz swoją nazwę.')
      return
    }

    if (!loggedInAthleteId) return

    const currentAthlete = athletes.find(a => a.id === loggedInAthleteId)
    if (!currentAthlete) return

    const updatedAthlete: Athlete = {
      ...currentAthlete,
      name: editingPlayerName.trim(),
      jerseyNumber: editingPlayerPin.trim() || currentAthlete.jerseyNumber
    }

    setAthletes(current =>
      current.map(a => (a.id === loggedInAthleteId ? updatedAthlete : a))
    )
    setEditingPlayerProfile(false)
    setEditingPlayerName('')
    setEditingPlayerPin('')
  }

  function handleCoachGateLogin() {
    if (gateCoachPinInput.trim() === coachPin) {
      setCoachAuthenticated(true)
      setGateCoachPinInput('')
      setGateCoachPinError('')
      setRoleGateStep('select')
    } else {
      setGateCoachPinError('Nieprawidłowy PIN Trenera.')
    }
  }

  function lockCoachPanel() {
    setCoachAuthenticated(false)
    setRoleGateStep('select')
    setGateCoachPinInput('')
    setGateCoachPinError('')
    setSelectedAthlete(null)
  }

  function requestCoachPanelAccess() {
    setPinAttemptInput('')
    setPinError('')
    setPinModalOpen(true)
  }

  function verifyCoachPinAndExitSurvey() {
    if (pinAttemptInput.trim() === coachPin) {
      setPinModalOpen(false)
      setPinAttemptInput('')
      setPinError('')
      setCoachAuthenticated(true)
      setSurveyMode(false)
      setLoggedInAthleteId(null)
      setSurveySubmittedBanner(null)
      if (
        window.location.search.includes('ankieta') ||
        window.location.search.includes('wyzwanie') ||
        window.location.search.includes('zawodnik') ||
        window.location.search.includes('rating')
      ) {
        window.history.replaceState({}, '', window.location.pathname)
      }
    } else {
      setPinError('Nieprawidłowy PIN trenera.')
    }
  }

  function copySurveyLink(matchId: number) {
    const url = `${window.location.origin}${window.location.pathname}?ankieta=${matchId}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url)
      alert('Skopiowano link do ankiety pomeczowej!')
    } else {
      alert(`Link do ankiety:\n${url}`)
    }
  }

  function copyChallengeLink(challengeId: number) {
    const url = `${window.location.origin}${window.location.pathname}?wyzwanie=${challengeId}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url)
      alert('Skopiowano bezpośredni link do wyzwania dla zawodników!')
    } else {
      alert(`Link do wyzwania:\n${url}`)
    }
  }

  async function handlePlayerChallengePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const base64 = await compressImageFile(file)
      setPlayerChallengePhoto(base64)
    } catch {
      alert('Nie udało się wczytać zdjęcia.')
    }
    e.target.value = ''
  }

  function submitPlayerChallenge() {
    if (!loggedInAthleteId) {
      alert('Najpierw zaloguj się swoim PIN-em.')
      return
    }
    const cId = Number(playerChallengeId)
    const aId = loggedInAthleteId
    const challenge = challenges.find(c => c.id === cId)

    if (!challenge) {
      alert('Wybierz wyzwanie.')
      return
    }

    let numericVal: number | undefined = undefined
    if (challenge.mode === 'metric') {
      numericVal = Number(playerChallengeValue.replace(',', '.'))
      if (!Number.isFinite(numericVal) || numericVal <= 0) {
        alert(`Wpisz swój wynik (${challenge.unit}).`)
        return
      }
    } else if (!playerChallengeCompleted) {
      alert('Zaznacz potwierdzenie wykonania wyzwania.')
      return
    }

    if (challenge.requirePhoto && !playerChallengePhoto) {
      alert('To wyzwanie wymaga załączenia zdjęcia (np. zrzutu ekranu z zegarka lub aplikacji biegowej).')
      return
    }

    const athlete = athletes.find(a => a.id === aId)

    setChallenges(current =>
      current.map(ch => {
        if (ch.id !== cId) return ch
        const filtered = ch.entries.filter(e => e.athleteId !== aId)
        return {
          ...ch,
          entries: [
            ...filtered,
            {
              athleteId: aId,
              value: numericVal,
              completed: true,
              proofImage: playerChallengePhoto,
              note: playerChallengeNote.trim() || undefined,
              submittedAt: new Date().toLocaleDateString('en-CA')
            }
          ]
        }
      })
    )

    setSurveySubmittedBanner(
      `Brawo ${athlete?.name ?? ''}! Twoje zgłoszenie do wyzwania „${challenge.title}” zostało zapisane pod Twoim kontem.`
    )
    setPlayerChallengeValue('')
    setPlayerChallengePhoto(undefined)
    setPlayerChallengeNote('')
  }

  function submitPlayerSurvey() {
    if (!loggedInAthleteId) {
      alert('Najpierw zaloguj się swoim PIN-em.')
      return
    }
    const mId = Number(surveyMatchId)
    const aId = loggedInAthleteId

    if (!mId) {
      alert('Wybierz mecz.')
      return
    }

    const targetMatch = matches.find(m => m.id === mId)
    const playedInMatch = Boolean(targetMatch?.playerStats.some(ps => ps.athleteId === aId))
    if (!playedInMatch) {
      alert('Nie jesteś przypisany do składu tego wybranego meczu.')
      return
    }

    const athlete = athletes.find(a => a.id === aId)

    setMatches(current =>
      current.map(match => {
        if (match.id !== mId) return match

        return {
          ...match,
          playerStats: match.playerStats.map(ps =>
            ps.athleteId === aId
              ? {
                  ...ps,
                  gameRating: surveyGameRating,
                  engagement: surveyEngagement,
                  fatigue: surveyFatigue,
                  playerNote: surveyPlayerNote.trim() || undefined
                }
              : ps
          )
        }
      })
    )

    setSurveySubmittedBanner(
      `Dzięki ${athlete?.name ?? ''}! Twoja samoocena meczowa (Gra: ${surveyGameRating}/10, Zaangażowanie: ${surveyEngagement}/10, Zmęczenie: ${surveyFatigue}/10) została zapisana.`
    )
  }

  function submitPlayerTrainingWeekSurvey() {
    if (!loggedInAthleteId) {
      alert('Najpierw zaloguj się swoim PIN-em.')
      return
    }
    const { weekStart, weekEnd } = getWeekRangeForDate(playerTrainWeekStart)
    const athlete = athletes.find(a => a.id === loggedInAthleteId)
    const recordId = `${loggedInAthleteId}-${weekStart}`

    setPlayerTrainingSurveys(current => {
      const filtered = current.filter(s => s.id !== recordId)
      return [
        {
          id: recordId,
          athleteId: loggedInAthleteId,
          weekStart,
          weekEnd,
          engagement: playerTrainWeekEng,
          note: playerTrainWeekNote.trim() || undefined,
          submittedAt: new Date().toLocaleDateString('en-CA')
        },
        ...filtered
      ].sort((a, b) => b.weekStart.localeCompare(a.weekStart))
    })

    setSurveySubmittedBanner(
      `Dzięki ${athlete?.name ?? ''}! Twoja ocena zaangażowania z tygodnia treningowego (${weekStart} – ${weekEnd}: ${playerTrainWeekEng}/10) została zapisana.`
    )
  }

  function saveAthlete() {
    if (!name.trim()) {
      alert('Wpisz imię zawodnika.')
      return
    }

    if (editingId !== null) {
      setAthletes(current =>
        current.map(a =>
          a.id === editingId
            ? {
                ...a,
                name: name.trim(),
                position,
                avatar,
                pin: athletePinInput.trim() || a.pin || generateAthletePin(a.id)
              }
            : a
        )
      )

      if (selectedAthlete?.id === editingId) {
        setSelectedAthlete({
          ...selectedAthlete,
          name: name.trim(),
          position,
          avatar,
          pin: athletePinInput.trim() || selectedAthlete.pin
        })
      }
    } else {
      const newId = Date.now()
      setAthletes(current => [
        ...current,
        {
          id: newId,
          name: name.trim(),
          position,
          avatar,
          pin: athletePinInput.trim() || generateAthletePin(newId)
        }
      ])
    }

    setName('')
    setPosition('Napastnik')
    setAvatar('⚽')
    setAthletePinInput('')
    setEditingId(null)
  }

  function saveAthleteProfile() {
    if (!editingAthleteName.trim()) {
      alert('Wpisz swoją nazwę.')
      return
    }

    if (!selectedAthlete) return

    const updatedAthlete: Athlete = {
      ...selectedAthlete,
      name: editingAthleteName.trim(),
      pin: editingAthletePin.trim() || selectedAthlete.pin
    }

    setAthletes(current =>
      current.map(a => (a.id === selectedAthlete.id ? updatedAthlete : a))
    )
    setSelectedAthlete(updatedAthlete)
    setEditingAthleteProfile(false)
    setEditingAthleteName('')
    setEditingAthletePin('')
  }

  function editAthlete(athlete: Athlete) {
    setName(athlete.name)
    setPosition(athlete.position)
    setAvatar(athlete.avatar ?? '⚽')
    setAthletePinInput(athlete.pin ?? generateAthletePin(athlete.id))
    setEditingId(athlete.id)
    setSelectedAthlete(null)
  }

  function deleteAthlete(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć tego zawodnika? Jego wyniki testów, statystyki meczowe i wyzwania również zostaną usunięte.')) {
      setAthletes(current => current.filter(a => a.id !== id))
      setMeasurements(current => current.filter(m => m.athleteId !== id))
      setMatches(current =>
        current.map(match => ({
          ...match,
          playerStats: match.playerStats.filter(ps => ps.athleteId !== id)
        }))
      )
      setChallenges(current =>
        current.map(ch => ({
          ...ch,
          entries: ch.entries.filter(e => e.athleteId !== id)
        }))
      )
      setWeeklyRatings(current =>
        current.map(w => ({
          ...w,
          entries: w.entries.filter(e => e.athleteId !== id)
        }))
      )
      setPlayerTrainingSurveys(current =>
        current.filter(s => s.athleteId !== id)
      )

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

  function openTestCategory(category: 'physical' | 'technical') {
    setTestCategoryView(category)
    resetTestForm()
  }

  function saveTest() {
    if (!testName.trim() || !testUnit.trim()) {
      alert('Wpisz nazwę testu i jednostkę pomiaru.')
      return
    }

    if (testCategoryView === null) {
      alert('Najpierw wybierz kategorię testu.')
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
                teamNorm: norm,
                category: testCategoryView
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
          teamNorm: norm,
          category: testCategoryView
        }
      ])
    }

    resetTestForm()
    alert('Test został zapisany.')
  }

  function editTest(test: SportTest) {
    const category = test.category ?? 'physical'

    setTestName(test.name)
    setTestUnit(test.unit)
    setTestDirection(test.direction)
    setTestType(test.type)
    setTestTeamNorm(test.teamNorm === undefined ? '' : String(test.teamNorm))
    setEditingTestId(test.id)
    setTestCategoryView(category)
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

  function updateDraftStat(
    athleteId: number,
    field:
      | 'played'
      | 'goals'
      | 'assists'
      | 'goalsLeftFoot'
      | 'goalsRightFoot'
      | 'goalsHead'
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
        goalsLeftFoot: '0',
        goalsRightFoot: '0',
        goalsHead: '0',
        cleanSheet: false,
        coachGame: '7',
        coachEngagement: '8',
        beyondBonus: '0',
        coachPlayerNote: ''
      }
      const updated = { ...prev, [field]: value }

      if ((field === 'goals' || field === 'assists') && Number(value) > 0) {
        updated.played = true
      }
      if (field === 'cleanSheet' && value === true) {
        updated.played = true
      }

      return {
        ...current,
        [athleteId]: updated
      }
    })
  }

  function toggleAllDraftPlayers(played: boolean) {
    setMatchDraftStats(current => {
      const next: typeof current = {}
      athletes.forEach(athlete => {
        const prev = current[athlete.id] ?? {
          played: false,
          goals: '0',
          assists: '0',
          cleanSheet: false,
          coachGame: '7',
          coachEngagement: '8',
          beyondBonus: '0',
          coachPlayerNote: ''
        }
        next[athlete.id] = { ...prev, played }
      })
      return next
    })
  }

  function saveMatch() {
    if (!matchDate) {
      alert('Wybierz datę meczu.')
      return
    }
    if (!matchOpponent.trim()) {
      alert('Wpisz nazwę przeciwnika.')
      return
    }

    const playerStats: MatchPlayerStat[] = athletes
      .filter(athlete => matchDraftStats[athlete.id]?.played)
      .map(athlete => {
        const draft = matchDraftStats[athlete.id]
        const goals = Math.max(0, Math.floor(Number(draft?.goals) || 0))
        const assists = Math.max(0, Math.floor(Number(draft?.assists) || 0))
        const goalsLeftFoot = Math.max(0, Math.floor(Number(draft?.goalsLeftFoot) || 0))
        const goalsRightFoot = Math.max(0, Math.floor(Number(draft?.goalsRightFoot) || 0))
        const goalsHead = Math.max(0, Math.floor(Number(draft?.goalsHead) || 0))
        const cleanSheet = Boolean(draft?.cleanSheet)
        const cGame = Math.min(10, Math.max(1, Number(draft?.coachGame) || 7))
        const cEng = Math.min(10, Math.max(1, Number(draft?.coachEngagement) || 8))
        const bonus = Math.max(0, Math.min(3, Number(draft?.beyondBonus) || 0))
        const minutes = hallMinutesPlayed[athlete.id] || 0
        const mvpVotes = hallMVPVotes[athlete.id] || { player: 0, coach: 0 }

        return {
          athleteId: athlete.id,
          goals,
          assists,
          goalsLeftFoot: goalsLeftFoot > 0 ? goalsLeftFoot : undefined,
          goalsRightFoot: goalsRightFoot > 0 ? goalsRightFoot : undefined,
          goalsHead: goalsHead > 0 ? goalsHead : undefined,
          cleanSheet: cleanSheet || undefined,
          coachMatchGameRating: cGame,
          coachMatchEngagementRating: cEng,
          coachMatchBeyondScaleBonus: bonus > 0 ? bonus : undefined,
          coachMatchPlayerNote: (draft?.coachPlayerNote ?? '').trim() || undefined,
          minutesPlayed: minutes > 0 ? minutes : undefined,
          mvpPlayerVotes: mvpVotes.player > 0 ? mvpVotes.player : undefined,
          mvpCoachVotes: mvpVotes.coach > 0 ? mvpVotes.coach : undefined
        }
      })

    if (playerStats.length === 0) {
      alert('Zaznacz przynajmniej jednego zawodnika, który zagrał w meczu.')
      return
    }

    setMatches(current => [
      {
        id: Date.now(),
        date: matchDate,
        opponent: matchOpponent.trim(),
        result: matchResult.trim() || '—',
        coachPrivateNote: matchCoachNote.trim() || undefined,
        playerStats,
        matchType: matchType,
        tournamentType: matchType === 'turniej' ? tournamentType : undefined,
        hallLineup: matchType === 'turniej' && tournamentType === 'hala' && hallGoalkeeper !== null
          ? {
              formation: hallFormation,
              goalkeeper: hallGoalkeeper,
              fieldPlayers: hallFieldPlayers
            }
          : undefined
      },
      ...current
    ])

    setMatchOpponent('')
    setMatchResult('')
    setMatchCoachNote('')
    setMatchType('ligowy')
    setTournamentType('trawa')
    setMatchDraftStats({})
    setHallFormation('1-2-1-1')
    setHallGoalkeeper(null)
    setHallFieldPlayers([])
    setHallMinutesPlayed({})
    setHallMVPVotes({})
    alert('Mecz został zapisany wraz z ocenami i komentarzami dla zawodników!')
  }

  function saveEditedCoachMatchNote(matchId: number) {
    setMatches(current =>
      current.map(m =>
        m.id === matchId
          ? { ...m, coachPrivateNote: editingMatchNoteText.trim() || undefined }
          : m
      )
    )
    setEditingMatchNoteId(null)
    setEditingMatchNoteText('')
  }

  function saveEditedPlayerMatchNote(matchId: number, athleteId: number) {
    setMatches(current =>
      current.map(m => {
        if (m.id !== matchId) return m
        return {
          ...m,
          playerStats: m.playerStats.map(ps =>
            ps.athleteId === athleteId
              ? { ...ps, coachMatchPlayerNote: editingPlayerMatchNoteText.trim() || undefined }
              : ps
          )
        }
      })
    )
    setEditingPlayerMatchNoteKey(null)
    setEditingPlayerMatchNoteText('')
  }

  function deleteMatch(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć ten mecz i powiązane z nim statystyki?')) {
      setMatches(current => current.filter(m => m.id !== id))
    }
  }

  function getMatchAverages(match: MatchRecord) {
    const engValues = match.playerStats
      .map(ps => ps.engagement)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))

    const fatValues = match.playerStats
      .map(ps => ps.fatigue)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))

    const avgEngagement =
      engValues.length > 0
        ? engValues.reduce((a, b) => a + b, 0) / engValues.length
        : null

    const avgFatigue =
      fatValues.length > 0
        ? fatValues.reduce((a, b) => a + b, 0) / fatValues.length
        : null

    return {
      avgEngagement,
      avgFatigue,
      responsesCount: Math.max(engValues.length, fatValues.length)
    }
  }

  function calculateMVPScore(stat: MatchPlayerStat): number {
    let score = 0
    score += (stat.goals || 0) * 0.25
    score += (stat.assists || 0) * 0.25
    score += (stat.cleanSheet ? 1 : 0) * 0.60
    score += (stat.mvpPlayerVotes || 0) * 0.35
    score += (stat.mvpCoachVotes || 0) * 0.50
    return parseFloat(score.toFixed(2))
  }

  function getPositionOrder(position: string): number {
    const positionMap: Record<string, number> = {
      'Bramkarz': 0,
      'Obrońca': 1,
      'Pomocnik': 2,
      'Napastnik': 3
    }
    return positionMap[position] ?? 999
  }

  type MatchScoreboardEntry = { athlete: Athlete; stat: MatchPlayerStat }

  function getSortedMatchPlayers(match: MatchRecord, includeMissingAthletes = false): MatchScoreboardEntry[] {
    return match.playerStats
      .map(stat => {
        const athlete = athletes.find(item => item.id === stat.athleteId)
        if (athlete) return { athlete, stat }
        if (!includeMissingAthletes) return null
        return {
          athlete: {
            id: stat.athleteId,
            name: `Zawodnik ${stat.athleteId}`,
            position: '—',
            pin: ''
          },
          stat
        }
      })
      .filter((entry): entry is MatchScoreboardEntry => entry !== null)
      .sort(
        (a, b) =>
          getPositionOrder(a.athlete.position) - getPositionOrder(b.athlete.position) ||
          a.athlete.name.localeCompare(b.athlete.name, 'pl')
      )
  }

  function getAthleteShirtNumber(athlete: Athlete): string {
    return athlete.jerseyNumber ?? '—'
  }

  function getMatchPerformanceRating(stat: MatchPlayerStat, athlete: Athlete): number {
    const goals = Math.max(0, stat.goals || 0)
    const assists = Math.max(0, stat.assists || 0)
    const minutes = Math.max(0, stat.minutesPlayed || 0)
    const isDefenderOrGoalkeeper = athlete.position === 'Bramkarz' || athlete.position === 'Obrońca'
    
    let rating = 6
    rating += goals * (isDefenderOrGoalkeeper ? 0.8 : 0.6)
    rating += assists * (isDefenderOrGoalkeeper ? 0.55 : 0.45)
    
    if (isDefenderOrGoalkeeper && stat.cleanSheet) {
      rating += minutes >= 45 ? 0.5 : 0.25
    }
    
    rating = Math.min(10, Math.max(1, rating))
    return Math.round(rating * 10) / 10
  }

  type LineupSlot = { id: string; position: string }

  function getMatchLineup(match: MatchRecord): {
    slots: LineupSlot[]
    startersBySlot: Record<string, MatchScoreboardEntry | undefined>
    bench: MatchScoreboardEntry[]
  } {
    const hallPlayers = match.hallLineup
      ? [match.hallLineup.goalkeeper, ...match.hallLineup.fieldPlayers]
      : []
    
    const sortedPlayers = getSortedMatchPlayers(match, false)
    
    const slots = hallPlayers.length > 0 
      ? hallPlayers.map((athleteId, idx) => ({
          id: `${match.id}-${athleteId}`,
          position: idx === 0 ? 'Bramkarz' : 'Pole'
        }))
      : sortedPlayers
          .slice(0, 11)
          .map((_, idx) => ({
            id: `${match.id}-slot-${idx}`,
            position: idx === 0 ? 'Bramkarz' : idx <= 4 ? 'Obrońca' : idx <= 7 ? 'Pomocnik' : 'Napastnik'
          }))
    
    const startersBySlot: Record<string, MatchScoreboardEntry | undefined> = {}
    const benchSet = new Set<number>()
    
    if (hallPlayers.length > 0) {
      hallPlayers.forEach((athleteId, _idx) => {
        const entry = sortedPlayers.find(p => p.athlete.id === athleteId)
        startersBySlot[`${match.id}-${athleteId}`] = entry
      })
    } else {
      sortedPlayers.slice(0, 11).forEach((entry, idx) => {
        startersBySlot[`${match.id}-slot-${idx}`] = entry
      })
      sortedPlayers.slice(11).forEach(entry => benchSet.add(entry.athlete.id))
    }
    
    const bench = sortedPlayers.filter(p => benchSet.has(p.athlete.id))
    
    return { slots, startersBySlot, bench }
  }

  function getMatchRankingRows(
    sortBy: 'points' | 'goals' | 'assists' | 'engagement' | 'fatigue'
  ): MatchRankingRow[] {
    const rows = athletes
      .map(athlete => {
        let playedMatches = 0
        let totalGoals = 0
        let totalAssists = 0
        let totalCleanSheets = 0
        const engList: number[] = []
        const fatList: number[] = []

        matches.forEach(match => {
          const stat = match.playerStats.find(ps => ps.athleteId === athlete.id)
          if (stat) {
            playedMatches += 1
            totalGoals += stat.goals
            totalAssists += stat.assists
            if (stat.cleanSheet) totalCleanSheets += 1
            if (typeof stat.engagement === 'number') engList.push(stat.engagement)
            if (typeof stat.fatigue === 'number') fatList.push(stat.fatigue)
          }
        })

        const points = totalGoals + totalAssists + totalCleanSheets
        const perMatch = playedMatches > 0 ? points / playedMatches : 0
        const avgEngagement =
          engList.length > 0 ? engList.reduce((a, b) => a + b, 0) / engList.length : null
        const avgFatigue =
          fatList.length > 0 ? fatList.reduce((a, b) => a + b, 0) / fatList.length : null

        return {
          athleteId: athlete.id,
          athleteName: athlete.name,
          position: athlete.position,
          avatar: athlete.avatar ?? '⚽',
          matches: playedMatches,
          goals: totalGoals,
          assists: totalAssists,
          cleanSheets: totalCleanSheets,
          points,
          perMatch,
          avgEngagement,
          avgFatigue
        }
      })
      .filter(row => {
        if (sortBy === 'engagement') return row.avgEngagement !== null
        if (sortBy === 'fatigue') return row.avgFatigue !== null
        return row.matches > 0
      })

    rows.sort((a, b) => {
      if (sortBy === 'goals') {
        return (
          b.goals - a.goals ||
          b.points - a.points ||
          a.matches - b.matches ||
          a.athleteName.localeCompare(b.athleteName, 'pl')
        )
      }
      if (sortBy === 'assists') {
        return (
          b.assists - a.assists ||
          b.points - a.points ||
          a.matches - b.matches ||
          a.athleteName.localeCompare(b.athleteName, 'pl')
        )
      }
      if (sortBy === 'engagement') {
        return (
          (b.avgEngagement ?? 0) - (a.avgEngagement ?? 0) ||
          b.matches - a.matches ||
          a.athleteName.localeCompare(b.athleteName, 'pl')
        )
      }
      if (sortBy === 'fatigue') {
        return (
          (b.avgFatigue ?? 0) - (a.avgFatigue ?? 0) ||
          b.matches - a.matches ||
          a.athleteName.localeCompare(b.athleteName, 'pl')
        )
      }
      return (
        b.points - a.points ||
        b.goals - a.goals ||
        a.matches - b.matches ||
        a.athleteName.localeCompare(b.athleteName, 'pl')
      )
    })

    return rows.map((row, index) => ({
      ...row,
      place: index + 1
    }))
  }

  function getBodyweightPercent(weight: number) {
    if (!coachBodyweight || coachBodyweight <= 0) return 0
    return (weight / coachBodyweight) * 100
  }

  function getBestGymWeightForExercise(exerciseName: string): number | null {
    const targetKey = normalizeExerciseName(exerciseName)
    let best: number | null = null

    gymWorkouts.forEach(workout => {
      workout.exercises.forEach(ex => {
        if (normalizeExerciseName(ex.name) === targetKey) {
          if (best === null || ex.weight > best) {
            best = ex.weight
          }
        }
      })
    })

    return best
  }

  function getGymPersonalRecords() {
    const map = new Map<
      string,
      { displayName: string; bestWeight: number; lastDate: string; count: number }
    >()

    const sortedWorkouts = [...gymWorkouts].sort((a, b) => b.date.localeCompare(a.date))

    sortedWorkouts.forEach(workout => {
      workout.exercises.forEach(ex => {
        const key = normalizeExerciseName(ex.name)
        const existing = map.get(key)
        if (!existing) {
          map.set(key, {
            displayName: ex.name.trim(),
            bestWeight: ex.weight,
            lastDate: workout.date,
            count: 1
          })
        } else {
          existing.count += 1
          if (ex.weight > existing.bestWeight) {
            existing.bestWeight = ex.weight
            existing.displayName = ex.name.trim()
          }
        }
      })
    })

    return Array.from(map.values()).sort((a, b) => b.bestWeight - a.bestWeight)
  }

  function saveGymGoal() {
    if (!goalExerciseInput.trim()) {
      alert('Wpisz nazwę ćwiczenia dla celu (np. Wyciskanie leżąc).')
      return
    }
    const target = Number(goalTargetInput.replace(',', '.'))
    if (!Number.isFinite(target) || target <= 0) {
      alert('Wpisz prawidłowy docelowy ciężar w kg.')
      return
    }

    if (editingGoalId !== null) {
      setGymGoals(current =>
        current.map(g =>
          g.id === editingGoalId
            ? { ...g, exerciseName: goalExerciseInput.trim(), targetWeight: target }
            : g
        )
      )
      setEditingGoalId(null)
    } else {
      setGymGoals(current => [
        ...current,
        {
          id: Date.now(),
          exerciseName: goalExerciseInput.trim(),
          targetWeight: target
        }
      ])
    }

    setGoalExerciseInput('')
    setGoalTargetInput('')
  }

  function startEditGymGoal(goal: GymGoal) {
    setEditingGoalId(goal.id)
    setGoalExerciseInput(goal.exerciseName)
    setGoalTargetInput(String(goal.targetWeight))
  }

  function deleteGymGoal(id: number) {
    if (window.confirm('Usunąć ten cel siłowy?')) {
      setGymGoals(current => current.filter(g => g.id !== id))
      if (editingGoalId === id) {
        setEditingGoalId(null)
        setGoalExerciseInput('')
        setGoalTargetInput('')
      }
    }
  }

  function addDraftExercise() {
    if (!exNameInput.trim()) {
      alert('Wpisz nazwę ćwiczenia.')
      return
    }
    const weight = Number(exWeightInput.replace(',', '.'))
    if (!Number.isFinite(weight) || weight < 0) {
      alert('Wpisz prawidłowy ciężar w kg (wpisz 0 jeśli bez obciążenia).')
      return
    }

    setDraftExercises(current => [
      ...current,
      {
        id: Date.now() + Math.random(),
        name: exNameInput.trim(),
        setsReps: exSetsRepsInput.trim() || '—',
        weight,
        note: exNoteInput.trim() || undefined
      }
    ])

    setExNameInput('')
    setExSetsRepsInput('')
    setExWeightInput('')
    setExNoteInput('')
  }

  function removeDraftExercise(id: number) {
    setDraftExercises(current => current.filter(ex => ex.id !== id))
  }

  function saveGymWorkout() {
    if (!workoutDate) {
      alert('Wybierz datę treningu.')
      return
    }
    if (!workoutTitle.trim()) {
      alert('Wpisz nazwę treningu (np. Trening A).')
      return
    }
    if (draftExercises.length === 0) {
      alert('Dodaj przynajmniej jedno ćwiczenie do tego treningu.')
      return
    }

    setGymWorkouts(current => [
      {
        id: Date.now(),
        date: workoutDate,
        title: workoutTitle.trim(),
        notes: workoutNotes.trim() || undefined,
        exercises: draftExercises
      },
      ...current
    ])

    setDraftExercises([])
    setWorkoutNotes('')
    alert('Twój trening siłowy został zapisany!')
  }

  function deleteGymWorkout(id: number) {
    if (window.confirm('Czy na pewno chcesz usunąć ten trening z dziennika?')) {
      setGymWorkouts(current => current.filter(w => w.id !== id))
    }
  }

  function copyWorkoutToDraft(workout: GymWorkout) {
    setWorkoutTitle(workout.title)
    setWorkoutDate(new Date().toLocaleDateString('en-CA'))
    setDraftExercises(
      workout.exercises.map((ex, idx) => ({
        ...ex,
        id: Date.now() + idx
      }))
    )
    window.scrollTo({ top: 0, behavior: 'smooth' })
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

  function getRankingRows(
    test: SportTest,
    metric: 'single' | 'left' | 'right' | 'asymmetry'
  ): RankingRow[] {
    const rows: Omit<RankingRow, 'place' | 'gap'>[] = athletes.flatMap(athlete => {
      const athleteMeasurements = measurements.filter(
        measurement =>
          measurement.athleteId === athlete.id &&
          measurement.testId === test.id
      )

      let values: number[] = []

      if (metric === 'single') {
        values = athleteMeasurements.flatMap(m => m.attempts ?? [])
      }

      if (metric === 'left') {
        values = athleteMeasurements.flatMap(m => m.leftAttempts ?? [])
      }

      if (metric === 'right') {
        values = athleteMeasurements.flatMap(m => m.rightAttempts ?? [])
      }

      if (metric === 'asymmetry') {
        const asymmetries = athleteMeasurements
          .map(m => getMeasurementAnalysis(m, test).asymmetry)
          .filter((value): value is number => value !== null)

        if (asymmetries.length === 0) return []

        return [{
          athleteId: athlete.id,
          athleteName: athlete.name,
          avatar: athlete.avatar ?? '⚽',
          value: Math.min(...asymmetries)
        }]
      }

      const best = bestAttempt(values, test.direction)

      if (best === null) return []

      return [{
        athleteId: athlete.id,
        athleteName: athlete.name,
        avatar: athlete.avatar ?? '⚽',
        value: best
      }]
    })

    const lowerIsBetter =
      metric === 'asymmetry' || test.direction === 'lower'

    rows.sort((a, b) => {
      const difference = lowerIsBetter
        ? a.value - b.value
        : b.value - a.value

      return difference || a.athleteName.localeCompare(b.athleteName, 'pl')
    })

    return rows.map((row, index) => ({
      ...row,
      place: index + 1,
      gap: index === 0
        ? null
        : Math.abs(rows[index - 1].value - row.value)
    }))
  }

  function renderRankingTable(
    title: string,
    rows: RankingRow[],
    unit: string
  ) {
    return (
      <div className="test-card">
        <h3 style={{ marginTop: 0 }}>{title}</h3>

        {rows.length === 0 ? (
          <div className="empty-state">
            Brak zapisanych wyników dla tego zestawienia.
          </div>
        ) : (
          <div className="table-scroll">
            <div className="ranking-table-inner">
              <div className="ranking-header">
                <div>MIEJSCE</div>
                <div>ZAWODNIK</div>
                <div>WYNIK</div>
                <div>RÓŻNICA</div>
              </div>

              {rows.map(row => (
                <div className="ranking-row" key={row.athleteId}>
                  <div className="ranking-place">
                    {row.place}.
                  </div>

                  <div className="ranking-athlete">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <div style={{ fontSize: 20 }}>{row.avatar}</div>
                      <div>
                        {row.athleteName}
                        {row.proofImage && (
                          <button
                            type="button"
                            onClick={() => setPreviewImage(row.proofImage!)}
                            style={{
                              marginLeft: 8,
                              background: '#16354d',
                              border: '1px solid #2b648f',
                              color: '#7dd3fc',
                              borderRadius: 6,
                              padding: '2px 7px',
                              fontSize: 11,
                              fontWeight: 700
                            }}
                          >
                            📷 Dowód
                          </button>
                        )}
                      </div>
                    </div>
                    {row.note && (
                      <div className="small-label" style={{ fontStyle: 'italic', marginTop: 2 }}>
                        „{row.note}”
                      </div>
                    )}
                  </div>

                  <div className="ranking-value">
                    {formatNumber(row.value)} {unit}
                  </div>

                  <div className="ranking-gap">
                    {row.gap === null
                      ? '—'
                      : `${formatNumber(row.gap)} ${unit}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    )
  }

  function renderCanadianRankingTable() {
    const ranking = getMatchRankingRows('points')

    if (ranking.length === 0) {
      return (
        <div className="empty-state">
          Brak rozegranych meczów. Dodaj pierwszy mecz w zakładce <strong>Mecze</strong>, aby wygenerować klasyfikację.
        </div>
      )
    }

    return (
      <div className="test-card" style={{ padding: '14px 18px' }}>
        <div className="table-scroll">
          <div className="match-table-inner">
            <div className="match-rank-header">
              <div>MIEJSCE</div>
              <div>ZAWODNIK</div>
              <div className="num-col">MECZE</div>
              <div className="num-col">BR.</div>
              <div className="num-col">AS.</div>
              <div className="num-col">CZ. KONTA</div>
              <div className="num-col">PKT</div>
              <div className="num-col">ŚR. ZAANG.</div>
            </div>

            {ranking.map(row => (
              <div className="match-rank-row" key={row.athleteId}>
                <div className="ranking-place">{row.place}.</div>
                <div className="ranking-athlete">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 20 }}>{row.avatar}</div>
                    <div>
                      <div>{row.athleteName}</div>
                      <div className="small-label" style={{ fontSize: 11, marginTop: 2 }}>{row.position}</div>
                    </div>
                  </div>
                </div>
                <div className="num-col">{row.matches}</div>
                <div className="num-col" style={{ fontWeight: 700 }}>{row.goals}</div>
                <div className="num-col" style={{ fontWeight: 700 }}>{row.assists}</div>
                <div className="num-col" style={{ fontWeight: 700, color: row.cleanSheets > 0 ? '#7dd3fc' : '#64748b' }}>
                  {row.cleanSheets}
                </div>
                <div className="num-col">
                  <span className="points-pill">{row.points}</span>
                </div>
                <div className="num-col" style={{ fontWeight: 700, color: row.avgEngagement !== null ? '#86efac' : '#64748b' }}>
                  {row.avgEngagement !== null ? `${row.avgEngagement.toFixed(1)}/10` : '—'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  function getAsymmetryColor(value: number) {
    if (value <= asymmetrySettings.greenMax) return '#86efac'
    if (value <= asymmetrySettings.yellowMax) return '#fcd34d'
    return '#fca5a5'
  }

  function getAsymmetryLabel(value: number) {
    if (value <= asymmetrySettings.greenMax) return 'niewielka'
    if (value <= asymmetrySettings.yellowMax) return 'umiarkowana'
    return 'duża'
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

  function getPageTitle() {
    if (selectedAthlete) return `Profil: ${selectedAthlete.name}`
    if (active === 'Testy sportowe' && testCategoryView !== null) {
      return testCategoryView === 'physical' ? 'Testy fizyczne' : 'Testy techniczne'
    }
    if (active === 'Analityka' && analyticsSection !== null) {
      if (analyticsSection === 'matches') return 'Analityka: Mecze'
      if (analyticsSection === 'physical') return 'Analityka: Testy i trening fizyczny'
      if (analyticsSection === 'technical') return 'Analityka: Testy techniczne'
      if (analyticsSection === 'gym') return 'Analityka: Moja Siłownia'
      if (analyticsSection === 'trainings') return 'Analityka: Dziennik Treningów'
    }
    if (active === 'Siłownia') return 'Siłownia (Strefa Trenera)'
    if (active === 'Treningi') return 'Treningi (Konspekty i Notatnik)'
    if (active === 'Wyzwania') return 'Wyzwania Drużyny'
    if (active === 'Rating zawodników') return 'Rating zawodników (Ogólny i Tygodniowy)'
    return active
  }

  const visibleTests = tests.filter(
    test => (test.category ?? 'physical') === testCategoryView
  )

  const physicalTests = tests.filter(test => (test.category ?? 'physical') === 'physical')
  const technicalTests = tests.filter(test => test.category === 'technical')

  const totalTeamGoals = matches.reduce(
    (sum, m) => sum + m.playerStats.reduce((s, ps) => s + ps.goals, 0),
    0
  )
  const totalTeamAssists = matches.reduce(
    (sum, m) => sum + m.playerStats.reduce((s, ps) => s + ps.assists, 0),
    0
  )

  const allMatchEngagements = matches.flatMap(m =>
    m.playerStats
      .map(ps => ps.engagement)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  )
  const allMatchFatigues = matches.flatMap(m =>
    m.playerStats
      .map(ps => ps.fatigue)
      .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
  )
  const globalAvgEngagement =
    allMatchEngagements.length > 0
      ? allMatchEngagements.reduce((a, b) => a + b, 0) / allMatchEngagements.length
      : null
  const globalAvgFatigue =
    allMatchFatigues.length > 0
      ? allMatchFatigues.reduce((a, b) => a + b, 0) / allMatchFatigues.length
      : null

  const avgTrainingRating =
    trainingNotes.length > 0
      ? trainingNotes.reduce((sum, t) => sum + t.rating, 0) / trainingNotes.length
      : null

  const activeChallenges = challenges.filter(c => c.active)
  const featuredChallenge = activeChallenges[0] ?? challenges[0] ?? null

  const liveWeeklyEntries = athletes.map(a =>
    calculateLiveWeeklyRating(a, weekStartInput, weekEndInput)
  )
  const liveGroupAverage =
    liveWeeklyEntries.length > 0
      ? liveWeeklyEntries.reduce(
          (sum, e) => sum + (e.displayRating ?? e.finalRating),
          0
        ) / liveWeeklyEntries.length
      : null

  const { rows: overallRatingRows, overallGroupAverage } = getOverallPlayerRatings()

  const gymRecords = getGymPersonalRecords()

  // =========================================================================
  // EKRAN POWITALNY (BRAMKA WYBORU ROLI: TRENER + PIN / ZAWODNIK)
  // =========================================================================
  if (!surveyMode && !coachAuthenticated) {
    return (
      <div className="app-shell" style={{ padding: '42px 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; background: #080f1c; color: #f1f5f9; display: block !important; }
          #root { width: 100%; max-width: none; margin: 0; padding: 0; text-align: left; }
          h1, h2, h3 { color: #f1f5f9 !important; }
          button, input, select { font: inherit; }
          button { cursor: pointer; }
          .app-shell {
            min-height: 100vh; background: #080f1c; color: #f1f5f9;
            font-family: Arial, sans-serif;
          }
          .gate-wrap {
            width: 100%; max-width: 560px; margin: 0 auto;
          }
          .panel {
            background: #111e30; border: 1px solid #223650;
            border-radius: 18px; padding: 28px;
          }
          .role-grid {
            display: grid; grid-template-columns: repeat(2, 1fr); gap: 14px; margin-top: 20px;
          }
          .role-card {
            text-align: left; background: linear-gradient(135deg, #132c45, #0e2034);
            border: 1px solid #284b73; border-radius: 15px; padding: 22px 18px;
            color: #f1f5f9; transition: .2s;
          }
          .role-card:hover {
            transform: translateY(-3px); border-color: #38bdf8;
            background: linear-gradient(135deg, #173756, #112740);
          }
          .field {
            display: block; width: 100%; padding: 13px 14px;
            border-radius: 10px; background: #091321;
            border: 1px solid #2b405b; color: white; margin-top: 8px; outline: none;
          }
          .field:focus { border-color: #38bdf8; }
          .primary {
            width: 100%;
            background: linear-gradient(110deg, #0284c7, #0ea5e9);
            color: white; border: 0; border-radius: 10px;
            padding: 14px 18px; font-weight: bold; font-size: 15px;
          }
          .secondary {
            background: #1e2f45; color: #cbd5e1;
            border: 1px solid #334a66; border-radius: 9px; padding: 10px 14px; font-size: 13px;
          }
          .muted { color: #94a3b8; }
          @media(max-width: 500px) {
            .role-grid { grid-template-columns: 1fr; }
          }
        `}</style>

        <div className="gate-wrap">
          <div style={{ textAlign: 'center', marginBottom: 22 }}>
            <div style={{ fontSize: 24, fontWeight: 900, letterSpacing: 1 }}>
              ATHLETE<span style={{ color: '#38bdf8' }}> TRACKER</span>
            </div>
            <div style={{ color: '#64748b', fontSize: 10, letterSpacing: 2, marginTop: 6 }}>
              SPORT PERFORMANCE SYSTEM
            </div>
            <div style={{ fontSize: 11, color: cloudStatus === 'synced' ? '#86efac' : '#fcd34d', marginTop: 8 }}>
              {cloudStatus === 'synced' && '☁️ Połączono z chmurą na żywo'}
              {cloudStatus === 'loading' && '⏳ Łączenie z chmurą...'}
              {cloudStatus === 'error' && `⚠️ Błąd chmury: ${cloudErrorMsg}`}
            </div>
          </div>

          <div className="panel">
            {roleGateStep === 'select' ? (
              <>
                <div style={{ color: '#38bdf8', fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>
                  WYBÓR DOSTĘPU
                </div>
                <h1 style={{ fontSize: 22, margin: '6px 0 8px' }}>Wybierz swój panel</h1>
                <p className="muted" style={{ fontSize: 13, margin: 0, lineHeight: 1.6 }}>
                  Dostęp do Dashboardu i zarządzania drużyną jest chroniony kodem PIN Trenera. Zawodnicy logują się swoim indywidualnym PIN-em.
                </p>

                <div className="role-grid">
                  <button
                    type="button"
                    className="role-card"
                    onClick={() => {
                      setRoleGateStep('coach-pin')
                      setGateCoachPinInput('')
                      setGateCoachPinError('')
                    }}
                  >
                    <div style={{ fontSize: 30, marginBottom: 12 }}>👔</div>
                    <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>Panel Trenera</div>
                    <div className="muted" style={{ fontSize: 12, lineHeight: 1.5 }}>
                      Dashboard, zawodnicy, ratingi, mecze, testy i konspekty (wymaga PIN-u trenera).
                    </div>
                  </button>

                  <button
                    type="button"
                    className="role-card"
                    onClick={() => openPlayerPortal(challenges.length > 0 ? 'challenge' : 'match')}
                  >
                    <div style={{ fontSize: 30, marginBottom: 12 }}>⚽</div>
                    <div style={{ fontSize: 17, fontWeight: 800, marginBottom: 6 }}>Strefa Zawodnika</div>
                    <div className="muted" style={{ fontSize: 12, lineHeight: 1.5 }}>
                      Twoje statystyki, zaangażowanie (Trener vs Ja), ankiety, testy oraz uwagi trenera.
                    </div>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ color: '#38bdf8', fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>
                    AUTORYZACJA TRENERA
                  </div>
                  <button
                    type="button"
                    className="secondary"
                    style={{ padding: '6px 11px', fontSize: 12 }}
                    onClick={() => {
                      setRoleGateStep('select')
                      setGateCoachPinError('')
                    }}
                  >
                    ← Wróć
                  </button>
                </div>

                <h2 style={{ fontSize: 20, margin: '4px 0 8px' }}>🔒 Wpisz PIN Trenera</h2>
                <p className="muted" style={{ fontSize: 13, margin: '0 0 14px', lineHeight: 1.5 }}>
                  Podaj kod PIN trenera, aby odblokować Dashboard i zarządzanie drużyną.
                </p>

                <input
                  className="field"
                  type="password"
                  inputMode="numeric"
                  autoFocus
                  placeholder="Wpisz PIN Trenera..."
                  value={gateCoachPinInput}
                  onChange={e => {
                    setGateCoachPinInput(e.target.value)
                    setGateCoachPinError('')
                  }}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handleCoachGateLogin()
                  }}
                />

                {gateCoachPinError && (
                  <div style={{ color: '#fca5a5', fontSize: 12, marginTop: 8, fontWeight: 700 }}>
                    {gateCoachPinError}
                  </div>
                )}

                <div style={{ marginTop: 18 }}>
                  <button type="button" className="primary" onClick={handleCoachGateLogin}>
                    🔓 Wejdź do Dashboardu Trenera
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    )
  }

  // =========================================================================
  // IZOLOWANY WIDOK ZAWODNIKA
  // =========================================================================
  if (surveyMode) {
    const activeAthleteObj =
      loggedInAthleteId !== null
        ? athletes.find(a => a.id === loggedInAthleteId) ?? null
        : null

    const loggedInOverallInfo = activeAthleteObj
      ? overallRatingRows.find(r => r.athleteId === activeAthleteObj.id) ?? null
      : null

    const loggedInAthleteHistory = activeAthleteObj
      ? weeklyRatings
          .map(w => {
            const entry = w.entries.find(e => e.athleteId === activeAthleteObj.id)
            return entry
              ? {
                  weekId: w.id,
                  label: w.label,
                  weekStart: w.weekStart,
                  weekEnd: w.weekEnd,
                  groupAverage: w.groupAverage,
                  entry
                }
              : null
          })
          .filter((item): item is NonNullable<typeof item> => item !== null)
      : []

    const lastWeekRatingItem = loggedInAthleteHistory[0] ?? null
    const lastWeekRatingValue = lastWeekRatingItem
      ? (lastWeekRatingItem.entry.displayRating ?? lastWeekRatingItem.entry.finalRating)
      : null

    const loggedInGoalsCount = activeAthleteObj
      ? matches.reduce((sum, m) => {
          const st = m.playerStats.find(ps => ps.athleteId === activeAthleteObj.id)
          return sum + (st?.goals ?? 0)
        }, 0)
      : 0

    const loggedInAssistsCount = activeAthleteObj
      ? matches.reduce((sum, m) => {
          const st = m.playerStats.find(ps => ps.athleteId === activeAthleteObj.id)
          return sum + (st?.assists ?? 0)
        }, 0)
      : 0

    const loggedInCleanSheetsCount = activeAthleteObj
      ? matches.reduce((sum, m) => {
          const st = m.playerStats.find(ps => ps.athleteId === activeAthleteObj.id)
          return sum + (st?.cleanSheet ? 1 : 0)
        }, 0)
      : 0

    // Zaangażowanie MECZOWE: Trener vs Ja
    const matchEngCoachList = activeAthleteObj
      ? matches
          .map(m => m.playerStats.find(ps => ps.athleteId === activeAthleteObj.id)?.coachMatchEngagementRating)
          .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : []
    const avgMatchEngCoach =
      matchEngCoachList.length > 0
        ? matchEngCoachList.reduce((a, b) => a + b, 0) / matchEngCoachList.length
        : null

    const matchEngSelfList = activeAthleteObj
      ? matches
          .map(m => m.playerStats.find(ps => ps.athleteId === activeAthleteObj.id)?.engagement)
          .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
      : []
    const avgMatchEngSelf =
      matchEngSelfList.length > 0
        ? matchEngSelfList.reduce((a, b) => a + b, 0) / matchEngSelfList.length
        : null

    // Zaangażowanie TRENINGOWE: Trener (po treningach) vs Ja (po całym tygodniu)
    const trainEngCoachList = activeAthleteObj
      ? trainingNotes
          .map(t => {
            const rec = t.attendance?.find(a => a.athleteId === activeAthleteObj.id)
            return rec?.present && typeof rec.coachEngagement === 'number' ? rec.coachEngagement : null
          })
          .filter((v): v is number => v !== null)
      : []
    const avgTrainEngCoach =
      trainEngCoachList.length > 0
        ? trainEngCoachList.reduce((a, b) => a + b, 0) / trainEngCoachList.length
        : null

    const trainEngSelfList = activeAthleteObj
      ? playerTrainingSurveys
          .filter(s => s.athleteId === activeAthleteObj.id)
          .map(s => s.engagement)
      : []
    const avgTrainEngSelf =
      trainEngSelfList.length > 0
        ? trainEngSelfList.reduce((a, b) => a + b, 0) / trainEngSelfList.length
        : null

    // Frekwencja: automatycznie z jednostek treningowych (jeśli wpisano obecność), w przeciwnym razie z weeklyRatings
    const recordedTrainingSessions = activeAthleteObj
      ? trainingNotes.filter(
          t => Array.isArray(t.attendance) && t.attendance.some(a => a.athleteId === activeAthleteObj.id)
        )
      : []

    let totalAttendedTrainings = 0
    let totalPlannedTrainings = 0
    if (recordedTrainingSessions.length > 0 && activeAthleteObj) {
      totalPlannedTrainings = recordedTrainingSessions.length
      totalAttendedTrainings = recordedTrainingSessions.filter(t =>
        t.attendance?.some(a => a.athleteId === activeAthleteObj.id && a.present)
      ).length
    } else {
      totalAttendedTrainings = loggedInAthleteHistory.reduce(
        (sum, item) => sum + (item.entry.attendedSessions ?? 0),
        0
      )
      totalPlannedTrainings = loggedInAthleteHistory.reduce(
        (sum, item) => sum + (item.entry.plannedSessions ?? 0),
        0
      )
    }
    const attendancePercentage =
      totalPlannedTrainings > 0
        ? Math.round((totalAttendedTrainings / totalPlannedTrainings) * 100)
        : null

    const playerTestSummaries: PlayerTestSummary[] = activeAthleteObj
      ? tests
          .map((test): PlayerTestSummary | null => {
            const myMeasurements = measurements
              .filter(m => m.athleteId === activeAthleteObj.id && m.testId === test.id)
              .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

            if (myMeasurements.length === 0) return null

            const latest = myMeasurements[0]
            const latestAnalysis = getMeasurementAnalysis(latest, test)

            if (test.type === 'single') {
              const ranking = getRankingRows(test, 'single')
              const myRankRow = ranking.find(r => r.athleteId === activeAthleteObj.id)
              return {
                kind: 'single',
                test,
                latestDate: latest.date,
                bestValue: myRankRow ? myRankRow.value : latestAnalysis.best,
                place: myRankRow?.place ?? null,
                totalParticipants: ranking.length,
                gapToAhead: myRankRow?.gap ?? null
              }
            }

            const leftRank = getRankingRows(test, 'left')
            const rightRank = getRankingRows(test, 'right')
            const asymRank = getRankingRows(test, 'asymmetry')
            const myLeft = leftRank.find(r => r.athleteId === activeAthleteObj.id)
            const myRight = rightRank.find(r => r.athleteId === activeAthleteObj.id)
            const myAsym = asymRank.find(r => r.athleteId === activeAthleteObj.id)
            return {
              kind: 'bilateral',
              test,
              latestDate: latest.date,
              leftBest: myLeft ? myLeft.value : latestAnalysis.left,
              rightBest: myRight ? myRight.value : latestAnalysis.right,
              asymmetryBest: myAsym ? myAsym.value : latestAnalysis.asymmetry,
              leftPlace: myLeft?.place ?? null,
              rightPlace: myRight?.place ?? null,
              asymPlace: myAsym?.place ?? null,
              totalParticipants: Math.max(leftRank.length, rightRank.length, asymRank.length)
            }
          })
          .filter((item): item is PlayerTestSummary => item !== null)
      : []

    const playerEligibleMatches = activeAthleteObj
      ? matches.filter(m => m.playerStats.some(ps => ps.athleteId === activeAthleteObj.id))
      : []

    const activeSurveyMatch =
      playerEligibleMatches.find(m => m.id === Number(surveyMatchId)) ??
      playerEligibleMatches[0] ??
      null

    const activeMatchPlayerStat =
      activeAthleteObj && activeSurveyMatch
        ? activeSurveyMatch.playerStats.find(ps => ps.athleteId === activeAthleteObj.id) ?? null
        : null

    const selectedPlayerChallenge = challenges.find(c => c.id === Number(playerChallengeId))

    const playerTrainWeekRange = getWeekRangeForDate(playerTrainWeekStart)
    const myTrainWeekHistory = activeAthleteObj
      ? playerTrainingSurveys.filter(s => s.athleteId === activeAthleteObj.id)
      : []

    return (
      <div className="app-shell" style={{ padding: '32px 16px' }}>
        <style>{`
          * { box-sizing: border-box; }
          body { margin: 0; background: #080f1c; color: #f1f5f9; display: block !important; }
          #root { width: 100%; max-width: none; margin: 0; padding: 0; text-align: left; }
          h1, h2, h3, h4 { color: #f1f5f9 !important; }
          code {
            background: #142a44; color: #7dd3fc; border: 1px solid #284b73;
            padding: 2px 7px; border-radius: 6px; font-family: inherit; font-weight: 700; font-size: 12px;
          }
          button, input, select, textarea { font: inherit; }
          button { cursor: pointer; }
          .app-shell {
            min-height: 100vh; background: #080f1c; color: #f1f5f9;
            font-family: Arial, sans-serif;
          }
          .survey-container {
            max-width: 680px; margin: 0 auto;
          }
          .panel {
            background: #111e30; border: 1px solid #223650;
            border-radius: 18px; padding: 24px; margin-bottom: 18px;
          }
          .field {
            display: block; width: 100%; padding: 13px 14px;
            border-radius: 10px; background: #091321;
            border: 1px solid #2b405b; color: white; margin-top: 8px; outline: none;
          }
          .field:focus { border-color: #38bdf8; }
          .primary {
            width: 100%;
            background: linear-gradient(110deg, #0284c7, #0ea5e9);
            color: white; border: 0; border-radius: 10px;
            padding: 14px 18px; font-weight: bold; font-size: 15px;
          }
          .secondary {
            background: #1e2f45; color: #cbd5e1;
            border: 1px solid #334a66; border-radius: 9px; padding: 9px 14px; font-size: 12px;
          }
          .kpi-grid-stats {
            display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; margin-bottom: 12px;
          }
          .eng-compare-grid {
            display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 16px;
          }
          .kpi-card {
            background: #0b1727; border: 1px solid #243952;
            border-radius: 12px; padding: 13px;
          }
          .kpi-label {
            font-size: 11px; color: #94a3b8; font-weight: 700;
          }
          .kpi-val {
            font-size: 22px; font-weight: 900; margin-top: 4px; color: #38bdf8;
          }
          .tiles-grid-menu {
            display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin-bottom: 6px;
          }
          .tile-btn {
            background: #0b1727; border: 1px solid #243952; border-radius: 13px;
            padding: 14px 10px; text-align: center; color: #cbd5e1; transition: .18s;
          }
          .tile-btn:hover { border-color: #38bdf8; }
          .tile-btn.active {
            background: linear-gradient(135deg, #133552, #10253b);
            border-color: #38bdf8; color: #f1f5f9;
            box-shadow: 0 0 0 1px #38bdf855;
          }
          .slider-box {
            background: #0b1727; border: 1px solid #243952;
            border-radius: 12px; padding: 15px; margin-top: 14px;
          }
          .coach-feedback-box {
            margin-top: 12px; padding: 13px 15px; border-radius: 10px;
            background: #172038; border: 1px solid #3b82f6;
            color: #e0f2fe; font-size: 13px; line-height: 1.6;
          }
          .beyond-pill {
            display: inline-block; padding: 4px 10px; border-radius: 999px;
            background: #3b1954; border: 1px solid #c084fc;
            color: #f3e8ff; font-size: 11px; font-weight: 800;
          }
          .place-pill {
            display: inline-block; padding: 4px 11px; border-radius: 8px;
            background: #143652; border: 1px solid #2b648f;
            color: #7dd3fc; font-size: 12px; font-weight: 800;
          }
          .range-input {
            width: 100%; margin-top: 10px; accent-color: #38bdf8; cursor: pointer;
          }
          .muted { color: #94a3b8; }
          .pin-overlay {
            position: fixed; inset: 0; background: rgba(4, 9, 18, 0.88);
            display: flex; align-items: center; justify-content: center;
            padding: 16px; z-index: 9999;
          }
          .pin-card {
            width: 100%; max-width: 380px; background: #111e30;
            border: 1px solid #2b4566; border-radius: 16px; padding: 24px;
          }
          @media(max-width: 520px) {
            .kpi-grid-stats { grid-template-columns: repeat(2, 1fr); }
            .eng-compare-grid { grid-template-columns: 1fr; }
          }
        `}</style>

        {pinModalOpen && (
          <div className="pin-overlay" onClick={() => setPinModalOpen(false)}>
            <div className="pin-card" onClick={e => e.stopPropagation()}>
              <div style={{ color: '#38bdf8', fontSize: 10, fontWeight: 800, letterSpacing: 1.5 }}>
                STREFA CHRONIONA
              </div>
              <h3 style={{ margin: '6px 0 8px' }}>🔒 Wpisz PIN Trenera</h3>
              <p className="muted" style={{ fontSize: 13, margin: '0 0 12px', lineHeight: 1.5 }}>
                Dostęp do panelu zarządzania, notatek trenera i tworzenia wyzwań wymaga podania kodu PIN.
              </p>
              <input
                className="field"
                type="password"
                inputMode="numeric"
                autoFocus
                placeholder="Wpisz PIN..."
                value={pinAttemptInput}
                onChange={e => setPinAttemptInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Enter') verifyCoachPinAndExitSurvey()
                }}
              />
              {pinError && (
                <div style={{ color: '#fca5a5', fontSize: 12, marginTop: 8, fontWeight: 700 }}>
                  {pinError}
                </div>
              )}
              <div style={{ display: 'flex', gap: 10, marginTop: 16 }}>
                <button
                  type="button"
                  className="primary"
                  style={{ padding: '11px 14px', fontSize: 13 }}
                  onClick={verifyCoachPinAndExitSurvey}
                >
                  Odblokuj panel
                </button>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setPinModalOpen(false)}
                >
                  Anuluj
                </button>
              </div>
            </div>
          </div>
        )}

        <div className="survey-container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18, gap: 10, flexWrap: 'wrap' }}>
            <div>
              <div style={{ color: '#38bdf8', fontSize: 10, fontWeight: 800, letterSpacing: 2 }}>
                ATHLETE TRACKER • WIDOK ZAWODNIKA
              </div>
              <h1 style={{ fontSize: 22, margin: '6px 0 0' }}>Strefa Zawodnika</h1>
              <div style={{ fontSize: 11, color: cloudStatus === 'synced' ? '#86efac' : '#fcd34d', marginTop: 4 }}>
                {cloudStatus === 'synced' && '☁️ Połączono z chmurą na żywo'}
                {cloudStatus === 'saving' && '⏳ Zapisywanie do chmury...'}
                {cloudStatus === 'loading' && '⏳ Wczytywanie danych...'}
                {cloudStatus === 'error' && `⚠️ Błąd chmury: ${cloudErrorMsg}`}
              </div>
            </div>
            <button className="secondary" onClick={requestCoachPanelAccess}>
              🔒 Panel Trenera
            </button>
          </div>

          {!activeAthleteObj ? (
            <div className="panel">
              <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 800, letterSpacing: 1.2 }}>
                LOGOWANIE DO STREFY ZAWODNIKA
              </div>
              <h2 style={{ margin: '6px 0 8px', fontSize: 20 }}>Wybierz swoje nazwisko i wpisz PIN</h2>
              <p className="muted" style={{ fontSize: 13, lineHeight: 1.6, marginTop: 0 }}>
                Najpierw wybierz siebie z listy i wpisz swój indywidualny PIN. Dopiero wtedy odblokujesz swoje kafelki (ankiety meczowe, tydzień treningowy, wyzwania, testy, rating oraz statystyki).
              </p>

              <label style={{ display: 'block', marginTop: 14 }}>
                <span className="muted" style={{ fontSize: 13 }}>1. Wybierz zawodnika z listy</span>
                <select
                  className="field"
                  value={portalLoginAthleteId}
                  onChange={e => {
                    setPortalLoginAthleteId(e.target.value)
                    setPortalLoginError('')
                  }}
                >
                  <option value="">Wybierz z listy...</option>
                  {athletes.map(a => (
                    <option key={a.id} value={a.id}>
                      {a.name} ({a.position})
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'block', marginTop: 16 }}>
                <span className="muted" style={{ fontSize: 13 }}>2. Wpisz swój PIN</span>
                <input
                  className="field"
                  type="password"
                  inputMode="numeric"
                  maxLength={8}
                  value={portalLoginPinInput}
                  onChange={e => setPortalLoginPinInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') handlePortalLogin()
                  }}
                  placeholder="Wpisz swój kod PIN..."
                />
              </label>

              {portalLoginError && (
                <div style={{ color: '#fca5a5', fontSize: 12, marginTop: 10, fontWeight: 700 }}>
                  {portalLoginError}
                </div>
              )}

              <div style={{ marginTop: 20 }}>
                <button className="primary" onClick={handlePortalLogin}>
                  🔓 Wejdź do swojego panelu
                </button>
              </div>
            </div>
          ) : (
            <>
              <div className="panel" style={{ padding: '18px 20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1 }}>
                    <div style={{ fontSize: 48, lineHeight: 1 }}>{activeAthleteObj.avatar ?? '⚽'}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 11, color: '#86efac', fontWeight: 800, letterSpacing: 1 }}>
                        ZALOGOWANY ZAWODNIK
                      </div>
                      {editingPlayerProfile ? (
                        <div style={{ marginTop: 8, display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <input
                            type="text"
                            value={editingPlayerName}
                            onChange={e => setEditingPlayerName(e.target.value)}
                            style={{
                              padding: '6px 8px',
                              background: '#0b1727',
                              border: '1px solid #0ea5e9',
                              borderRadius: 4,
                              color: '#e2e8f0',
                              fontSize: 13,
                              maxWidth: 200
                            }}
                            maxLength={30}
                            placeholder="Nazwa"
                          />
                          <input
                            type="number"
                            min="0"
                            max="99"
                            value={editingPlayerPin}
                            onChange={e => setEditingPlayerPin(e.target.value)}
                            style={{
                              padding: '6px 8px',
                              background: '#0b1727',
                              border: '1px solid #0ea5e9',
                              borderRadius: 4,
                              color: '#e2e8f0',
                              fontSize: 13,
                              maxWidth: 100
                            }}
                            placeholder="Numer (0-99)"
                          />
                          <div style={{ display: 'flex', gap: 8 }}>
                            <button
                              type="button"
                              onClick={savePlayerProfile}
                              style={{
                                padding: '4px 10px',
                                fontSize: 11,
                                background: '#0ea5e9',
                                color: '#0b1727',
                                border: 'none',
                                borderRadius: 4,
                                cursor: 'pointer',
                                fontWeight: 'bold'
                              }}
                            >
                              Zapisz
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingPlayerProfile(false)
                                setEditingPlayerName('')
                                setEditingPlayerPin('')
                              }}
                              style={{
                                padding: '4px 10px',
                                fontSize: 11,
                                background: '#243952',
                                color: '#94a3b8',
                                border: 'none',
                                borderRadius: 4,
                                cursor: 'pointer'
                              }}
                            >
                              Anuluj
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <div style={{ fontSize: 19, fontWeight: 800, marginTop: 2 }}>
                            {activeAthleteObj.name}{' '}
                            <span className="muted" style={{ fontSize: 13, fontWeight: 400 }}>
                              • {activeAthleteObj.jerseyNumber}
                            </span>
                          </div>
                          <div className="muted" style={{ fontSize: 12, marginTop: 4 }}>
                            {activeAthleteObj.position}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {!editingPlayerProfile && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlayerProfile(true)
                          setEditingPlayerName(activeAthleteObj.name)
                          setEditingPlayerPin(activeAthleteObj.jerseyNumber || '')
                        }}
                        style={{
                          padding: '6px 12px',
                          fontSize: 11,
                          background: '#0ea5e9',
                          color: '#0b1727',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        ✎ Edytuj
                      </button>
                    )}
                    <button className="secondary" onClick={logoutFromPlayerPortal}>
                      Wyloguj / Zmień gracza
                    </button>
                  </div>
                </div>

                {/* Statystyki główne */}
                <div className="kpi-grid-stats">
                  <div className="kpi-card">
                    <div className="kpi-label">⚽ Bramki</div>
                    <div className="kpi-val">{loggedInGoalsCount}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">👟 Asysty</div>
                    <div className="kpi-val">{loggedInAssistsCount}</div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">📊 Frekwencja</div>
                    <div className="kpi-val" style={{ color: '#86efac' }}>
                      {attendancePercentage !== null ? `${attendancePercentage}%` : '—'}
                    </div>
                    {totalPlannedTrainings > 0 && (
                      <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>
                        {totalAttendedTrainings}/{totalPlannedTrainings} treningów
                      </div>
                    )}
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">📅 Rating (ubiegły tydzień)</div>
                    <div className="kpi-val" style={{ color: '#fcd34d' }}>
                      {lastWeekRatingValue !== null ? lastWeekRatingValue.toFixed(1) : '—'}
                    </div>
                  </div>
                  <div className="kpi-card">
                    <div className="kpi-label">⭐ Rating ogólny</div>
                    <div className="kpi-val" style={{ color: '#7dd3fc' }}>
                      {loggedInOverallInfo ? loggedInOverallInfo.overallRating.toFixed(1) : '—'}
                    </div>
                  </div>
                  {(activeAthleteObj.position === 'Bramkarz' || loggedInCleanSheetsCount > 0) && (
                    <div className="kpi-card">
                      <div className="kpi-label">🧤 Czyste konta</div>
                      <div className="kpi-val" style={{ color: '#c084fc' }}>
                        {loggedInCleanSheetsCount}
                      </div>
                    </div>
                  )}
                </div>

                {/* Porównanie Zaangażowania: Mecze vs Treningi (Trener vs Ja) */}
                <div className="eng-compare-grid">
                  <div className="kpi-card">
                    <div className="kpi-label">🏆 Śr. zaangażowanie — MECZE</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8, gap: 8 }}>
                      <div>
                        <span className="muted" style={{ fontSize: 11 }}>Trener: </span>
                        <strong style={{ fontSize: 18, color: '#7dd3fc' }}>
                          {avgMatchEngCoach !== null ? `${avgMatchEngCoach.toFixed(1)}` : '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="muted" style={{ fontSize: 11 }}>Ja: </span>
                        <strong style={{ fontSize: 18, color: '#86efac' }}>
                          {avgMatchEngSelf !== null ? `${avgMatchEngSelf.toFixed(1)}` : '—'}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="kpi-card">
                    <div className="kpi-label">🏃 Śr. zaangażowanie — TRENINGI</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 8, gap: 8 }}>
                      <div>
                        <span className="muted" style={{ fontSize: 11 }}>Trener: </span>
                        <strong style={{ fontSize: 18, color: '#7dd3fc' }}>
                          {avgTrainEngCoach !== null ? `${avgTrainEngCoach.toFixed(1)}` : '—'}
                        </strong>
                      </div>
                      <div>
                        <span className="muted" style={{ fontSize: 11 }}>Ja: </span>
                        <strong style={{ fontSize: 18, color: '#86efac' }}>
                          {avgTrainEngSelf !== null ? `${avgTrainEngSelf.toFixed(1)}` : '—'}
                        </strong>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SYLWETKA ZAWODNIKA - pod KPI, nad kaflikami */}
                <div style={{
                  display: 'flex',
                  justifyContent: 'center',
                  marginTop: 24,
                  marginBottom: 24,
                  paddingTop: 24,
                  borderTop: '1px solid #243952'
                }}>
                  <PlayerSilhouetteCard
                    athleteId={activeAthleteObj.id}
                    athleteName={activeAthleteObj.name}
                    athleteJerseyNumber={activeAthleteObj.jerseyNumber || '?'}
                    goalsHead={getPlayerGoalsByBody(activeAthleteObj.id).head}
                    goalsLeftFoot={getPlayerGoalsByBody(activeAthleteObj.id).leftFoot}
                    goalsRightFoot={getPlayerGoalsByBody(activeAthleteObj.id).rightFoot}
                    isEditable={false}
                  />
                </div>

                {/* Kafelki modułów */}
                <div className="tiles-grid-menu">
                  <button
                    type="button"
                    className={`tile-btn ${playerPortalTab === 'match' ? 'active' : ''}`}
                    onClick={() => {
                      setPlayerPortalTab('match')
                      setSurveySubmittedBanner(null)
                      const mId = surveyMatchId || (playerEligibleMatches[0] ? String(playerEligibleMatches[0].id) : '')
                      setSurveyMatchId(mId)
                      syncPlayerDraftForMatch(activeAthleteObj.id, mId)
                    }}
                  >
                    <div style={{ fontSize: 20 }}>⚽</div>
                    <div style={{ fontWeight: 800, fontSize: 13, marginTop: 6 }}>Ankieta po meczu</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>Gra i zaangażowanie meczowe</div>
                  </button>

                  <button
                    type="button"
                    className={`tile-btn ${playerPortalTab === 'trainingWeek' ? 'active' : ''}`}
                    onClick={() => {
                      setPlayerPortalTab('trainingWeek')
                      setSurveySubmittedBanner(null)
                      syncPlayerDraftForTrainingWeek(activeAthleteObj.id, playerTrainWeekStart)
                    }}
                  >
                    <div style={{ fontSize: 20 }}>🏃</div>
                    <div style={{ fontWeight: 800, fontSize: 13, marginTop: 6 }}>Tydzień treningowy</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>Samoocena treningów</div>
                  </button>

                  <button
                    type="button"
                    className={`tile-btn ${playerPortalTab === 'tests' ? 'active' : ''}`}
                    onClick={() => {
                      setPlayerPortalTab('tests')
                      setSurveySubmittedBanner(null)
                    }}
                  >
                    <div style={{ fontSize: 20 }}>📋</div>
                    <div style={{ fontWeight: 800, fontSize: 13, marginTop: 6 }}>Testy i moje miejsce</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>Wyniki i pozycja w grupie</div>
                  </button>

                  <button
                    type="button"
                    className={`tile-btn ${playerPortalTab === 'challenge' ? 'active' : ''}`}
                    onClick={() => {
                      setPlayerPortalTab('challenge')
                      setSurveySubmittedBanner(null)
                    }}
                  >
                    <div style={{ fontSize: 20 }}>🔥</div>
                    <div style={{ fontWeight: 800, fontSize: 13, marginTop: 6 }}>Wyzwania ({activeChallenges.length})</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>Wynik i dowód foto</div>
                  </button>

                  <button
                    type="button"
                    className={`tile-btn ${playerPortalTab === 'rating' ? 'active' : ''}`}
                    style={{ gridColumn: '1 / -1' }}
                    onClick={() => {
                      setPlayerPortalTab('rating')
                      setSurveySubmittedBanner(null)
                    }}
                  >
                    <div style={{ fontSize: 20 }}>⭐</div>
                    <div style={{ fontWeight: 800, fontSize: 13, marginTop: 6 }}>Rating i uwagi trenera</div>
                    <div className="muted" style={{ fontSize: 11, marginTop: 2 }}>Podsumowania tygodni i feedback indywidualny</div>
                  </button>
                </div>

              </div>

              {surveySubmittedBanner && (
                <div style={{
                  background: '#12372d',
                  border: '1px solid #21634b',
                  color: '#86efac',
                  padding: 15,
                  borderRadius: 12,
                  marginBottom: 18,
                  fontSize: 13,
                  lineHeight: 1.6
                }}>
                  ✓ {surveySubmittedBanner}
                </div>
              )}

              {playerPortalTab === 'trainingWeek' && (
                <div className="panel">
                  <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 800, letterSpacing: 1 }}>
                    SAMOOCENA CAŁEGO TYGODNIA TRENINGOWEGO
                  </div>
                  <h2 style={{ margin: '6px 0 8px', fontSize: 19 }}>🏃 Oceń swoje zaangażowanie na treningach</h2>
                  <p className="muted" style={{ fontSize: 13, marginTop: 0, lineHeight: 1.6 }}>
                    Wybierz dowolny dzień z tygodnia, który chcesz podsumować, i oceń swoje zaangażowanie na wszystkich treningach w tym tygodniu (1–10).
                  </p>

                  <label style={{ display: 'block', marginTop: 12 }}>
                    <span className="muted" style={{ fontSize: 13 }}>
                      Wybierz datę z ocenianego tygodnia (zakres: <strong>{playerTrainWeekRange.weekStart} – {playerTrainWeekRange.weekEnd}</strong>)
                    </span>
                    <input
                      className="field"
                      type="date"
                      value={playerTrainWeekStart}
                      onChange={e => {
                        const val = e.target.value
                        setPlayerTrainWeekStart(val)
                        setSurveySubmittedBanner(null)
                        const range = getWeekRangeForDate(val)
                        syncPlayerDraftForTrainingWeek(activeAthleteObj.id, range.weekStart)
                      }}
                    />
                  </label>

                  <div className="slider-box">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: 14 }}>🔥 Twoje zaangażowanie na treningach w tym tygodniu</strong>
                      <span style={{ fontSize: 20, fontWeight: 800, color: '#86efac' }}>
                        {playerTrainWeekEng} / 10
                      </span>
                    </div>
                    <input
                      className="range-input"
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={playerTrainWeekEng}
                      onChange={e => setPlayerTrainWeekEng(Number(e.target.value))}
                    />
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
                      <span>1 – słaba koncentracja</span>
                      <span>5 – poprawnie</span>
                      <span>10 – 100% na każdym treningu</span>
                    </div>
                  </div>

                  <label style={{ display: 'block', marginTop: 16 }}>
                    <span className="muted" style={{ fontSize: 13 }}>
                      Krótki komentarz z tygodnia treningowego (opcjonalnie)
                    </span>
                    <textarea
                      className="field"
                      rows={3}
                      value={playerTrainWeekNote}
                      onChange={e => setPlayerTrainWeekNote(e.target.value)}
                      placeholder="Np. Dobry tydzień motorycznie, muszę poprawić przyjęcie kierunkowe..."
                    />
                  </label>

                  <div style={{ marginTop: 20 }}>
                    <button className="primary" onClick={submitPlayerTrainingWeekSurvey}>
                      ✓ Zapisz ocenę tygodnia treningowego
                    </button>
                  </div>

                  {myTrainWeekHistory.length > 0 && (
                    <div style={{ marginTop: 22, borderTop: '1px solid #223650', paddingTop: 14 }}>
                      <div style={{ fontSize: 12, fontWeight: 800, color: '#94a3b8', marginBottom: 8 }}>
                        TWOJE POPRZEDNIE OCENY TYGODNI TRENINGOWYCH:
                      </div>
                      {myTrainWeekHistory.map(item => (
                        <div className="slider-box" key={item.id} style={{ padding: 12 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <strong style={{ fontSize: 13 }}>{item.weekStart} – {item.weekEnd}</strong>
                            <span style={{ color: '#86efac', fontWeight: 800 }}>{item.engagement} / 10</span>
                          </div>
                          {item.note && (
                            <div className="muted" style={{ fontSize: 12, marginTop: 4, fontStyle: 'italic' }}>
                              „{item.note}”
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {playerPortalTab === 'tests' && (
                <div className="panel">
                  <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 800, letterSpacing: 1 }}>
                    TWOJE WYNIKI TESTÓW SPORTOWYCH
                  </div>
                  <h2 style={{ margin: '6px 0 8px', fontSize: 19 }}>📋 Twoje wyniki i miejsce w drużynie</h2>
                  <p className="muted" style={{ fontSize: 13, marginTop: 0, lineHeight: 1.6 }}>
                    Poniżej widzisz swoje najlepsze wyniki z przeprowadzonych testów fizycznych i technicznych oraz swoją pozycję w rankingu zespołu.
                  </p>

                  {playerTestSummaries.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>
                      Trener nie zapisał jeszcze żadnych Twoich wyników z testów.
                    </div>
                  ) : (
                    playerTestSummaries.map(item => (
                      <div className="slider-box" key={item.test.id}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10, flexWrap: 'wrap' }}>
                          <div>
                            <div style={{ fontSize: 11, color: '#94a3b8' }}>
                              {(item.test.category ?? 'physical') === 'physical' ? 'TEST FIZYCZNY' : 'TEST TECHNICZNY'} • Ostatni pomiar: {item.latestDate}
                            </div>
                            <strong style={{ fontSize: 16, display: 'block', marginTop: 4 }}>{item.test.name}</strong>
                          </div>

                          {item.kind === 'single' && item.place !== null && (
                            <span className="place-pill">
                              🏆 {item.place}. miejsce na {item.totalParticipants}
                            </span>
                          )}
                        </div>

                        {item.kind === 'single' ? (
                          <div style={{ marginTop: 12 }}>
                            <div style={{ fontSize: 13, color: '#cbd5e1' }}>
                              Twój najlepszy wynik:{' '}
                              <strong style={{ fontSize: 18, color: '#7dd3fc' }}>
                                {item.bestValue !== null ? `${formatNumber(item.bestValue)} ${item.test.unit}` : '—'}
                              </strong>
                            </div>
                            {item.place !== null && item.place > 1 && item.gapToAhead !== null && (
                              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                                Strata do miejsca wyżej: <strong>{formatNumber(item.gapToAhead)} {item.test.unit}</strong>
                              </div>
                            )}
                            {item.place === 1 && (
                              <div style={{ fontSize: 12, color: '#86efac', marginTop: 4, fontWeight: 700 }}>
                                ★ Aktualnie prowadzisz w drużynie w tym teście!
                              </div>
                            )}
                          </div>
                        ) : (
                          <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 10 }}>
                            <div style={{ background: '#101f32', padding: 10, borderRadius: 8, border: '1px solid #243952' }}>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>Lewa strona</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: '#7dd3fc', marginTop: 2 }}>
                                {item.leftBest !== null ? `${formatNumber(item.leftBest)} ${item.test.unit}` : '—'}
                              </div>
                              {item.leftPlace !== null && (
                                <div style={{ fontSize: 11, color: '#86efac', marginTop: 3 }}>
                                  Miejsce: <strong>{item.leftPlace}. / {item.totalParticipants}</strong>
                                </div>
                              )}
                            </div>

                            <div style={{ background: '#101f32', padding: 10, borderRadius: 8, border: '1px solid #243952' }}>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>Prawa strona</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: '#7dd3fc', marginTop: 2 }}>
                                {item.rightBest !== null ? `${formatNumber(item.rightBest)} ${item.test.unit}` : '—'}
                              </div>
                              {item.rightPlace !== null && (
                                <div style={{ fontSize: 11, color: '#86efac', marginTop: 3 }}>
                                  Miejsce: <strong>{item.rightPlace}. / {item.totalParticipants}</strong>
                                </div>
                              )}
                            </div>

                            <div style={{ background: '#101f32', padding: 10, borderRadius: 8, border: '1px solid #243952' }}>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>Najlepsza asymetria</div>
                              <div style={{ fontSize: 16, fontWeight: 800, color: '#fcd34d', marginTop: 2 }}>
                                {item.asymmetryBest !== null ? `${formatNumber(item.asymmetryBest)}%` : '—'}
                              </div>
                              {item.asymPlace !== null && (
                                <div style={{ fontSize: 11, color: '#86efac', marginTop: 3 }}>
                                  Miejsce: <strong>{item.asymPlace}. / {item.totalParticipants}</strong>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )}

              {playerPortalTab === 'match' && (
                <div className="panel">
                  {playerEligibleMatches.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>
                      Nie masz jeszcze przypisanego żadnego meczu do samooceny.
                    </div>
                  ) : (
                    <>
                      <label style={{ display: 'block' }}>
                        <span className="muted" style={{ fontSize: 13 }}>Wybierz mecz (tylko Twoje występy)</span>
                        <select
                          className="field"
                          value={activeSurveyMatch?.id ?? ''}
                          onChange={e => {
                            const nextId = e.target.value
                            setSurveyMatchId(nextId)
                            setSurveySubmittedBanner(null)
                            syncPlayerDraftForMatch(activeAthleteObj.id, nextId)
                          }}
                        >
                          {playerEligibleMatches.map(m => (
                            <option key={m.id} value={m.id}>
                              {m.date} — vs {m.opponent} ({m.result})
                            </option>
                          ))}
                        </select>
                      </label>

                      {activeMatchPlayerStat && (
                        <div className="slider-box" style={{ marginTop: 14 }}>
                          <div style={{ fontSize: 12, color: '#7dd3fc', fontWeight: 700 }}>
                            Twoje statystyki w tym meczu: ⚽ Bramki: <strong>{activeMatchPlayerStat.goals}</strong> • 👟 Asysty: <strong>{activeMatchPlayerStat.assists}</strong>
                            {activeMatchPlayerStat.cleanSheet && (
                              <span style={{ color: '#c084fc', marginLeft: 8 }}>
                                • 🧤 <strong>Czyste konto!</strong>
                              </span>
                            )}
                            {typeof activeMatchPlayerStat.coachMatchBeyondScaleBonus === 'number' &&
                              activeMatchPlayerStat.coachMatchBeyondScaleBonus > 0 && (
                                <span className="beyond-pill" style={{ marginLeft: 8 }}>
                                  ✦ Ponad skalę +{activeMatchPlayerStat.coachMatchBeyondScaleBonus}
                                </span>
                              )}
                          </div>
                          {activeMatchPlayerStat.coachMatchPlayerNote && (
                            <div className="coach-feedback-box" style={{ marginTop: 10 }}>
                              <div style={{ fontSize: 11, fontWeight: 800, color: '#7dd3fc', marginBottom: 4 }}>
                                💬 KOMENTARZ TRENERA DO TEGO MECZU:
                              </div>
                              <div style={{ whiteSpace: 'pre-wrap' }}>{activeMatchPlayerStat.coachMatchPlayerNote}</div>
                            </div>
                          )}
                        </div>
                      )}

                      <div className="slider-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 14 }}>⚽ Twoja ocena GRY w meczu (1–10)</strong>
                          <span style={{ fontSize: 20, fontWeight: 800, color: '#38bdf8' }}>
                            {surveyGameRating} / 10
                          </span>
                        </div>
                        <input
                          className="range-input"
                          type="range"
                          min="1"
                          max="10"
                          step="1"
                          value={surveyGameRating}
                          onChange={e => setSurveyGameRating(Number(e.target.value))}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
                          <span>1 – słaba gra</span>
                          <span>5 – przeciętnie</span>
                          <span>10 – wybitna gra</span>
                        </div>
                      </div>

                      <div className="slider-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 14 }}>🔥 Twoje ZAANGAŻOWANIE w meczu (1–10)</strong>
                          <span style={{ fontSize: 20, fontWeight: 800, color: '#86efac' }}>
                            {surveyEngagement} / 10
                          </span>
                        </div>
                        <input
                          className="range-input"
                          type="range"
                          min="1"
                          max="10"
                          step="1"
                          value={surveyEngagement}
                          onChange={e => setSurveyEngagement(Number(e.target.value))}
                        />
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginTop: 4 }}>
                          <span>1 – brak walki</span>
                          <span>5 – poprawnie</span>
                          <span>10 – pełne zaangażowanie</span>
                        </div>
                      </div>

                      <div className="slider-box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 14 }}>🔋 Odczuwane zmęczenie po meczu</strong>
                          <span style={{ fontSize: 20, fontWeight: 800, color: '#fcd34d' }}>
                            {surveyFatigue} / 10
                          </span>
                        </div>
                        <input
                          className="range-input"
                          type="range"
                          min="1"
                          max="10"
                          step="1"
                          value={surveyFatigue}
                          onChange={e => setSurveyFatigue(Number(e.target.value))}
                        />
                      </div>

                      <label style={{ display: 'block', marginTop: 16 }}>
                        <span className="muted" style={{ fontSize: 13 }}>
                          Twoja krótka notatka po meczu (opcjonalnie)
                        </span>
                        <textarea
                          className="field"
                          rows={3}
                          value={surveyPlayerNote}
                          onChange={e => setSurveyPlayerNote(e.target.value)}
                          placeholder="Np. Słabszy mecz piłkarsko, ale zostawiłem 100% w pressingu..."
                        />
                      </label>

                      <div style={{ marginTop: 20 }}>
                        <button className="primary" onClick={submitPlayerSurvey}>
                          ✓ Wyślij moją samoocenę pomeczową
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}

              {playerPortalTab === 'challenge' && (
                <div className="panel">
                  {challenges.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>
                      Trener nie opublikował jeszcze żadnego wyzwania.
                    </div>
                  ) : (
                    <>
                      <label style={{ display: 'block' }}>
                        <span className="muted" style={{ fontSize: 13 }}>Wybierz wyzwanie</span>
                        <select
                          className="field"
                          value={playerChallengeId}
                          onChange={e => {
                            const val = e.target.value
                            setPlayerChallengeId(val)
                            setPlayerChallengePhoto(undefined)
                            setSurveySubmittedBanner(null)
                            const ch = challenges.find(item => item.id === Number(val))
                            const prev = ch?.entries.find(en => en.athleteId === activeAthleteObj.id)
                            setPlayerChallengeValue(prev?.value !== undefined ? String(prev.value) : '')
                            setPlayerChallengePhoto(prev?.proofImage)
                            setPlayerChallengeNote(prev?.note ?? '')
                          }}
                        >
                          <option value="">Wybierz wyzwanie...</option>
                          {challenges.map(ch => (
                            <option key={ch.id} value={ch.id}>
                              {ch.title} ({ch.startDate} – {ch.endDate})
                            </option>
                          ))}
                        </select>
                      </label>

                      {selectedPlayerChallenge && (
                        <>
                          <div className="slider-box" style={{ marginTop: 16 }}>
                            <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 800, letterSpacing: 1 }}>
                              ZADANIE OD TRENERA • {selectedPlayerChallenge.startDate} – {selectedPlayerChallenge.endDate}
                            </div>
                            <h3 style={{ margin: '6px 0' }}>{selectedPlayerChallenge.title}</h3>
                            {selectedPlayerChallenge.description && (
                              <div className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                                {selectedPlayerChallenge.description}
                              </div>
                            )}
                          </div>

                          {selectedPlayerChallenge.mode === 'metric' ? (
                            <label style={{ display: 'block', marginTop: 16 }}>
                              <span className="muted" style={{ fontSize: 13 }}>
                                Twój wynik ({selectedPlayerChallenge.unit})
                              </span>
                              <input
                                className="field"
                                type="number"
                                step="any"
                                min="0"
                                value={playerChallengeValue}
                                onChange={e => setPlayerChallengeValue(e.target.value)}
                                placeholder={`Wpisz wynik w: ${selectedPlayerChallenge.unit}`}
                              />
                            </label>
                          ) : (
                            <div className="slider-box" style={{ marginTop: 16 }}>
                              <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                                <input
                                  type="checkbox"
                                  checked={playerChallengeCompleted}
                                  onChange={e => setPlayerChallengeCompleted(e.target.checked)}
                                  style={{ width: 20, height: 20, accentColor: '#22c55e' }}
                                />
                                <strong style={{ fontSize: 14 }}>Potwierdzam wykonanie całego wyzwania!</strong>
                              </label>
                            </div>
                          )}

                          <div className="slider-box" style={{ marginTop: 16 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                              <div>
                                <strong style={{ fontSize: 13 }}>
                                  📷 Zdjęcie potwierdzające {selectedPlayerChallenge.requirePhoto ? '(wymagane)' : '(opcjonalne)'}
                                </strong>
                              </div>
                              <label className="secondary" style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                                {playerChallengePhoto ? 'Zmień zdjęcie' : '+ Dodaj zdjęcie'}
                                <input
                                  type="file"
                                  accept="image/*"
                                  onChange={handlePlayerChallengePhotoUpload}
                                  style={{ display: 'none' }}
                                />
                              </label>
                            </div>

                            {playerChallengePhoto && (
                              <div style={{ marginTop: 12 }}>
                                <img
                                  src={playerChallengePhoto}
                                  alt="Potwierdzenie"
                                  style={{ maxWidth: '100%', maxHeight: 220, borderRadius: 10, border: '1px solid #2b405b' }}
                                />
                              </div>
                            )}
                          </div>

                          <label style={{ display: 'block', marginTop: 16 }}>
                            <span className="muted" style={{ fontSize: 13 }}>Krótki komentarz (opcjonalnie)</span>
                            <input
                              className="field"
                              value={playerChallengeNote}
                              onChange={e => setPlayerChallengeNote(e.target.value)}
                              placeholder="Np. Zrobione rano przed szkołą / pracą!"
                            />
                          </label>

                          <div style={{ marginTop: 20 }}>
                            <button className="primary" onClick={submitPlayerChallenge}>
                              🔥 Wyślij potwierdzenie wyzwania
                            </button>
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {playerPortalTab === 'rating' && (
                <div className="panel">
                  <div style={{ fontSize: 11, color: '#38bdf8', fontWeight: 800, letterSpacing: 1 }}>
                    RATING TYGODNIOWY, RATING OGÓLNY I UWAGI TRENERA
                  </div>
                  <h2 style={{ margin: '6px 0 12px', fontSize: 19 }}>⭐ Twoje Ratingi i Komentarze Tygodniowe</h2>

                  {loggedInAthleteHistory.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: 20, color: '#94a3b8' }}>
                      Trener nie zapisał jeszcze żadnego podsumowania tygodnia z Twoją oceną.
                    </div>
                  ) : (
                    loggedInAthleteHistory.map((item, idx) => {
                      const shownScore = item.entry.displayRating ?? item.entry.finalRating
                      const isBeyond = shownScore > 10 || (item.entry.beyondScaleBonus ?? 0) > 0
                      const badge = getRatingBadgeStyle(Math.min(10, shownScore))
                      const diffToGroup = Number((shownScore - item.groupAverage).toFixed(1))

                      return (
                        <div className="slider-box" key={item.weekId}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <div>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>
                                {item.weekStart} – {item.weekEnd} {idx === 0 && '• UBIEGŁY / OSTATNI TYDZIEŃ'}
                              </div>
                              <strong style={{ fontSize: 15 }}>{item.label}</strong>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              {isBeyond && (
                                <span className="beyond-pill">
                                  ✦ PONAD SKALĘ (+{(item.entry.beyondScaleBonus ?? 0).toFixed(1)})
                                </span>
                              )}
                              <span
                                style={{
                                  padding: '6px 13px',
                                  borderRadius: 10,
                                  background: badge.bg,
                                  border: `1px solid ${badge.border}`,
                                  color: badge.color,
                                  fontWeight: 800,
                                  fontSize: 18
                                }}
                              >
                                {shownScore.toFixed(1)}
                              </span>
                            </div>
                          </div>

                          <div style={{ marginTop: 10, fontSize: 13 }}>
                            Średnia grupy w tym tygodniu: <strong>{item.groupAverage.toFixed(1)}</strong>{' '}
                            <span style={{
                              fontWeight: 700,
                              color: diffToGroup >= 0 ? '#86efac' : '#fcd34d'
                            }}>
                              ({diffToGroup >= 0 ? `+${diffToGroup.toFixed(1)} powyżej średniej` : `${diffToGroup.toFixed(1)} poniżej średniej`})
                            </span>
                          </div>

                          <div style={{ fontSize: 12, color: '#cbd5e1', marginTop: 8 }}>
                            Gra: <strong>{item.entry.gameScore ?? '—'}/10</strong> • Zaangażowanie: <strong>{item.entry.engagementScore ?? '—'}/10</strong> • Treningi: <strong>{item.entry.attendedSessions}/{item.entry.plannedSessions}</strong>
                          </div>

                          {item.entry.privateFeedback ? (
                            <div className="coach-feedback-box">
                              <div style={{ fontSize: 11, fontWeight: 800, color: '#7dd3fc', marginBottom: 4 }}>
                                💬 KOMENTARZ TRENERA ZA TYDZIEŃ:
                              </div>
                              <div style={{ whiteSpace: 'pre-wrap' }}>{item.entry.privateFeedback}</div>
                            </div>
                          ) : (
                            <div style={{ fontSize: 12, color: '#64748b', marginTop: 10 }}>
                              Brak komentarza tekstowego od trenera za ten tydzień.
                            </div>
                          )}
                        </div>
                      )
                    })
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    )
  }
  return (
    <div className="app-shell">
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #080f1c; color: #f1f5f9; display: block !important; }
        #root { width: 100%; max-width: none; margin: 0; padding: 0; text-align: left; }
        h1, h2, h3, h4 { color: #f1f5f9 !important; }
        code {
          background: #142a44; color: #7dd3fc; border: 1px solid #284b73;
          padding: 2px 7px; border-radius: 6px; font-family: inherit; font-weight: 700; font-size: 12px;
        }
        button, input, select, textarea { font: inherit; }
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
        .brand { font-size: 21px; font-weight: 900; letter-spacing: 1px; padding: 0 10px; color: #f1f5f9; }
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
          gap: 15px; margin-bottom: 32px; flex-wrap: wrap;
        }
        .eyebrow { color: #38bdf8; font-size: 10px; font-weight: bold; letter-spacing: 2px; }
        .page-title { font-size: 27px; margin: 9px 0 7px; font-weight: 800; color: #f1f5f9 !important; }
        .muted { color: #94a3b8; }
        .cloud-pill {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 4px 10px; border-radius: 999px; font-size: 11px; font-weight: 700;
          margin-left: 10px; vertical-align: middle;
        }
        .cloud-synced { background: #13362b; border: 1px solid #21634b; color: #86efac; }
        .cloud-saving { background: #143652; border: 1px solid #255980; color: #7dd3fc; }
        .cloud-loading { background: #3d2e14; border: 1px solid #75561e; color: #fcd34d; }
        .cloud-error { background: #48232c; border: 1px solid #783743; color: #fecaca; }
        .panel {
          background: #111e30; border: 1px solid #223650;
          border-radius: 16px; padding: 25px; margin-bottom: 20px;
        }
        .panel h2 { margin-top: 0; font-size: 19px; color: #f1f5f9 !important; }
        .field {
          display: block; width: 100%; padding: 13px 14px;
          border-radius: 9px; background: #091321;
          border: 1px solid #2b405b; color: white; margin-top: 9px; outline: none;
        }
        .field:focus { border-color: #38bdf8; box-shadow: 0 0 0 2px #38bdf822; }
        .field-compact {
          width: 68px; padding: 7px 6px; border-radius: 8px;
          background: #091321; border: 1px solid #2b405b;
          color: white; text-align: center; outline: none; font-size: 13px;
        }
        .field-compact:focus { border-color: #38bdf8; }
        .range-input {
          width: 100%; margin-top: 10px; accent-color: #38bdf8; cursor: pointer;
        }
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
          display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 17px;
        }
        .training-parts-grid {
          display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px;
          margin-top: 16px;
        }
        .training-part-box {
          background: #0b1727; border: 1px solid #243952;
          border-radius: 12px; padding: 14px 16px;
        }
        .training-part-label {
          font-size: 11px; font-weight: 800; letter-spacing: .8px;
          color: #38bdf8; margin-bottom: 6px; text-transform: uppercase;
        }
        .training-images-grid {
          display: grid; grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
          gap: 12px; margin-top: 12px;
        }
        .training-thumb-wrap {
          position: relative; border-radius: 10px; overflow: hidden;
          border: 1px solid #2b405b; background: #091321; aspect-ratio: 4 / 3;
        }
        .training-thumb {
          width: 100%; height: 100%; object-fit: cover; display: block; cursor: zoom-in;
        }
        .training-thumb-remove {
          position: absolute; top: 6px; right: 6px;
          background: rgba(15, 23, 42, 0.85); color: #fecaca;
          border: 1px solid #783743; border-radius: 6px;
          padding: 3px 7px; font-size: 11px; font-weight: 700;
        }
        .lightbox-overlay {
          position: fixed; inset: 0; background: rgba(4, 9, 18, 0.92);
          display: flex; align-items: center; justify-content: center;
          padding: 20px; z-index: 9999; cursor: zoom-out;
        }
        .lightbox-img {
          max-width: 95vw; max-height: 90vh; border-radius: 12px;
          border: 1px solid #38bdf8; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.7);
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
        .coach-private-box {
          margin-top: 12px;
          padding: 12px 14px;
          border-radius: 10px;
          background: #1a192e;
          border: 1px solid #4338ca;
          color: #c7d2fe;
          font-size: 13px;
          line-height: 1.6;
        }
        .att-stepper-bar {
          display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: 8px;
        }
        .stepper-btn {
          width: 32px; height: 32px; border-radius: 8px;
          background: #182b44; border: 1px solid #2f4b70;
          color: #f1f5f9; font-weight: 800; font-size: 16px;
          display: inline-flex; align-items: center; justify-content: center;
        }
        .stepper-btn:hover { background: #223d60; border-color: #38bdf8; }
        .att-pill-chip {
          padding: 5px 10px; border-radius: 7px; font-size: 12px; font-weight: 700;
          background: #132236; color: #94a3b8; border: 1px solid #263c57;
        }
        .att-pill-chip.selected-full {
          background: #13362b; color: #86efac; border-color: #21634b;
        }
        .att-pill-chip.selected-partial {
          background: #3d2e14; color: #fcd34d; border-color: #75561e;
        }
        .att-pill-chip.selected-zero {
          background: #48232c; color: #fecaca; border-color: #783743;
        }
        .beyond-pill {
          display: inline-block; padding: 3px 9px; border-radius: 999px;
          background: #3b1954; border: 1px solid #c084fc;
          color: #f3e8ff; font-size: 11px; font-weight: 800;
        }
        .auto-pill {
          display: inline-block; padding: 3px 8px; border-radius: 6px;
          background: #13362b; border: 1px solid #21634b;
          color: #86efac; font-size: 11px; font-weight: 700;
        }
        .cs-pill {
          display: inline-block; padding: 3px 8px; border-radius: 6px;
          background: #2a1845; border: 1px solid #7e22ce;
          color: #e9d5ff; font-size: 11px; font-weight: 700;
          margin-right: 6px;
        }
        .challenge-banner {
          background: linear-gradient(120deg, #1b2845, #122942);
          border: 1px solid #38bdf855;
          border-radius: 16px;
          padding: 22px 26px;
          margin-bottom: 23px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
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
        .section-title { font-size: 17px; letter-spacing: .5px; margin: 30px 0 16px; color: #cbd5e1 !important; }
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
        .category-card {
          text-align: left; min-height: 215px; padding: 28px;
          border-radius: 16px; color: #f1f5f9; cursor: pointer;
          background: linear-gradient(135deg, #15334e, #10243b);
          border: 1px solid #285071; transition: .2s;
          display: flex; flex-direction: column; justify-content: space-between;
        }
        .category-card:hover {
          transform: translateY(-4px); border-color: #38bdf8;
          background: linear-gradient(135deg, #194361, #142d49);
        }
        .category-icon { font-size: 35px; margin-bottom: 18px; }
        .category-title { font-size: 20px; font-weight: 800; margin-bottom: 10px; }
        .category-description { color: #a8bacd; font-size: 13px; line-height: 1.7; }
        .category-count { color: #38bdf8; font-size: 13px; font-weight: bold; margin-top: 17px; }

        .table-scroll {
          width: 100%;
          overflow-x: auto;
          padding-bottom: 4px;
        }
        .ranking-table-inner {
          min-width: 340px;
        }
        .overall-table-inner {
          min-width: 650px;
        }
        .match-table-inner {
          min-width: 720px;
        }
        .gym-table-inner {
          min-width: 520px;
        }
        .num-col {
          text-align: center;
          white-space: nowrap;
        }
        .points-pill {
          display: inline-block;
          min-width: 34px;
          padding: 4px 10px;
          border-radius: 8px;
          background: #143652;
          border: 1px solid #255980;
          color: #38bdf8;
          font-weight: 800;
          font-size: 14px;
        }
        .bw-pill {
          display: inline-block;
          padding: 3px 9px;
          border-radius: 6px;
          background: #14332a;
          border: 1px solid #235e48;
          color: #86efac;
          font-weight: 700;
          font-size: 12px;
        }
        .metric-pill-green {
          display: inline-block;
          padding: 4px 9px;
          border-radius: 6px;
          background: #13362b;
          border: 1px solid #21634b;
          color: #86efac;
          font-weight: 700;
          font-size: 12px;
          margin-right: 6px;
          margin-top: 6px;
        }
        .metric-pill-amber {
          display: inline-block;
          padding: 4px 9px;
          border-radius: 6px;
          background: #3d2e14;
          border: 1px solid #75561e;
          color: #fcd34d;
          font-weight: 700;
          font-size: 12px;
          margin-right: 6px;
          margin-top: 6px;
        }
        .progress-track {
          width: 100%;
          height: 9px;
          background: #15253b;
          border-radius: 999px;
          overflow: hidden;
          margin-top: 10px;
        }
        .progress-fill {
          height: 100%;
          border-radius: 999px;
          transition: width .3s ease;
        }

        .ranking-header, .ranking-row {
          display: grid;
          grid-template-columns: 70px minmax(110px, 1.5fr) minmax(85px, 1fr) minmax(85px, 1fr);
          gap: 12px;
          align-items: center;
        }
        .ranking-header {
          padding: 12px 8px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .6px;
          white-space: nowrap;
        }
        .ranking-row {
          padding: 14px 8px;
          border-top: 1px solid #223650;
          font-size: 13px;
          transition: background .15s;
        }
        .ranking-row:hover {
          background: #102035;
        }
        .ranking-place {
          color: #cbd5e1;
          font-weight: 800;
        }
        .ranking-row:first-of-type .ranking-place {
          color: #fbbf24;
        }
        .ranking-athlete {
          font-weight: 700;
          word-break: break-word;
        }
        .ranking-value {
          color: #7dd3fc;
          font-weight: 800;
        }
        .ranking-gap {
          color: #94a3b8;
          font-size: 12px;
        }

        .overall-rank-header, .overall-rank-row {
          display: grid;
          grid-template-columns: 65px minmax(140px, 1.7fr) 105px 105px 95px 125px 95px;
          gap: 10px;
          align-items: center;
        }
        .overall-rank-header {
          padding: 12px 8px;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .5px;
          white-space: nowrap;
        }
        .overall-rank-row {
          padding: 14px 8px;
          border-top: 1px solid #223650;
          font-size: 13px;
          border-radius: 6px;
          transition: background .15s;
        }
        .overall-rank-row:hover {
          background: #102035;
        }
        .overall-rank-row:first-of-type .ranking-place {
          color: #fbbf24;
        }

        .match-rank-header, .match-rank-row {
          display: grid;
          grid-template-columns: 60px minmax(140px, 1.7fr) repeat(6, minmax(68px, 1fr));
          gap: 8px;
          align-items: center;
        }
        .match-rank-header {
          padding: 12px 8px;
          color: #94a3b8;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .5px;
          white-space: nowrap;
        }
        .match-rank-row {
          padding: 14px 8px;
          border-top: 1px solid #223650;
          font-size: 13px;
          border-radius: 6px;
          transition: background .15s;
        }
        .match-rank-row:hover {
          background: #102035;
        }
        .match-rank-row:first-of-type .ranking-place {
          color: #fbbf24;
        }
        .gym-ex-header, .gym-ex-row {
          display: grid;
          grid-template-columns: minmax(140px, 1.8fr) 105px 95px 105px minmax(120px, 1.5fr);
          gap: 10px;
          align-items: center;
        }
        .gym-ex-header {
          padding: 10px 6px;
          color: #94a3b8;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: .5px;
          white-space: nowrap;
        }
        .gym-ex-row {
          padding: 12px 6px;
          border-top: 1px solid #1e3048;
          font-size: 13px;
        }
        .badge {
          display: inline-block;
          padding: 4px 9px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
          background: #173b57;
          color: #7dd3fc;
          margin-right: 6px;
          margin-top: 6px;
        }
        .match-player-input-row {
          display: grid;
          grid-template-columns: 42px minmax(130px, 1fr) 68px 68px 74px 74px 74px 76px;
          gap: 6px;
          align-items: center;
          padding: 11px 4px;
          border-bottom: 1px solid #1e3048;
        }
        .match-player-input-row:last-child { border-bottom: 0; }
        .train-att-row {
          display: grid;
          grid-template-columns: 42px minmax(130px, 1.3fr) minmax(160px, 1.5fr);
          gap: 10px;
          align-items: center;
          padding: 10px 4px;
          border-bottom: 1px solid #1e3048;
        }
        .train-att-row:last-child { border-bottom: 0; }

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
          .match-player-input-row {
            grid-template-columns: 34px minmax(110px, 1fr) 56px 56px 60px 62px 62px 64px;
            gap: 5px;
          }
          .field-compact { width: 54px; padding: 6px; }
        }
        @media(max-width: 450px) {
          .dashboard-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .stat-card { padding: 16px; }
          .stat-number { font-size: 25px; }
          .quick-grid, .test-grid { grid-template-columns: 1fr; }
        }
      `}</style>

      {previewImage && (
        <div className="lightbox-overlay" onClick={() => setPreviewImage(null)}>
          <img src={previewImage} alt="Podgląd zdjęcia" className="lightbox-img" />
        </div>
      )}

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
                  if (item !== 'Testy sportowe') setTestCategoryView(null)
                  if (item !== 'Analityka') setAnalyticsSection(null)
                }}
              >
                <span className="nav-icon">{menuIcons[item]}</span>
                {item}
              </button>
            ))}
          </nav>

          <div className="sidebar-footer">
            ATHLETE TRACKER<br />
            <span style={{ color: '#38bdf8' }}>Cloud Sync • Supabase</span><br />
            Wersja online
          </div>
        </aside>

        <main className="content">
          <header className="topbar">
            <div>
              <div className="eyebrow">
                PANEL TRENERA
                {cloudStatus === 'synced' && (
                  <span className="cloud-pill cloud-synced">☁️ Chmura połączona</span>
                )}
                {cloudStatus === 'saving' && (
                  <span className="cloud-pill cloud-saving">⏳ Zapisywanie...</span>
                )}
                {cloudStatus === 'loading' && (
                  <span className="cloud-pill cloud-loading">⏳ Łączenie z chmurą...</span>
                )}
                {cloudStatus === 'error' && (
                  <span className="cloud-pill cloud-error" title={cloudErrorMsg}>
                    ⚠️ Błąd chmury
                  </span>
                )}
              </div>
              <h1 className="page-title">{getPageTitle()}</h1>
              <div className="muted" style={{ fontSize: 13 }}>
                Monitoruj rozwój i osiągaj kolejne cele.
              </div>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className="secondary"
                onClick={() => openPlayerPortal(challenges.length > 0 ? 'challenge' : 'match')}
                title="Przełącza ekran na widok zawodnika (powrót do Panelu Trenera wymaga wpisania PIN-u)"
              >
                📱 Widok zawodnika
              </button>
              <button
                className="secondary"
                onClick={lockCoachPanel}
                title="Zamyka Panel Trenera i wraca do ekranu logowania PIN"
              >
                🔒 Zablokuj panel
              </button>
            </div>
          </header>

          {cloudStatus === 'error' && (
            <div style={{
              background: '#48232c',
              border: '1px solid #783743',
              color: '#fecaca',
              padding: 14,
              borderRadius: 12,
              marginBottom: 20,
              fontSize: 13
            }}>
              <strong>⚠️ Nie udało się połączyć z tabelą w Supabase:</strong> {cloudErrorMsg || 'Sprawdź, czy uruchomiłeś zapytanie SQL tworzące tabelę app_state.'}
              <button
                type="button"
                className="secondary"
                style={{ marginLeft: 12, padding: '5px 10px', fontSize: 12 }}
                onClick={() => pullFromCloud()}
              >
                Spróbuj ponownie
              </button>
            </div>
          )}

          {active === 'Dashboard' && (
            <>
              <section className="dashboard-welcome">
                <div className="eyebrow">WITAJ W ATHLETE TRACKER</div>
                <h2>Rozwijaj potencjał swojej drużyny.</h2>
                <p className="muted" style={{ margin: 0 }}>
                  Monitoruj wyniki, analizuj postępy i buduj sportową formę.
                  Wszystkie najważniejsze informacje zsynchronizowane w chmurze.
                </p>
              </section>

              {featuredChallenge && (
                <div className="challenge-banner">
                  <div>
                    <div className="eyebrow" style={{ color: '#fbbf24' }}>
                      🔥 AKTUALNE WYZWANIE ({featuredChallenge.startDate} – {featuredChallenge.endDate})
                    </div>
                    <h3 style={{ margin: '6px 0 4px', fontSize: 19 }}>{featuredChallenge.title}</h3>
                    <div className="muted" style={{ fontSize: 13 }}>
                      Ukończyło / zgłosiło: <strong>{featuredChallenge.entries.length} / {athletes.length}</strong> zawodników
                      {featuredChallenge.requirePhoto && ' • Wymagane zdjęcie dowodowe'}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <button
                      className="primary"
                      onClick={() => openPlayerPortal('challenge', featuredChallenge.id)}
                    >
                      📱 Otwórz dla zawodnika
                    </button>
                    <button
                      className="secondary"
                      onClick={() => setActive('Wyzwania')}
                    >
                      Zobacz ranking →
                    </button>
                  </div>
                </div>
              )}

              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-icon">👥</div>
                  <div className="stat-label">Zawodnicy</div>
                  <div className="stat-number">{athletes.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">⭐</div>
                  <div className="stat-label">Średni Rating Ogólny Grupy</div>
                  <div className="stat-number" style={{ color: '#86efac' }}>
                    {overallGroupAverage !== null ? overallGroupAverage.toFixed(1) : '—'}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🏆</div>
                  <div className="stat-label">Rozegrane mecze</div>
                  <div className="stat-number">{matches.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-icon">🔥</div>
                  <div className="stat-label">Aktywne wyzwania</div>
                  <div className="stat-number">{activeChallenges.length}</div>
                </div>
              </div>

              <h2 className="section-title">SZYBKI DOSTĘP</h2>
              <div className="quick-grid">
                <button className="quick-card" onClick={() => setActive('Zawodnicy')}>
                  <div className="quick-icon">👥</div>
                  <div className="quick-title">Zawodnicy</div>
                  <div className="quick-description">Zarządzaj zawodnikami, ich PIN-ami oraz profilami.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Rating zawodników')}>
                  <div className="quick-icon">⭐</div>
                  <div className="quick-title">Rating zawodników</div>
                  <div className="quick-description">Automatyczna frekwencja z treningów, Gra (1–10) i Zaangażowanie.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Wyzwania')}>
                  <div className="quick-icon">🔥</div>
                  <div className="quick-title">Wyzwania</div>
                  <div className="quick-description">Twórz wyzwania dla drużyny i sprawdzaj zdjęcia dowodowe.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Mecze')}>
                  <div className="quick-icon">🏆</div>
                  <div className="quick-title">Mecze</div>
                  <div className="quick-description">Zapisuj mecze, czyste konta bramkarzy i komentarze pomeczowe.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Treningi')}>
                  <div className="quick-icon">⚽</div>
                  <div className="quick-title">Treningi</div>
                  <div className="quick-description">Konspekty, obecność oraz ocena zaangażowania graczy po treningu.</div>
                </button>
                <button className="quick-card" onClick={() => {
                  setActive('Testy sportowe')
                  setTestCategoryView(null)
                }}>
                  <div className="quick-icon">📋</div>
                  <div className="quick-title">Testy sportowe</div>
                  <div className="quick-description">Twórz testy, zapisuj wyniki i ustalaj normy.</div>
                </button>
                <button className="quick-card" onClick={() => {
                  setActive('Analityka')
                  setAnalyticsSection(null)
                }}>
                  <div className="quick-icon">📊</div>
                  <div className="quick-title">Analityka</div>
                  <div className="quick-description">Analizuj mecze, testy fizyczne, techniczne i siłownię.</div>
                </button>
                <button className="quick-card" onClick={() => setActive('Siłownia')}>
                  <div className="quick-icon">🏋️</div>
                  <div className="quick-title">Siłownia (Ty)</div>
                  <div className="quick-description">Twój prywatny dziennik siłowy, % masy ciała i cele.</div>
                </button>
              </div>
            </>
          )}

          {active === 'Rating zawodników' && (
            <>
              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-label">Średni Rating Ogólny Grupy</div>
                  <div className="stat-number" style={{ color: '#86efac' }}>
                    {overallGroupAverage !== null ? overallGroupAverage.toFixed(1) : '—'}
                  </div>
                  <div className="small-label" style={{ marginTop: 4 }}>
                    Średnia ze wszystkich zapisanych tygodni
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Lider Ratingu Ogólnego</div>
                  <div className="stat-number" style={{ fontSize: 20, marginTop: 12 }}>
                    {overallRatingRows.length > 0
                      ? `${overallRatingRows[0].athleteName} (${overallRatingRows[0].overallRating.toFixed(1)})`
                      : '—'}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Podgląd bieżącego tygodnia</div>
                  <div className="stat-number">
                    {liveGroupAverage !== null ? liveGroupAverage.toFixed(1) : '—'}
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Ocenione tygodnie</div>
                  <div className="stat-number">{weeklyRatings.length}</div>
                </div>
              </div>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <h2>🏆 Rating Ogólny i Ostatniego Tygodnia</h2>
                    <p className="muted" style={{ fontSize: 13, margin: '4px 0 0' }}>
                      Zestawienie pokazuje <strong>Rating Ogólny</strong> (średnia z tygodni) oraz świeży <strong>Rating z ostatniego/ubiegłego tygodnia</strong>.
                    </p>
                  </div>
                  {overallGroupAverage !== null && (
                    <span className="metric-pill-green">
                      Średnia ogólna grupy: {overallGroupAverage.toFixed(1)}
                    </span>
                  )}
                </div>

                {overallRatingRows.length === 0 ? (
                  <div className="empty-state">
                    Brak zapisanych ocen tygodniowych.<br />
                    Zapisz pierwszy tydzień poniżej, aby wygenerować Rating Ogólny zawodników.
                  </div>
                ) : (
                  <div className="test-card" style={{ padding: '14px 18px', marginTop: 16 }}>
                    <div className="table-scroll">
                      <div className="overall-table-inner">
                        <div className="overall-rank-header">
                          <div>MIEJSCE</div>
                          <div>ZAWODNIK</div>
                          <div className="num-col">RATING OGÓLNY</div>
                          <div className="num-col">UBIEGŁY TYG.</div>
                          <div className="num-col">DO ŚR. GRUPY</div>
                          <div className="num-col">FREKWENCJA</div>
                          <div className="num-col">REKORD</div>
                        </div>

                        {overallRatingRows.map(row => {
                          const badge = getRatingBadgeStyle(Math.min(10, row.overallRating))
                          const diffToGroup =
                            overallGroupAverage !== null
                              ? Number((row.overallRating - overallGroupAverage).toFixed(1))
                              : 0

                          return (
                            <div className="overall-rank-row" key={row.athleteId}>
                              <div className="ranking-place">{row.place}.</div>
                              <div className="ranking-athlete">
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                  <div style={{ fontSize: 24 }}>{row.avatar}</div>
                                  <div>
                                    <div>{row.athleteName}</div>
                                    <div className="small-label" style={{ fontSize: 11, marginTop: 2 }}>{row.position}</div>
                                  </div>
                                </div>
                              </div>
                              <div className="num-col">
                                <span
                                  style={{
                                    display: 'inline-block',
                                    padding: '4px 11px',
                                    borderRadius: 8,
                                    background: badge.bg,
                                    border: `1px solid ${badge.border}`,
                                    color: badge.color,
                                    fontWeight: 900,
                                    fontSize: 15
                                  }}
                                >
                                  {row.overallRating.toFixed(1)}
                                </span>
                              </div>
                              <div className="num-col" style={{ fontWeight: 800, color: '#fcd34d' }}>
                                {row.lastWeekRating.toFixed(1)}
                              </div>
                              <div
                                className="num-col"
                                style={{
                                  fontWeight: 700,
                                  fontSize: 12,
                                  color: diffToGroup >= 0 ? '#86efac' : '#fcd34d'
                                }}
                              >
                                {diffToGroup >= 0 ? `+${diffToGroup.toFixed(1)}` : diffToGroup.toFixed(1)}
                              </div>
                              <div className="num-col" style={{ fontSize: 12 }}>
                                <strong>{row.totalAttended}/{row.totalPlanned}</strong>{' '}
                                <span className="muted">({row.attendancePct}%)</span>
                              </div>
                              <div className="num-col ranking-value">{row.bestRating.toFixed(1)}</div>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2>⭐ Podsumowanie Tygodnia Treningowego</h2>
                  {weekTrainingSessionsCount > 0 && (
                    <span className="auto-pill">
                      ⚡ Wykryto automatycznie {weekTrainingSessionsCount} trening(i) w tym tygodniu
                    </span>
                  )}
                </div>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.7 }}>
                  Frekwencja i średnie zaangażowanie na treningach pobierają się <strong>automatycznie</strong> z jednostek zapisanych w zakładce <strong>Treningi</strong> dla wybranego tygodnia (możesz je też ręcznie skorygować). Bramki, asysty oraz <strong>czyste konta bramkarzy (+0.7 pkt)</strong> z meczów doliczają się automatycznie.
                </p>

                <div className="test-grid">
                  <label>
                    <span className="muted">Początek tygodnia (Poniedziałek)</span>
                    <input
                      className="field"
                      type="date"
                      value={weekStartInput}
                      onChange={e => {
                        setWeekStartInput(e.target.value)
                        setWeekManualPlannedSessions(null)
                        setWeekDraftAttended({})
                        setWeekDraftEngagementScore({})
                      }}
                    />
                  </label>
                  <label>
                    <span className="muted">Koniec tygodnia (Niedziela)</span>
                    <input
                      className="field"
                      type="date"
                      value={weekEndInput}
                      onChange={e => {
                        setWeekEndInput(e.target.value)
                        setWeekManualPlannedSessions(null)
                        setWeekDraftAttended({})
                        setWeekDraftEngagementScore({})
                      }}
                    />
                  </label>
                  <label>
                    <span className="muted">
                      Planowane treningi {weekTrainingSessionsCount > 0 && weekManualPlannedSessions === null ? '(auto z Treningów)' : ''}
                    </span>
                    <input
                      className="field"
                      type="number"
                      min="1"
                      max="14"
                      value={effectiveWeekPlannedSessions}
                      onChange={e => {
                        const val = Math.max(1, Math.min(14, Math.floor(Number(e.target.value) || 1)))
                        setWeekManualPlannedSessions(val)
                      }}
                    />
                  </label>
                  <label>
                    <span className="muted">Nazwa mikrocyklu (opcjonalnie)</span>
                    <input
                      className="field"
                      value={weekLabelInput}
                      onChange={e => setWeekLabelInput(e.target.value)}
                      placeholder="Np. Tydzień 12 – Mikrocykl startowy"
                    />
                  </label>
                </div>

                {athletes.length > 0 && (
                  <div style={{
                    marginTop: 16,
                    padding: '12px 14px',
                    borderRadius: 10,
                    background: '#0b1727',
                    border: '1px solid #243952',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 10
                  }}>
                    <span className="small-label" style={{ fontWeight: 700 }}>
                      Szybka korekta obecności dla całej grupy:
                    </span>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="secondary"
                        style={{ padding: '7px 12px', fontSize: 12 }}
                        onClick={() => incrementAllAthletesAttendance(1)}
                      >
                        +1 trening dla wszystkich
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        style={{ padding: '7px 12px', fontSize: 12 }}
                        onClick={() => incrementAllAthletesAttendance(-1)}
                      >
                        -1 trening dla wszystkich
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        style={{ padding: '7px 12px', fontSize: 12, color: '#86efac' }}
                        onClick={setAllAthletesFullAttendance}
                      >
                        ✓ Wszyscy {effectiveWeekPlannedSessions}/{effectiveWeekPlannedSessions}
                      </button>
                    </div>
                  </div>
                )}

                {athletes.length === 0 ? (
                  <div className="empty-state">
                    Dodaj najpierw zawodników w zakładce <strong>Zawodnicy</strong>.
                  </div>
                ) : (
                  <div style={{ marginTop: 20 }}>
                    {athletes.map(athlete => {
                      const autoInfo = getAutoTrainingWeekStats(athlete.id, weekStartInput, weekEndInput)
                      const calc = calculateLiveWeeklyRating(
                        athlete,
                        weekStartInput,
                        weekEndInput
                      )
                      const shownScore = calc.displayRating ?? calc.finalRating
                      const isBeyond = shownScore > 10 || (calc.beyondScaleBonus ?? 0) > 0
                      const badge = getRatingBadgeStyle(Math.min(10, shownScore))
                      const aboveAvg =
                        liveGroupAverage !== null && shownScore >= liveGroupAverage
                      const attRatioPct = Math.round(
                        (calc.attendedSessions / Math.max(1, calc.plannedSessions)) * 100
                      )

                      const playerSelfWeekTrainSurvey = playerTrainingSurveys.find(
                        s => s.athleteId === athlete.id && s.weekStart === weekStartInput
                      )

                      return (
                        <div className="test-card" key={athlete.id}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 14, flexWrap: 'wrap' }}>
                            <div style={{ flex: 1, minWidth: 260 }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                                <span style={{ fontSize: 20 }}>{athlete.avatar ?? '⚽'}</span>
                                <strong style={{ fontSize: 16 }}>{athlete.name}</strong>
                                <span className="small-label">({athlete.position} • PIN: <strong>{athlete.pin}</strong>)</span>
                                {autoInfo.hasAutoData && (
                                  <span className="auto-pill">
                                    ⚡ Auto z treningów: {autoInfo.autoAttended}/{autoInfo.autoPlanned}
                                    {autoInfo.autoAvgCoachEngagement !== null ? ` • Zaang. ${autoInfo.autoAvgCoachEngagement}/10` : ''}
                                  </span>
                                )}
                                {playerSelfWeekTrainSurvey && (
                                  <span className="badge" style={{ marginTop: 0 }}>
                                    🏃 Samoocena gracza: {playerSelfWeekTrainSurvey.engagement}/10
                                  </span>
                                )}
                                {isBeyond && (
                                  <span className="beyond-pill">
                                    ✦ PONAD SKALĘ (+{(calc.beyondScaleBonus ?? 0).toFixed(1)})
                                  </span>
                                )}
                              </div>

                              <div style={{ marginTop: 12 }}>
                                <div className="small-label">
                                  Obecność na treningach w tym tygodniu:{' '}
                                  <strong style={{ color: '#f1f5f9' }}>
                                    {calc.attendedSessions} / {calc.plannedSessions} ({attRatioPct}%)
                                  </strong>
                                </div>
                                <div className="att-stepper-bar">
                                  <button
                                    type="button"
                                    className="stepper-btn"
                                    onClick={() =>
                                      setAthleteAttendedSessions(athlete.id, calc.attendedSessions - 1)
                                    }
                                    title="Odejmij 1 trening"
                                  >
                                    −
                                  </button>

                                  {Array.from({ length: calc.plannedSessions + 1 }, (_, i) => i).map(
                                    stepVal => {
                                      const isSelected = calc.attendedSessions === stepVal
                                      let chipClass = 'att-pill-chip'
                                      if (isSelected) {
                                        if (stepVal === calc.plannedSessions) chipClass += ' selected-full'
                                        else if (stepVal === 0) chipClass += ' selected-zero'
                                        else chipClass += ' selected-partial'
                                      }
                                      return (
                                        <button
                                          key={stepVal}
                                          type="button"
                                          className={chipClass}
                                          onClick={() => setAthleteAttendedSessions(athlete.id, stepVal)}
                                        >
                                          {stepVal}/{calc.plannedSessions}
                                        </button>
                                      )
                                    }
                                  )}

                                  <button
                                    type="button"
                                    className="stepper-btn"
                                    onClick={() =>
                                      setAthleteAttendedSessions(athlete.id, calc.attendedSessions + 1)
                                    }
                                    title="Dodaj 1 trening"
                                  >
                                    +
                                  </button>
                                </div>
                              </div>

                              <div className="test-grid" style={{ marginTop: 14 }}>
                                <div className="training-part-box" style={{ padding: 12 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <span className="muted">⚽ Gra w tygodniu (1–10):</span>
                                    <strong style={{ color: '#38bdf8' }}>{calc.gameScore}/10</strong>
                                  </div>
                                  <input
                                    className="range-input"
                                    type="range"
                                    min="1"
                                    max="10"
                                    step="1"
                                    value={calc.gameScore}
                                    onChange={e =>
                                      setWeekDraftGameScore(prev => ({
                                        ...prev,
                                        [athlete.id]: Number(e.target.value)
                                      }))
                                    }
                                  />
                                </div>

                                <div className="training-part-box" style={{ padding: 12 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <span className="muted">
                                      🔥 Zaangażowanie tr. {autoInfo.autoAvgCoachEngagement !== null && weekDraftEngagementScore[athlete.id] === undefined ? '(auto)' : ''}:
                                    </span>
                                    <strong style={{ color: '#86efac' }}>{calc.engagementScore}/10</strong>
                                  </div>
                                  <input
                                    className="range-input"
                                    type="range"
                                    min="1"
                                    max="10"
                                    step="1"
                                    value={calc.engagementScore}
                                    onChange={e =>
                                      setWeekDraftEngagementScore(prev => ({
                                        ...prev,
                                        [athlete.id]: Number(e.target.value)
                                      }))
                                    }
                                  />
                                </div>

                                <div className="training-part-box" style={{ padding: 12 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <span className="muted">✦ Bonus ponad skalę (0–2.5):</span>
                                    <strong style={{ color: '#e879f9' }}>
                                      +{(weekDraftBeyondBonus[athlete.id] ?? 0).toFixed(1)}
                                    </strong>
                                  </div>
                                  <input
                                    className="range-input"
                                    type="range"
                                    min="0"
                                    max="2.5"
                                    step="0.5"
                                    value={weekDraftBeyondBonus[athlete.id] ?? 0}
                                    onChange={e =>
                                      setWeekDraftBeyondBonus(prev => ({
                                        ...prev,
                                        [athlete.id]: Number(e.target.value)
                                      }))
                                    }
                                  />
                                </div>

                                <div className="training-part-box" style={{ padding: 12 }}>
                                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                                    <span className="muted">Korekta trenera:</span>
                                    <strong style={{ color: '#7dd3fc' }}>
                                      {calc.coachAdjustment >= 0
                                        ? `+${calc.coachAdjustment.toFixed(1)}`
                                        : calc.coachAdjustment.toFixed(1)}
                                    </strong>
                                  </div>
                                  <input
                                    className="range-input"
                                    type="range"
                                    min="-1.5"
                                    max="1.5"
                                    step="0.1"
                                    value={calc.coachAdjustment}
                                    onChange={e =>
                                      setWeekDraftCoachAdj(prev => ({
                                        ...prev,
                                        [athlete.id]: Number(e.target.value)
                                      }))
                                    }
                                  />
                                </div>
                              </div>

                              <label style={{ display: 'block', marginTop: 12 }}>
                                <span style={{ fontSize: 12, color: '#93c5fd', fontWeight: 700 }}>
                                  💬 Komentarz za cały tydzień treningowy dla {athlete.name}:
                                </span>
                                <input
                                  className="field"
                                  style={{ marginTop: 6, padding: '10px 12px', fontSize: 13 }}
                                  value={weekDraftFeedback[athlete.id] ?? ''}
                                  onChange={e =>
                                    setWeekDraftFeedback(prev => ({
                                      ...prev,
                                      [athlete.id]: e.target.value
                                    }))
                                  }
                                  placeholder={`Podsumowanie tygodnia treningowego dla ${athlete.name}...`}
                                />
                              </label>
                            </div>

                            <div style={{ textAlign: 'right', minWidth: 130 }}>
                              <div
                                style={{
                                  display: 'inline-block',
                                  padding: '10px 16px',
                                  borderRadius: 12,
                                  background: badge.bg,
                                  border: `1px solid ${badge.border}`,
                                  color: badge.color,
                                  fontWeight: 900,
                                  fontSize: 22
                                }}
                              >
                                {shownScore.toFixed(1)}
                              </div>
                              <div style={{ fontSize: 11, fontWeight: 700, color: isBeyond ? '#e879f9' : badge.color, marginTop: 6 }}>
                                {isBeyond ? 'PONAD SKALĘ' : badge.label}
                              </div>
                              {liveGroupAverage !== null && (
                                <div style={{ fontSize: 11, color: aboveAvg ? '#86efac' : '#94a3b8', marginTop: 4 }}>
                                  {aboveAvg ? '▲ Powyżej śr. grupy' : '▼ Poniżej śr. grupy'}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      )
                    })}

                    <div style={{ marginTop: 22, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                      <button className="primary" onClick={saveWeeklyRatingRecord}>
                        ✓ Zapisz stan tygodnia i zaktualizuj Rating Ogólny
                      </button>
                      <button
                        type="button"
                        className="secondary"
                        onClick={() => openPlayerPortal('rating')}
                      >
                        📱 Podgląd widoku zawodnika
                      </button>
                    </div>
                  </div>
                )}
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2>📊 Historia Ratingów Tygodniowych</h2>
                  <span className="muted">{weeklyRatings.length} zapisanych tygodni</span>
                </div>

                {weeklyRatings.length === 0 ? (
                  <div className="empty-state">
                    Nie zapisano jeszcze żadnego tygodnia.<br />
                    Uzupełnij dane powyżej i kliknij <strong>Zapisz stan tygodnia</strong>.
                  </div>
                ) : weeklyRatings.map(record => {
                  const sortedEntries = [...record.entries].sort(
                    (a, b) => (b.displayRating ?? b.finalRating) - (a.displayRating ?? a.finalRating)
                  )

                  return (
                    <div className="test-card" key={record.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
                        <div>
                          <div className="small-label">
                            {record.weekStart} – {record.weekEnd} • Planowane treningi: <strong>{record.plannedSessions}</strong>
                          </div>
                          <h3 style={{ margin: '4px 0' }}>{record.label}</h3>
                          <div style={{ fontSize: 13, color: '#86efac', fontWeight: 700 }}>
                            ⭐ Średni Rating Grupy w tym tygodniu: {record.groupAverage.toFixed(1)}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="secondary"
                            style={{ padding: '7px 12px', fontSize: 12 }}
                            onClick={() => loadWeekIntoDraft(record)}
                          >
                            Aktualizuj tydzień
                          </button>
                          <button
                            className="danger"
                            style={{ padding: '7px 12px', fontSize: 12 }}
                            onClick={() => deleteWeeklyRatingRecord(record.id)}
                          >
                            Usuń
                          </button>
                        </div>
                      </div>

                      <div className="table-scroll">
                        <div className="ranking-table-inner">
                          <div className="ranking-header">
                            <div>MIEJSCE</div>
                            <div>ZAWODNIK (TRENINGI)</div>
                            <div>RATING TYG.</div>
                            <div>DO ŚR. GRUPY</div>
                          </div>

                          {sortedEntries.map((en, idx) => {
                            const ath = athletes.find(a => a.id === en.athleteId)
                            const shownScore = en.displayRating ?? en.finalRating
                            const diff = Number((shownScore - record.groupAverage).toFixed(1))
                            const badge = getRatingBadgeStyle(Math.min(10, shownScore))

                            return (
                              <div className="ranking-row" key={en.athleteId}>
                                <div className="ranking-place">{idx + 1}.</div>
                                <div className="ranking-athlete">
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                    <div style={{ fontSize: 18 }}>{ath?.avatar ?? '⚽'}</div>
                                    <div>
                                      {ath?.name ?? 'Zawodnik'}{' '}
                                      <span className="small-label" style={{ fontWeight: 400 }}>
                                        ({en.attendedSessions}/{en.plannedSessions} tr. • Gra {en.gameScore ?? '—'}/10 • Zaang. {en.engagementScore ?? '—'}/10)
                                      </span>
                                      {en.privateFeedback && (
                                        <div className="small-label" style={{ color: '#93c5fd', marginTop: 2 }}>
                                          💬 Komentarz tyg.: „{en.privateFeedback}"
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                                <div>
                                  <span
                                    style={{
                                      padding: '3px 9px',
                                      borderRadius: 6,
                                      background: badge.bg,
                                      border: `1px solid ${badge.border}`,
                                      color: badge.color,
                                      fontWeight: 800
                                    }}
                                  >
                                    {shownScore.toFixed(1)}
                                  </span>
                                </div>
                                <div style={{ fontWeight: 700, fontSize: 12, color: diff >= 0 ? '#86efac' : '#fcd34d' }}>
                                  {diff >= 0 ? `+${diff.toFixed(1)}` : diff.toFixed(1)}
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  )
                })}
              </section>
            </>
          )}

          {active === 'Wyzwania' && (
            <>
              <section className="panel">
                <h2>🔥 Utwórz nowe wyzwanie (tylko Trener)</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  Tylko Ty możesz tworzyć i edytować wyzwania. Zawodnicy widzą opublikowane wyzwania w swoim <strong>Widoku Zawodnika</strong> po zalogowaniu PIN-em.
                </p>

                <div className="test-grid">
                  <label>
                    <span className="muted">Nazwa wyzwania</span>
                    <input
                      className="field"
                      value={chTitle}
                      onChange={e => setChTitle(e.target.value)}
                      placeholder="Np. Wyzwanie miesięczne: Bieg na 5 km"
                    />
                  </label>

                  <label>
                    <span className="muted">Rodzaj wyzwania</span>
                    <select
                      className="field"
                      value={chMode}
                      onChange={e => setChMode(e.target.value as 'metric' | 'completion')}
                    >
                      <option value="metric">Ranking czasowy / wynikowy (np. czas biegu, liczba podbić)</option>
                      <option value="completion">Na zaliczenie (wykonane / niewykonane)</option>
                    </select>
                  </label>

                  <label>
                    <span className="muted">Data rozpoczęcia</span>
                    <input
                      className="field"
                      type="date"
                      value={chStartDate}
                      onChange={e => setChStartDate(e.target.value)}
                    />
                  </label>

                  <label>
                    <span className="muted">Termin zakończenia</span>
                    <input
                      className="field"
                      type="date"
                      value={chEndDate}
                      onChange={e => setChEndDate(e.target.value)}
                    />
                  </label>

                  {chMode === 'metric' && (
                    <>
                      <label>
                        <span className="muted">Jednostka pomiaru</span>
                        <input
                          className="field"
                          value={chUnit}
                          onChange={e => setChUnit(e.target.value)}
                          placeholder="Np. min, sek, km, podbicia"
                        />
                      </label>

                      <label>
                        <span className="muted">Kierunek rankingu</span>
                        <select
                          className="field"
                          value={chDirection}
                          onChange={e => setChDirection(e.target.value as 'higher' | 'lower')}
                        >
                          <option value="lower">Niższy wynik = 1. miejsce (np. czas biegu)</option>
                          <option value="higher">Wyższy wynik = 1. miejsce (np. km, żonglerka)</option>
                        </select>
                      </label>
                    </>
                  )}
                </div>

                <label style={{ display: 'block', marginTop: 16 }}>
                  <span className="muted">Zasady / opis wyzwania (opcjonalnie)</span>
                  <textarea
                    className="field"
                    rows={2}
                    value={chDescription}
                    onChange={e => setChDescription(e.target.value)}
                    placeholder="Np. Przebiegnij 5 km w dowolnym dniu miesiąca i wrzuć zrzut ekranu z zegarka lub Stravy."
                  />
                </label>

                <div style={{ marginTop: 16 }}>
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={chRequirePhoto}
                      onChange={e => setChRequirePhoto(e.target.checked)}
                      style={{ width: 18, height: 18, accentColor: '#0ea5e9' }}
                    />
                    <span style={{ fontSize: 13 }}>
                      📷 Wymagaj od zawodnika wrzucenia zdjęcia jako potwierdzenia
                    </span>
                  </label>
                </div>

                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={createChallenge}>
                    + Opublikuj wyzwanie
                  </button>
                </div>
              </section>

              {challenges.length === 0 ? (
                <section className="panel">
                  <div className="empty-state">
                    Nie utworzyłeś jeszcze żadnego wyzwania.<br />
                    Dodaj pierwsze wyzwanie tygodniowe lub miesięczne powyżej.
                  </div>
                </section>
              ) : challenges.map(challenge => {
                const completedCount = challenge.entries.length
                const totalAthletes = athletes.length
                const completionPct = totalAthletes > 0 ? Math.round((completedCount / totalAthletes) * 100) : 0
                const rankingRows = getChallengeRankingRows(challenge)

                return (
                  <section className="panel" key={challenge.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                      <div style={{ flex: 1, minWidth: 250 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span
                            style={{
                              padding: '3px 9px',
                              borderRadius: 6,
                              fontSize: 11,
                              fontWeight: 800,
                              background: challenge.active ? '#13362b' : '#24364e',
                              color: challenge.active ? '#86efac' : '#94a3b8'
                            }}
                          >
                            {challenge.active ? 'AKTYWNE' : 'ZAKOŃCZONE'}
                          </span>
                          <span className="small-label">{challenge.startDate} – {challenge.endDate}</span>
                          {challenge.requirePhoto && (
                            <span className="badge" style={{ marginTop: 0 }}>📷 Wymagane zdjęcie</span>
                          )}
                        </div>

                        <h2 style={{ margin: '8px 0 6px' }}>{challenge.title}</h2>
                        {challenge.description && (
                          <p className="muted" style={{ fontSize: 13, margin: '0 0 12px', lineHeight: 1.6 }}>
                            {challenge.description}
                          </p>
                        )}

                        <div style={{ maxWidth: 420 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                            <span className="muted">Udział drużyny:</span>
                            <strong>{completedCount} / {totalAthletes} ({completionPct}%)</strong>
                          </div>
                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{ width: `${completionPct}%`, background: '#38bdf8' }}
                            />
                          </div>
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <button
                          className="primary"
                          style={{ padding: '9px 13px', fontSize: 12 }}
                          onClick={() => openPlayerPortal('challenge', challenge.id)}
                        >
                          📱 Otwórz dla zawodnika
                        </button>
                        <button
                          className="secondary"
                          style={{ padding: '8px 13px', fontSize: 12 }}
                          onClick={() => copyChallengeLink(challenge.id)}
                        >
                          🔗 Kopiuj link wyzwania
                        </button>
                        <button
                          className="secondary"
                          style={{ padding: '8px 13px', fontSize: 12 }}
                          onClick={() => toggleChallengeActive(challenge.id)}
                        >
                          {challenge.active ? 'Zakończ wyzwanie' : 'Wznów wyzwanie'}
                        </button>
                        <button
                          className="danger"
                          style={{ padding: '8px 13px', fontSize: 12 }}
                          onClick={() => deleteChallenge(challenge.id)}
                        >
                          Usuń
                        </button>
                      </div>
                    </div>

                    {challenge.mode === 'metric' && (
                      <>
                        {renderRankingTable(
                          `🏆 Ranking wyzwania (${challenge.direction === 'lower' ? 'niższy czas = lepiej' : 'wyższy wynik = lepiej'})`,
                          rankingRows,
                          challenge.unit ?? ''
                        )}

                        {athletes.length > 0 && (
                          <div className="test-card" style={{ marginTop: 14 }}>
                            <div className="small-label" style={{ fontWeight: 700, marginBottom: 8 }}>
                              + Dodaj lub popraw wynik ręcznie (Trener):
                            </div>
                            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
                              <select
                                className="field"
                                style={{ marginTop: 0, maxWidth: 240 }}
                                value={coachChEntryAthleteId[challenge.id] ?? ''}
                                onChange={e =>
                                  setCoachChEntryAthleteId(prev => ({
                                    ...prev,
                                    [challenge.id]: e.target.value
                                  }))
                                }
                              >
                                <option value="">Wybierz zawodnika...</option>
                                {athletes.map(a => (
                                  <option key={a.id} value={a.id}>
                                    {a.name}
                                  </option>
                                ))}
                              </select>
                              <input
                                className="field"
                                type="number"
                                step="any"
                                style={{ marginTop: 0, maxWidth: 160 }}
                                placeholder={`Wynik (${challenge.unit})`}
                                value={coachChEntryValue[challenge.id] ?? ''}
                                onChange={e =>
                                  setCoachChEntryValue(prev => ({
                                    ...prev,
                                    [challenge.id]: e.target.value
                                  }))
                                }
                              />
                              <button
                                type="button"
                                className="secondary"
                                onClick={() => saveCoachChallengeEntry(challenge)}
                              >
                                Zapisz wynik
                              </button>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    {challenge.mode === 'completion' && (
                      <div className="test-card" style={{ marginTop: 16 }}>
                        <h3 style={{ marginTop: 0, fontSize: 15 }}>Status wykonania w drużynie</h3>
                        {athletes.length === 0 ? (
                          <div className="empty-state">Dodaj zawodników w zakładce Zawodnicy.</div>
                        ) : athletes.map(athlete => {
                          const entry = challenge.entries.find(e => e.athleteId === athlete.id)
                          const done = Boolean(entry)

                          return (
                            <div className="athlete-row" key={athlete.id} style={{ padding: '12px 0' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                                <input
                                  type="checkbox"
                                  checked={done}
                                  onChange={() => toggleCompletionByCoach(challenge.id, athlete.id)}
                                  style={{ width: 19, height: 19, cursor: 'pointer', accentColor: '#22c55e' }}
                                />
                                <div>
                                  <div style={{ fontWeight: 700, color: done ? '#86efac' : '#e2e8f0' }}>
                                    {athlete.name} {done && '✓'}
                                  </div>
                                  <div className="small-label">
                                    {done ? `Zaliczono (${entry?.submittedAt})` : 'Oczekuje na wykonanie'}
                                    {entry?.note && ` — „${entry.note}”`}
                                  </div>
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                                {entry?.proofImage && (
                                  <button
                                    type="button"
                                    className="secondary"
                                    style={{ padding: '6px 11px', fontSize: 12, color: '#7dd3fc' }}
                                    onClick={() => setPreviewImage(entry.proofImage!)}
                                  >
                                    📷 Zobacz dowód
                                  </button>
                                )}
                                {done && (
                                  <button
                                    type="button"
                                    className="danger"
                                    style={{ padding: '6px 10px', fontSize: 12 }}
                                    onClick={() => removeChallengeEntry(challenge.id, athlete.id)}
                                  >
                                    Cofnij
                                  </button>
                                )}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </section>
                )
              })}
            </>
          )}

          {active === 'Treningi' && (
            <>
              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-label">Zapisane jednostki</div>
                  <div className="stat-number">{trainingNotes.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Średnia ocena treningu</div>
                  <div className="stat-number" style={{ color: '#86efac' }}>
                    {avgTrainingRating !== null ? `${avgTrainingRating.toFixed(1)}/10` : '—'}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Najwyższa ocena</div>
                  <div className="stat-number">
                    {trainingNotes.length > 0
                      ? `${Math.max(...trainingNotes.map(t => t.rating))}/10`
                      : '—'}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Ostatnia jednostka</div>
                  <div className="stat-number" style={{ fontSize: 18, marginTop: 14 }}>
                    {trainingNotes[0]?.date ?? '—'}
                  </div>
                </div>
              </div>

              <section className="panel">
                <h2>{editingTrainingId !== null ? '✏️ Edytuj konspekt treningowy' : '📝 Dodaj jednostkę treningową'}</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  Rozpisz trening na <strong>część wstępną, główną i końcową</strong>, zaznacz obecnych zawodników i wystaw im ocenę <strong>zaangażowania (1–10)</strong> — dane te automatycznie zaktualizują frekwencję i Rating tygodniowy.
                </p>

                <div className="test-grid">
                  <label>
                    <span className="muted">Data treningu</span>
                    <input
                      className="field"
                      type="date"
                      value={trainingDate}
                      onChange={e => setTrainingDate(e.target.value)}
                    />
                  </label>
                  <label>
                    <span className="muted">Nazwa / Temat treningu</span>
                    <input
                      className="field"
                      value={trainingTitle}
                      onChange={e => setTrainingTitle(e.target.value)}
                      placeholder="Np. Faza przejściowa A→O + finalizacja"
                    />
                  </label>
                </div>

                {/* Obecność i ocena zaangażowania zawodników po tym treningu */}
                {athletes.length > 0 && (
                  <div className="test-card" style={{ marginTop: 18 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                      <div>
                        <strong style={{ fontSize: 14 }}>👥 Obecność i zaangażowanie na tym treningu (1–10)</strong>
                        <div className="small-label" style={{ marginTop: 2 }}>
                          Zaznacz obecnych zawodników i wpisz ocenę — automatycznie zasili to frekwencję % i Rating tygodniowy.
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button
                          type="button"
                          className="secondary"
                          style={{ padding: '6px 10px', fontSize: 12, color: '#86efac' }}
                          onClick={() => setAllTrainingAthletesPresent(true)}
                        >
                          ✓ Wszyscy obecni
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => setAllTrainingAthletesEngagement(8)}
                        >
                          Ustaw wszystkim 8/10
                        </button>
                        <button
                          type="button"
                          className="secondary"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          onClick={() => setAllTrainingAthletesPresent(false)}
                        >
                          Odznacz wszystkich
                        </button>
                      </div>
                    </div>

                    <div className="train-att-row" style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
                      <div style={{ textAlign: 'center' }}>OBECNY</div>
                      <div>ZAWODNIK</div>
                      <div>ZAANGAŻOWANIE TRENERA (1–10)</div>
                    </div>

                    {athletes.map(athlete => {
                      const draft = trainingDraftAttendance[athlete.id] ?? {
                        present: false,
                        coachEngagement: 8
                      }
                      return (
                        <div className="train-att-row" key={athlete.id}>
                          <div style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={draft.present}
                              onChange={e => toggleTrainingAthletePresent(athlete.id, e.target.checked)}
                              style={{ width: 19, height: 19, cursor: 'pointer', accentColor: '#22c55e' }}
                            />
                          </div>
                          <div>
                            <div style={{ fontWeight: 700, fontSize: 13, color: draft.present ? '#f1f5f9' : '#64748b' }}>
                              {athlete.name}
                            </div>
                            <div className="small-label">{athlete.position}</div>
                          </div>
                          <div>
                            {draft.present ? (
                              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                <input
                                  className="range-input"
                                  style={{ marginTop: 0, maxWidth: 180 }}
                                  type="range"
                                  min="1"
                                  max="10"
                                  step="1"
                                  value={draft.coachEngagement}
                                  onChange={e =>
                                    setTrainingAthleteEngagement(athlete.id, Number(e.target.value))
                                  }
                                />
                                <strong style={{ color: '#86efac', minWidth: 42 }}>
                                  {draft.coachEngagement}/10
                                </strong>
                              </div>
                            ) : (
                              <span className="small-label" style={{ fontStyle: 'italic' }}>
                                Nieobecny
                              </span>
                            )}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}

                <div className="training-parts-grid">
                  <label className="training-part-box">
                    <div className="training-part-label">1. Część wstępna (Rozgrzewka)</div>
                    <textarea
                      className="field"
                      rows={4}
                      value={trainingIntro}
                      onChange={e => setTrainingIntro(e.target.value)}
                      placeholder="Np. 15 min — aktywacja, gra w dziadka 5v2, koordynacja z piłką..."
                    />
                  </label>

                  <label className="training-part-box">
                    <div className="training-part-label">2. Część główna</div>
                    <textarea
                      className="field"
                      rows={4}
                      value={trainingMain}
                      onChange={e => setTrainingMain(e.target.value)}
                      placeholder="Np. 45 min — gra pozycyjna 6v6+3, przejścia po odbiorze, finalizacja 2v1..."
                    />
                  </label>

                  <label className="training-part-box">
                    <div className="training-part-label">3. Część końcowa</div>
                    <textarea
                      className="field"
                      rows={4}
                      value={trainingClosing}
                      onChange={e => setTrainingClosing(e.target.value)}
                      placeholder="Np. 15 min — gra zadaniowa na 2 bramki, stałe fragmenty, schłodzenie..."
                    />
                  </label>
                </div>

                <label style={{ display: 'block', marginTop: 16 }}>
                  <span className="muted">Trening opisowy / szczegółowe założenia (opcjonalnie)</span>
                  <textarea
                    className="field"
                    rows={3}
                    value={trainingDescriptive}
                    onChange={e => setTrainingDescriptive(e.target.value)}
                    placeholder="Miejsce na pełny opis przebiegu zajęć, punkty coachingowe, wymiary pola, czas powtórzeń..."
                  />
                </label>

                <div className="test-card" style={{ marginTop: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <div>
                      <strong style={{ fontSize: 14 }}>📷 Zdjęcia / schematy treningowe (opcjonalnie)</strong>
                      <div className="help-text" style={{ marginTop: 3 }}>
                        Dodaj zdjęcie tablicy taktycznej, szkicu z zeszytu lub grafikę ćwiczenia.
                      </div>
                    </div>
                    <label className="secondary" style={{ cursor: 'pointer', display: 'inline-block', fontSize: 13 }}>
                      + Wybierz zdjęcia
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleTrainingImagesUpload}
                        style={{ display: 'none' }}
                      />
                    </label>
                  </div>

                  {trainingImages.length > 0 && (
                    <div className="training-images-grid">
                      {trainingImages.map((src, idx) => (
                        <div className="training-thumb-wrap" key={idx}>
                          <img
                            src={src}
                            alt={`Schemat ${idx + 1}`}
                            className="training-thumb"
                            onClick={() => setPreviewImage(src)}
                          />
                          <button
                            type="button"
                            className="training-thumb-remove"
                            onClick={() => removeDraftTrainingImage(idx)}
                          >
                            ✕ Usuń
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="test-card" style={{ marginTop: 16 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                    <strong style={{ fontSize: 14 }}>Twoja ocena jakości treningu (1–10)</strong>
                    {(() => {
                      const styleInfo = getTrainingRatingStyle(trainingRating)
                      return (
                        <span
                          style={{
                            padding: '5px 12px',
                            borderRadius: 8,
                            background: styleInfo.bg,
                            border: `1px solid ${styleInfo.border}`,
                            color: styleInfo.color,
                            fontWeight: 800,
                            fontSize: 15
                          }}
                        >
                          {trainingRating} / 10 — {styleInfo.label}
                        </span>
                      )
                    })()}
                  </div>

                  <input
                    className="range-input"
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={trainingRating}
                    onChange={e => setTrainingRating(Number(e.target.value))}
                  />
                </div>

                <label style={{ display: 'block', marginTop: 16 }}>
                  <span style={{ color: '#a5b4fc', fontWeight: 700, fontSize: 13 }}>
                    🔒 Twój prywatny komentarz / samoocena po treningu
                  </span>
                  <textarea
                    className="field"
                    rows={3}
                    value={trainingComment}
                    onChange={e => setTrainingComment(e.target.value)}
                    placeholder="Np. Bardzo wysoka intensywność w małych grach. Następnym razem skrócić tłumaczenie 2. ćwiczenia..."
                  />
                </label>

                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={saveTrainingNote}>
                    {editingTrainingId !== null ? '✓ Zapisz zmiany' : '+ Zapisz trening'}
                  </button>
                  {editingTrainingId !== null && (
                    <button className="secondary" style={{ marginLeft: 10 }} onClick={resetTrainingForm}>
                      Anuluj edycję
                    </button>
                  )}
                </div>
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2>📋 Historia zapisanych treningów</h2>
                  <span className="muted">{trainingNotes.length} wpisów</span>
                </div>

                {trainingNotes.length === 0 ? (
                  <div className="empty-state">
                    Nie dodałeś jeszcze żadnego treningu.<br />
                    Zapisz pierwszą jednostkę powyżej.
                  </div>
                ) : trainingNotes.map(item => {
                  const styleInfo = getTrainingRatingStyle(item.rating)
                  const hasParts = Boolean(item.introPart || item.mainPart || item.closingPart)
                  const presentPlayers = Array.isArray(item.attendance)
                    ? item.attendance.filter(a => a.present)
                    : []

                  return (
                    <div className="test-card" key={item.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 260 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                            <span className="small-label">{item.date}</span>
                            <span
                              style={{
                                padding: '3px 10px',
                                borderRadius: 6,
                                background: styleInfo.bg,
                                border: `1px solid ${styleInfo.border}`,
                                color: styleInfo.color,
                                fontWeight: 800,
                                fontSize: 12
                              }}
                            >
                              Ocena: {item.rating}/10 ({styleInfo.label})
                            </span>
                            {Array.isArray(item.attendance) && item.attendance.length > 0 && (
                              <span className="auto-pill">
                                👥 Obecni: {presentPlayers.length}/{item.attendance.length}
                              </span>
                            )}
                          </div>

                          <h3 style={{ margin: '8px 0 10px' }}>{item.title}</h3>

                          {presentPlayers.length > 0 && (
                            <div style={{ marginBottom: 10, fontSize: 12, color: '#cbd5e1' }}>
                              <strong>Oceny zaangażowania na treningu:</strong>{' '}
                              {presentPlayers.map(rec => {
                                const ath = athletes.find(a => a.id === rec.athleteId)
                                if (!ath) return null
                                return (
                                  <span className="badge" key={rec.athleteId} style={{ marginTop: 4 }}>
                                    <span style={{ marginRight: 4 }}>{ath.avatar ?? '⚽'}</span>
                                    {ath.name}: {rec.coachEngagement ?? 8}/10
                                  </span>
                                )
                              })}
                            </div>
                          )}

                          {hasParts && (
                            <div className="training-parts-grid" style={{ marginTop: 10 }}>
                              {item.introPart && (
                                <div className="result-box" style={{ marginTop: 0 }}>
                                  <div className="training-part-label">1. Część wstępna</div>
                                  <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                    {item.introPart}
                                  </div>
                                </div>
                              )}
                              {item.mainPart && (
                                <div className="result-box" style={{ marginTop: 0 }}>
                                  <div className="training-part-label">2. Część główna</div>
                                  <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                    {item.mainPart}
                                  </div>
                                </div>
                              )}
                              {item.closingPart && (
                                <div className="result-box" style={{ marginTop: 0 }}>
                                  <div className="training-part-label">3. Część końcowa</div>
                                  <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                    {item.closingPart}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {item.descriptivePlan && (
                            <div className="result-box" style={{ marginTop: 12 }}>
                              <div className="small-label" style={{ fontWeight: 700, marginBottom: 4 }}>
                                Opis treningu / założenia:
                              </div>
                              <div style={{ fontSize: 13, whiteSpace: 'pre-wrap', lineHeight: 1.6 }}>
                                {item.descriptivePlan}
                              </div>
                            </div>
                          )}

                          {item.images && item.images.length > 0 && (
                            <div style={{ marginTop: 12 }}>
                              <div className="small-label">Załączone zdjęcia / schematy (kliknij, aby powiększyć):</div>
                              <div className="training-images-grid">
                                {item.images.map((src, idx) => (
                                  <div className="training-thumb-wrap" key={idx}>
                                    <img
                                      src={src}
                                      alt={`Schemat treningowy ${idx + 1}`}
                                      className="training-thumb"
                                      onClick={() => setPreviewImage(src)}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {item.comment && (
                            <div className="coach-private-box" style={{ marginTop: 12 }}>
                              <div style={{ fontSize: 11, fontWeight: 700, color: '#a5b4fc', marginBottom: 4 }}>
                                🔒 PRYWATNY KOMENTARZ TRENERA:
                              </div>
                              <div style={{ whiteSpace: 'pre-wrap' }}>{item.comment}</div>
                            </div>
                          )}
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            className="secondary"
                            style={{ padding: '8px 12px', fontSize: 12 }}
                            onClick={() => startEditTrainingNote(item)}
                          >
                            Edytuj
                          </button>
                          <button
                            className="danger"
                            style={{ padding: '8px 12px', fontSize: 12 }}
                            onClick={() => deleteTrainingNote(item.id)}
                          >
                            Usuń
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </section>
            </>
          )}

          {active === 'Siłownia' && (
            <>
              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-label">Twoja masa ciała</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
                    <input
                      className="field"
                      type="number"
                      min="30"
                      max="250"
                      step="0.5"
                      value={coachBodyweight}
                      onChange={e => {
                        const val = Number(e.target.value)
                        if (Number.isFinite(val) && val >= 0) setCoachBodyweight(val)
                      }}
                      style={{ marginTop: 0, padding: '8px 10px', fontSize: 18, fontWeight: 800, color: '#38bdf8' }}
                    />
                    <span style={{ fontWeight: 700, color: '#94a3b8' }}>kg</span>
                  </div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Zapisane treningi</div>
                  <div className="stat-number">{gymWorkouts.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Aktywne cele</div>
                  <div className="stat-number">{gymGoals.length}</div>
                </div>

                <div className="stat-card">
                  <div className="stat-label">Śledzone ćwiczenia</div>
                  <div className="stat-number">{gymRecords.length}</div>
                </div>
              </div>

              <section className="panel">
                <h2>🎯 Twoje ruchome cele siłowe</h2>
                <div className="test-grid">
                  <label>
                    <span className="muted">Nazwa ćwiczenia</span>
                    <input
                      className="field"
                      list="gym-exercises-list"
                      value={goalExerciseInput}
                      onChange={e => setGoalExerciseInput(e.target.value)}
                      placeholder="Np. Wyciskanie leżąc"
                    />
                  </label>
                  <label>
                    <span className="muted">Docelowy ciężar (kg)</span>
                    <input
                      className="field"
                      type="number"
                      min="1"
                      step="0.5"
                      value={goalTargetInput}
                      onChange={e => setGoalTargetInput(e.target.value)}
                      placeholder="Np. 100"
                    />
                  </label>
                </div>

                <div style={{ marginTop: 16 }}>
                  <button className="primary" onClick={saveGymGoal}>
                    {editingGoalId !== null ? 'Zapisz zmianę celu' : '+ Dodaj cel'}
                  </button>
                  {editingGoalId !== null && (
                    <button
                      className="secondary"
                      style={{ marginLeft: 10 }}
                      onClick={() => {
                        setEditingGoalId(null)
                        setGoalExerciseInput('')
                        setGoalTargetInput('')
                      }}
                    >
                      Anuluj
                    </button>
                  )}
                </div>

                {gymGoals.length > 0 && (
                  <div className="test-grid" style={{ marginTop: 18 }}>
                    {gymGoals.map(goal => {
                      const best = getBestGymWeightForExercise(goal.exerciseName)
                      const currentBest = best ?? 0
                      const missing = goal.targetWeight - currentBest
                      const achieved = best !== null && missing <= 0
                      const percentDone = Math.min(100, Math.round((currentBest / goal.targetWeight) * 100))
                      const targetBwPercent = getBodyweightPercent(goal.targetWeight)

                      return (
                        <div className="test-card" key={goal.id} style={{ marginTop: 0 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
                            <div>
                              <h3 style={{ margin: '0 0 6px' }}>{goal.exerciseName}</h3>
                              <div className="small-label">
                                Cel: <strong>{goal.targetWeight} kg</strong> ({formatNumber(targetBwPercent)}% masy ciała)
                              </div>
                            </div>
                            <div style={{ display: 'flex', gap: 6 }}>
                              <button className="secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => startEditGymGoal(goal)}>
                                Edytuj
                              </button>
                              <button className="danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => deleteGymGoal(goal.id)}>
                                ✕
                              </button>
                            </div>
                          </div>

                          <div style={{ marginTop: 14, fontSize: 14 }}>
                            Aktualny rekord:{' '}
                            <strong style={{ color: '#7dd3fc' }}>
                              {best !== null ? `${best} kg (${formatNumber(getBodyweightPercent(best))}% MC)` : 'brak zapisanego wyniku'}
                            </strong>
                          </div>

                          <div className="progress-track">
                            <div
                              className="progress-fill"
                              style={{
                                width: `${percentDone}%`,
                                background: achieved ? '#22c55e' : '#0ea5e9'
                              }}
                            />
                          </div>

                          <div
                            style={{
                              marginTop: 12,
                              padding: '10px 12px',
                              borderRadius: 8,
                              fontSize: 13,
                              fontWeight: 700,
                              background: achieved ? '#12372d' : '#13263d',
                              border: `1px solid ${achieved ? '#21634b' : '#26486e'}`,
                              color: achieved ? '#86efac' : '#7dd3fc'
                            }}
                          >
                            {achieved
                              ? `✓ Cel osiągnięty! (+${formatNumber(Math.abs(missing))} kg ponad cel)`
                              : `Brakuje jeszcze ${formatNumber(missing)} kg do celu (${percentDone}%)`}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>

              <section className="panel">
                <h2>➕ Zapisz swój trening siłowy</h2>
                <datalist id="gym-exercises-list">
                  {gymRecords.map(rec => (
                    <option key={rec.displayName} value={rec.displayName} />
                  ))}
                </datalist>

                <div className="test-grid">
                  <label>
                    <span className="muted">Nazwa treningu</span>
                    <input
                      className="field"
                      value={workoutTitle}
                      onChange={e => setWorkoutTitle(e.target.value)}
                      placeholder="Np. Trening A – Góra / Siła"
                    />
                  </label>
                  <label>
                    <span className="muted">Data treningu</span>
                    <input
                      className="field"
                      type="date"
                      value={workoutDate}
                      onChange={e => setWorkoutDate(e.target.value)}
                    />
                  </label>
                </div>

                <div className="test-card" style={{ marginTop: 18 }}>
                  <h3 style={{ marginTop: 0, fontSize: 15 }}>Dodaj ćwiczenie do planu dnia</h3>
                  <div className="test-grid">
                    <label>
                      <span className="muted">Ćwiczenie</span>
                      <input
                        className="field"
                        list="gym-exercises-list"
                        value={exNameInput}
                        onChange={e => setExNameInput(e.target.value)}
                        placeholder="Np. Wyciskanie leżąc"
                      />
                    </label>
                    <label>
                      <span className="muted">Serie × Powtórzenia</span>
                      <input
                        className="field"
                        value={exSetsRepsInput}
                        onChange={e => setExSetsRepsInput(e.target.value)}
                        placeholder="Np. 4x6 lub 3x8"
                      />
                    </label>
                    <label>
                      <span className="muted">Ciężar (kg)</span>
                      <input
                        className="field"
                        type="number"
                        min="0"
                        step="0.5"
                        value={exWeightInput}
                        onChange={e => setExWeightInput(e.target.value)}
                        placeholder="Np. 95"
                      />
                    </label>
                    <label>
                      <span className="muted">Notatka do ćwiczenia (opcjonalnie)</span>
                      <input
                        className="field"
                        value={exNoteInput}
                        onChange={e => setExNoteInput(e.target.value)}
                        placeholder="Np. zapas 1 powt., dobra technika"
                      />
                    </label>
                  </div>

                  <div style={{ marginTop: 14 }}>
                    <button type="button" className="secondary" onClick={addDraftExercise}>
                      + Dodaj ćwiczenie do listy
                    </button>
                  </div>

                  {draftExercises.length > 0 && (
                    <div style={{ marginTop: 18, borderTop: '1px solid #223650', paddingTop: 14 }}>
                      <strong style={{ fontSize: 13 }}>Ćwiczenia w tym treningu ({draftExercises.length}):</strong>
                      {draftExercises.map(ex => (
                        <div className="athlete-row" key={ex.id} style={{ padding: '12px 0' }}>
                          <div>
                            <div style={{ fontWeight: 700 }}>{ex.name} — {ex.setsReps}</div>
                            <div style={{ marginTop: 5, fontSize: 13 }}>
                              <strong style={{ color: '#7dd3fc' }}>{ex.weight} kg</strong>{' '}
                              <span className="bw-pill">{formatNumber(getBodyweightPercent(ex.weight))}% masy ciała</span>
                              {ex.note && <span className="muted" style={{ marginLeft: 10 }}>({ex.note})</span>}
                            </div>
                          </div>
                          <button type="button" className="danger" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => removeDraftExercise(ex.id)}>
                            Usuń
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <label style={{ display: 'block', marginTop: 16 }}>
                  <span className="muted">Ogólna notatka po treningu</span>
                  <input
                    className="field"
                    value={workoutNotes}
                    onChange={e => setWorkoutNotes(e.target.value)}
                    placeholder="Np. Bardzo dobra dynamika..."
                  />
                </label>

                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={saveGymWorkout}>
                    ✓ Zapisz cały trening
                  </button>
                </div>
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2>📋 Historia Twoich treningów</h2>
                  <span className="muted">{gymWorkouts.length} treningów</span>
                </div>

                {gymWorkouts.length === 0 ? (
                  <div className="empty-state">
                    Nie zapisałeś jeszcze żadnego treningu siłowego.
                  </div>
                ) : gymWorkouts.map(workout => (
                  <div className="test-card" key={workout.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <div className="small-label">{workout.date}</div>
                        <h3 style={{ margin: '5px 0 6px' }}>{workout.title}</h3>
                        {workout.notes && (
                          <div className="muted" style={{ fontSize: 13, fontStyle: 'italic', marginBottom: 8 }}>
                            „{workout.notes}”
                          </div>
                        )}
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          className="secondary"
                          style={{ padding: '8px 12px', fontSize: 12 }}
                          onClick={() => copyWorkoutToDraft(workout)}
                        >
                          Powtórz szablon
                        </button>
                        <button className="danger" style={{ padding: '8px 12px', fontSize: 12 }} onClick={() => deleteGymWorkout(workout.id)}>
                          Usuń
                        </button>
                      </div>
                    </div>

                    <div className="table-scroll" style={{ marginTop: 10 }}>
                      <div className="gym-table-inner">
                        <div className="gym-ex-header">
                          <div>ĆWICZENIE</div>
                          <div className="num-col">SERIE × POWT.</div>
                          <div className="num-col">CIĘŻAR</div>
                          <div className="num-col">% MASY CIAŁA</div>
                          <div>NOTATKA</div>
                        </div>

                        {workout.exercises.map(ex => (
                          <div className="gym-ex-row" key={ex.id}>
                            <div style={{ fontWeight: 700 }}>{ex.name}</div>
                            <div className="num-col muted">{ex.setsReps}</div>
                            <div className="num-col ranking-value">{ex.weight} kg</div>
                            <div className="num-col">
                              <span className="bw-pill">{formatNumber(getBodyweightPercent(ex.weight))}% MC</span>
                            </div>
                            <div className="muted" style={{ fontSize: 12 }}>{ex.note || '—'}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {active === 'Mecze' && (
            <>
              <div className="dashboard-grid">
                <div className="stat-card">
                  <div className="stat-label">Rozegrane mecze</div>
                  <div className="stat-number">{matches.length}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Bramki / Asysty (B+A)</div>
                  <div className="stat-number">{totalTeamGoals + totalTeamAssists}</div>
                  <div className="small-label" style={{ marginTop: 4 }}>
                    {totalTeamGoals} br. • {totalTeamAssists} as.
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Śr. zaangażowanie (od graczy)</div>
                  <div className="stat-number" style={{ color: '#86efac' }}>
                    {globalAvgEngagement !== null ? `${globalAvgEngagement.toFixed(1)}/10` : '—'}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Śr. zmęczenie (od graczy)</div>
                  <div className="stat-number" style={{ color: '#fcd34d' }}>
                    {globalAvgFatigue !== null ? `${globalAvgFatigue.toFixed(1)}/10` : '—'}
                  </div>
                </div>
              </div>

              <section className="panel">
                <h2>Dodaj nowy mecz (Panel Trenera)</h2>
                <p className="muted" style={{ fontSize: 13, lineHeight: 1.6 }}>
                  Zapisz wynik, skład, bramki, asysty oraz <strong>🧤 czyste konto</strong> dla bramkarzy (punktowane w ratingu na równi z bramkami napastników). Przy każdym zawodniku możesz też wystawić <strong>Grę (1–10)</strong>, <strong>Zaangażowanie (1–10)</strong>, <strong>Bonus ponad skalę</strong> i <strong>komentarz pomeczowy</strong>.
                </p>

                {athletes.length === 0 ? (
                  <div className="empty-state">
                    Najpierw dodaj zawodników w zakładce <strong>Zawodnicy</strong>, aby móc przypisać im występy.
                  </div>
                ) : (
                  <>
                    <div className="test-grid">
                      <label>
                        <span className="muted">Data meczu</span>
                        <input
                          className="field"
                          type="date"
                          value={matchDate}
                          onChange={e => setMatchDate(e.target.value)}
                        />
                      </label>
                      <label>
                        <span className="muted">Przeciwnik</span>
                        <input
                          className="field"
                          value={matchOpponent}
                          onChange={e => setMatchOpponent(e.target.value)}
                          placeholder="Np. Orzeł Warszawa"
                        />
                      </label>
                      <label>
                        <span className="muted">Wynik meczu (opcjonalnie)</span>
                        <input
                          className="field"
                          value={matchResult}
                          onChange={e => setMatchResult(e.target.value)}
                          placeholder="Np. 3:1"
                        />
                      </label>
                      <label>
                        <span className="muted">Typ meczu</span>
                        <select
                          className="field"
                          value={matchType}
                          onChange={e => setMatchType(e.target.value as 'ligowy' | 'sparing' | 'turniej')}
                        >
                          <option value="ligowy">Mecz ligowy</option>
                          <option value="sparing">Sparing</option>
                          <option value="turniej">Turniej</option>
                        </select>
                      </label>
                      {matchType === 'turniej' && (
                        <label>
                          <span className="muted">Nawierzchnia turnieju</span>
                          <select
                            className="field"
                            value={tournamentType}
                            onChange={e => setTournamentType(e.target.value as 'trawa' | 'hala')}
                          >
                            <option value="trawa">Trawa</option>
                            <option value="hala">Hala</option>
                          </select>
                        </label>
                      )}
                      {matchType === 'turniej' && tournamentType === 'hala' && (
                        <div style={{ marginTop: 16, padding: 12, background: '#1e293b', borderRadius: 6, border: '1px solid #38bdf8' }}>
                          <strong style={{ display: 'block', marginBottom: 12, color: '#38bdf8' }}>⚽ Ustawienie hali (1 bramkarz + 4 zawodników)</strong>
                          
                          <label style={{ display: 'block', marginBottom: 12 }}>
                            <span className="muted">Formacja taktyczna</span>
                            <select
                              className="field"
                              value={hallFormation}
                              onChange={e => setHallFormation(e.target.value as HallFormation)}
                            >
                              <option value="1-2-1-1">1-2-1-1 (Bramkarz-Obrona-Pomocnik-Atak)</option>
                              <option value="1-1-2-1">1-1-2-1 (Bramkarz-Obrona-Pomoc-Atak)</option>
                              <option value="1-2-2">1-2-2 (Bramkarz-Obrona-Pomoc-Atak)</option>
                              <option value="1-3-1">1-3-1 (Bramkarz-Obrona-Atak)</option>
                            </select>
                          </label>

                          <label style={{ display: 'block', marginBottom: 12 }}>
                            <span className="muted">🧤 Bramkarz</span>
                            <select
                              className="field"
                              value={hallGoalkeeper ?? ''}
                              onChange={e => setHallGoalkeeper(Number(e.target.value))}
                            >
                              <option value="">Wybierz bramkarza</option>
                              {athletes.map(a => (
                                <option key={a.id} value={a.id}>{a.name} ({a.position})</option>
                              ))}
                            </select>
                          </label>

                          <label style={{ display: 'block', marginBottom: 8 }}>
                            <span className="muted">👥 Zawodnicy pola (zaznacz 4 osoby)</span>
                          </label>
                          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 8, marginBottom: 12 }}>
                            {athletes
                              .filter(a => a.id !== hallGoalkeeper)
                              .map(athlete => (
                                <label key={athlete.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, background: '#0f172a', borderRadius: 4, cursor: 'pointer' }}>
                                  <input
                                    type="checkbox"
                                    checked={hallFieldPlayers.includes(athlete.id)}
                                    onChange={e => {
                                      if (e.target.checked) {
                                        if (hallFieldPlayers.length < 4) {
                                          setHallFieldPlayers([...hallFieldPlayers, athlete.id])
                                        } else {
                                          alert('Możesz wybrać maksymalnie 4 zawodników pola')
                                        }
                                      } else {
                                        setHallFieldPlayers(hallFieldPlayers.filter(id => id !== athlete.id))
                                      }
                                    }}
                                    style={{ cursor: 'pointer' }}
                                  />
                                  <span style={{ fontSize: 12 }}>{athlete.name}</span>
                                </label>
                              ))}
                          </div>
                          <div className="muted" style={{ fontSize: 12 }}>
                            Wybranych zawodników: {hallFieldPlayers.length}/4
                          </div>
                        </div>
                      )}
                    </div>

                    <label style={{ display: 'block', marginTop: 18 }}>
                      <span style={{ color: '#a5b4fc', fontWeight: 700, fontSize: 13 }}>
                        🔒 Prywatna notatka trenera do całego meczu (tylko dla Ciebie)
                      </span>
                      <textarea
                        className="field"
                        rows={2}
                        value={matchCoachNote}
                        onChange={e => setMatchCoachNote(e.target.value)}
                        placeholder="Np. Założenia taktyczne zrealizowane w 1 połowie..."
                      />
                    </label>

                    <div style={{ marginTop: 22 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 10 }}>
                        <strong style={{ fontSize: 14 }}>Kadra meczowa, liczby, czyste konta (🧤) i komentarz pomeczowy</strong>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="button" className="secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => toggleAllDraftPlayers(true)}>
                            Zaznacz wszystkich
                          </button>
                          <button type="button" className="secondary" style={{ padding: '6px 10px', fontSize: 12 }} onClick={() => toggleAllDraftPlayers(false)}>
                            Odznacz wszystkich
                          </button>
                        </div>
                      </div>

                      <div style={{ marginTop: 20, marginBottom: 16 }}>
                        <strong style={{ fontSize: 13, color: '#a5b4fc', display: 'block', marginBottom: 12 }}>
                          👥 Podgląd sylwetek zawodników z edycją bramek po strefach
                        </strong>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>
                          {athletes.map(athlete => {
                            const stat = matchDraftStats[athlete.id] ?? {
                              played: false,
                              goals: '0',
                              assists: '0',
                              goalsLeftFoot: '0',
                              goalsRightFoot: '0',
                              goalsHead: '0',
                              cleanSheet: false,
                              coachGame: '7',
                              coachEngagement: '8',
                              beyondBonus: '0',
                              coachPlayerNote: ''
                            }
                            return (
                              <div
                                key={athlete.id}
                                style={{
                                  opacity: stat.played ? 1 : 0.5,
                                  pointerEvents: stat.played ? 'auto' : 'none',
                                  transition: 'opacity 0.2s'
                                }}
                              >
                                <PlayerSilhouetteCard
                                  athleteId={athlete.id}
                                  athleteName={athlete.name}
                                  athleteJerseyNumber={athlete.jerseyNumber || '?'}
                                  goalsHead={Number(stat.goalsHead) || 0}
                                  goalsLeftFoot={Number(stat.goalsLeftFoot) || 0}
                                  goalsRightFoot={Number(stat.goalsRightFoot) || 0}
                                  isEditable={stat.played}
                                  onGoalsChange={(part, value) => {
                                    const fieldMap: Record<BodyPart, 'goalsLeftFoot' | 'goalsRightFoot' | 'goalsHead'> = {
                                      leftFoot: 'goalsLeftFoot',
                                      rightFoot: 'goalsRightFoot',
                                      head: 'goalsHead'
                                    }
                                    updateDraftStat(athlete.id, fieldMap[part], String(value))
                                  }}
                                />
                              </div>
                            )
                          })}
                        </div>
                      </div>

                      <div className="test-card" style={{ padding: '12px 16px' }}>
                        <div className="table-scroll">
                          <div style={{ minWidth: 640 }}>
                            <div className="match-player-input-row" style={{ color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
                              <div style={{ textAlign: 'center' }}>GRAŁ</div>
                              <div>ZAWODNIK</div>
                              <div style={{ textAlign: 'center' }}>BR.</div>
                              <div style={{ textAlign: 'center' }}>BR.L</div>
                              <div style={{ textAlign: 'center' }}>BR.G</div>
                              <div style={{ textAlign: 'center' }}>BR.P</div>
                              <div style={{ textAlign: 'center' }}>AS.</div>
                              <div style={{ textAlign: 'center' }} title="Czyste konto bramkarza">🧤 CZ.K</div>
                              <div style={{ textAlign: 'center' }}>GRA 1-10</div>
                              <div style={{ textAlign: 'center' }}>ZAANG</div>
                              <div style={{ textAlign: 'center' }}>BONUS +</div>
                            </div>

                            {athletes.map(athlete => {
                              const stat = matchDraftStats[athlete.id] ?? {
                                played: false,
                                goals: '0',
                                assists: '0',
                                goalsLeftFoot: '0',
                                goalsRightFoot: '0',
                                goalsHead: '0',
                                cleanSheet: false,
                                coachGame: '7',
                                coachEngagement: '8',
                                beyondBonus: '0',
                                coachPlayerNote: ''
                              }
                              return (
                                <div key={athlete.id} style={{ borderBottom: '1px solid #1e3048', paddingBottom: 10 }}>
                                  <div className="match-player-input-row" style={{ borderBottom: 0, paddingBottom: 6 }}>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        type="checkbox"
                                        checked={stat.played}
                                        onChange={e => updateDraftStat(athlete.id, 'played', e.target.checked)}
                                        style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#0ea5e9' }}
                                      />
                                    </div>
                                    <div>
                                      <div style={{ fontWeight: 700, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <span>{athlete.avatar ?? '⚽'}</span>
                                        {athlete.name}
                                      </div>
                                      <div className="small-label">{athlete.position}</div>
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        className="field-compact"
                                        type="number"
                                        min="0"
                                        value={stat.goals}
                                        onChange={e => updateDraftStat(athlete.id, 'goals', e.target.value)}
                                      />
                                    </div>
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
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        className="field-compact"
                                        type="number"
                                        min="0"
                                        value={stat.assists}
                                        onChange={e => updateDraftStat(athlete.id, 'assists', e.target.value)}
                                      />
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        type="checkbox"
                                        checked={stat.cleanSheet}
                                        onChange={e => updateDraftStat(athlete.id, 'cleanSheet', e.target.checked)}
                                        title="Czyste konto (bramkarz)"
                                        style={{ width: 18, height: 18, cursor: 'pointer', accentColor: '#c084fc' }}
                                      />
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        className="field-compact"
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={stat.coachGame}
                                        onChange={e => updateDraftStat(athlete.id, 'coachGame', e.target.value)}
                                      />
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        className="field-compact"
                                        type="number"
                                        min="1"
                                        max="10"
                                        value={stat.coachEngagement}
                                        onChange={e => updateDraftStat(athlete.id, 'coachEngagement', e.target.value)}
                                      />
                                    </div>
                                    <div style={{ textAlign: 'center' }}>
                                      <input
                                        className="field-compact"
                                        type="number"
                                        min="0"
                                        max="3"
                                        step="0.5"
                                        value={stat.beyondBonus}
                                        onChange={e => updateDraftStat(athlete.id, 'beyondBonus', e.target.value)}
                                      />
                                    </div>
                                  </div>

                                  {stat.played && (
                                    <div style={{ paddingLeft: 42, paddingRight: 8 }}>
                                      <input
                                        className="field"
                                        style={{ marginTop: 4, padding: '8px 11px', fontSize: 12 }}
                                        value={stat.coachPlayerNote}
                                        onChange={e => updateDraftStat(athlete.id, 'coachPlayerNote', e.target.value)}
                                        placeholder={`Komentarz trenera po tym meczu dla ${athlete.name} (opcjonalnie)...`}
                                      />
                                    </div>
                                  )}
                                </div>
                              )
                            })}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div style={{ marginTop: 20 }}>
                      <button className="primary" onClick={saveMatch}>+ Zapisz mecz</button>
                    </div>
                  </>
                )}
              </section>

              <section className="panel">
                <h2>🏆 Klasyfikacja kanadyjska i czyste konta</h2>
                {renderCanadianRankingTable()}
              </section>

              <section className="panel">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
                  <h2>Historia rozegranych meczów</h2>
                  <span className="muted">{matches.length} meczów</span>
                </div>

                {/* Filtry meczów */}
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16, padding: '12px', background: '#0f172a', borderRadius: 6 }}>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={matchTypeFilter === 'wszystkie' ? 'primary' : 'secondary'}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setMatchTypeFilter('wszystkie')}
                    >
                      Wszystkie
                    </button>
                    <button
                      type="button"
                      className={matchTypeFilter === 'ligowy' ? 'primary' : 'secondary'}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setMatchTypeFilter('ligowy')}
                    >
                      📋 Ligowe
                    </button>
                    <button
                      type="button"
                      className={matchTypeFilter === 'sparing' ? 'primary' : 'secondary'}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setMatchTypeFilter('sparing')}
                    >
                      ⚔️ Sparingi
                    </button>
                    <button
                      type="button"
                      className={matchTypeFilter === 'turniej' ? 'primary' : 'secondary'}
                      style={{ padding: '6px 12px', fontSize: 12 }}
                      onClick={() => setMatchTypeFilter('turniej')}
                    >
                      🏆 Turnieje
                    </button>
                  </div>

                  {matchTypeFilter === 'turniej' && (
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginLeft: 'auto' }}>
                      <button
                        type="button"
                        className={tournamentTypeFilter === 'wszystkie' ? 'primary' : 'secondary'}
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => setTournamentTypeFilter('wszystkie')}
                      >
                        Wszystkie turnieje
                      </button>
                      <button
                        type="button"
                        className={tournamentTypeFilter === 'trawa' ? 'primary' : 'secondary'}
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => setTournamentTypeFilter('trawa')}
                      >
                        🌱 Trawa
                      </button>
                      <button
                        type="button"
                        className={tournamentTypeFilter === 'hala' ? 'primary' : 'secondary'}
                        style={{ padding: '6px 12px', fontSize: 12 }}
                        onClick={() => setTournamentTypeFilter('hala')}
                      >
                        🏢 Hala
                      </button>
                    </div>
                  )}
                </div>

                {matches.length === 0 ? (
                  <div className="empty-state">Nie dodano jeszcze żadnego meczu.</div>
                ) : (() => {
                  const filteredMatches = matches.filter(m => {
                    if (matchTypeFilter !== 'wszystkie' && m.matchType !== matchTypeFilter) return false
                    if (matchTypeFilter === 'turniej' && tournamentTypeFilter !== 'wszystkie' && m.tournamentType !== tournamentTypeFilter) return false
                    return true
                  })

                  return filteredMatches.length === 0 ? (
                    <div className="empty-state">Brak meczów spełniających filtry.</div>
                  ) : (
                    filteredMatches.map(match => {
                  const { avgEngagement, avgFatigue, responsesCount } = getMatchAverages(match)
                  const playerFeedbacks = match.playerStats.filter(
                    ps =>
                      ps.goals > 0 ||
                      ps.assists > 0 ||
                      ps.cleanSheet ||
                      ps.engagement !== undefined ||
                      ps.gameRating !== undefined ||
                      ps.fatigue !== undefined ||
                      Boolean(ps.playerNote) ||
                      Boolean(ps.coachMatchPlayerNote) ||
                      typeof ps.coachMatchBeyondScaleBonus === 'number'
                  )

                  return (
                    <div className="test-card" key={match.id}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, flexWrap: 'wrap' }}>
                        <div style={{ flex: 1, minWidth: 260 }}>
                          <div className="small-label">{match.date}</div>
                          <h3 style={{ margin: '6px 0 8px' }}>
                            vs {match.opponent} <span style={{ color: '#38bdf8', marginLeft: 8 }}>({match.result})</span>
                          </h3>
                          <div className="muted" style={{ fontSize: 13 }}>
                            Skład: <strong>{match.playerStats.length}</strong> • Wypełnione ankiety zawodników: <strong>{responsesCount}/{match.playerStats.length}</strong>
                          </div>

                          <div style={{ marginTop: 4 }}>
                            {avgEngagement !== null && (
                              <span className="metric-pill-green">
                                🔥 Śr. zaangażowanie: {avgEngagement.toFixed(1)}/10
                              </span>
                            )}
                            {avgFatigue !== null && (
                              <span className="metric-pill-amber">
                                🔋 Śr. zmęczenie: {avgFatigue.toFixed(1)}/10
                              </span>
                            )}
                          </div>

                          {editingMatchNoteId === match.id ? (
                            <div style={{ marginTop: 12 }}>
                              <textarea
                                className="field"
                                rows={3}
                                value={editingMatchNoteText}
                                onChange={e => setEditingMatchNoteText(e.target.value)}
                                placeholder="Wpisz prywatną analizę meczu..."
                              />
                              <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
                                <button className="primary" style={{ padding: '7px 12px', fontSize: 12 }} onClick={() => saveEditedCoachMatchNote(match.id)}>
                                  Zapisz notatkę
                                </button>
                                <button className="secondary" style={{ padding: '7px 12px', fontSize: 12 }} onClick={() => setEditingMatchNoteId(null)}>
                                  Anuluj
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="coach-private-box">
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                                <strong style={{ fontSize: 11, letterSpacing: .5, color: '#a5b4fc' }}>
                                  🔒 PRYWATNA NOTATKA TRENERA DO MECZU (TYLKO TY)
                                </strong>
                                <button
                                  type="button"
                                  style={{ background: 'transparent', border: 0, color: '#a5b4fc', fontSize: 12, textDecoration: 'underline' }}
                                  onClick={() => {
                                    setEditingMatchNoteId(match.id)
                                    setEditingMatchNoteText(match.coachPrivateNote ?? '')
                                  }}
                                >
                                  {match.coachPrivateNote ? 'Edytuj' : '+ Dodaj komentarz'}
                                </button>
                              </div>
                              <div style={{ marginTop: 5 }}>
                                {match.coachPrivateNote || <span style={{ opacity: 0.7 }}>Brak wpisanej prywatnej notatki do tego meczu.</span>}
                              </div>
                            </div>
                          )}

                          {playerFeedbacks.length > 0 && (
                            <div style={{ marginTop: 12, borderTop: '1px solid #1e3048', paddingTop: 10 }}>
                              <div className="small-label" style={{ marginBottom: 6 }}>Oceny, statystyki i komentarze pomeczowe zawodników:</div>
                              {playerFeedbacks.map(ps => {
                                const player = athletes.find(a => a.id === ps.athleteId)
                                if (!player) return null
                                const editKey = `${match.id}-${ps.athleteId}`

                                return (
                                  <div key={ps.athleteId} style={{ fontSize: 12, padding: '8px 0', borderBottom: '1px solid #152336', color: '#e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                                      <div>
                                        <span style={{ fontSize: 14, marginRight: 6 }}>{player.avatar ?? '⚽'}</span><strong>{player.name}:</strong>{' '}
                                        {ps.goals > 0 && <span className="badge" style={{ marginTop: 0 }}>⚽ {ps.goals}</span>}
                                        {ps.assists > 0 && <span className="badge" style={{ marginTop: 0 }}>👟 {ps.assists}</span>}
                                        {ps.cleanSheet && <span className="cs-pill">🧤 Czyste konto</span>}
                                        {ps.coachMatchGameRating !== undefined && (
                                          <span style={{ color: '#7dd3fc', marginRight: 8 }}>
                                            Trener Gra: <strong>{ps.coachMatchGameRating}/10</strong>
                                          </span>
                                        )}
                                        {ps.coachMatchEngagementRating !== undefined && (
                                          <span style={{ color: '#86efac', marginRight: 8 }}>
                                            Trener Zaang.: <strong>{ps.coachMatchEngagementRating}/10</strong>
                                          </span>
                                        )}
                                        {typeof ps.coachMatchBeyondScaleBonus === 'number' && ps.coachMatchBeyondScaleBonus > 0 && (
                                          <span className="beyond-pill" style={{ marginRight: 8 }}>
                                            ✦ +{ps.coachMatchBeyondScaleBonus} ponad skalę
                                          </span>
                                        )}
                                        {ps.gameRating !== undefined && (
                                          <span style={{ color: '#38bdf8', marginRight: 8 }}>
                                            Gracz Gra: <strong>{ps.gameRating}/10</strong>
                                          </span>
                                        )}
                                        {ps.engagement !== undefined && (
                                          <span style={{ color: '#86efac', marginRight: 8 }}>
                                            Gracz Zaang.: <strong>{ps.engagement}/10</strong>
                                          </span>
                                        )}
                                        {ps.fatigue !== undefined && (
                                          <span style={{ color: '#fcd34d', marginRight: 8 }}>
                                            Zmęcz.: <strong>{ps.fatigue}/10</strong>
                                          </span>
                                        )}
                                      </div>

                                      <button
                                        type="button"
                                        style={{ background: 'transparent', border: 0, color: '#7dd3fc', fontSize: 11, textDecoration: 'underline' }}
                                        onClick={() => {
                                          setEditingPlayerMatchNoteKey(editKey)
                                          setEditingPlayerMatchNoteText(ps.coachMatchPlayerNote ?? '')
                                        }}
                                      >
                                        {ps.coachMatchPlayerNote ? 'Edytuj komentarz do meczu' : '+ Komentarz do meczu'}
                                      </button>
                                    </div>

                                    {editingPlayerMatchNoteKey === editKey ? (
                                      <div style={{ marginTop: 6, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                                        <input
                                          className="field"
                                          style={{ marginTop: 0, flex: 1, minWidth: 200, padding: '7px 10px', fontSize: 12 }}
                                          value={editingPlayerMatchNoteText}
                                          onChange={e => setEditingPlayerMatchNoteText(e.target.value)}
                                          placeholder={`Komentarz po meczu dla ${player.name}...`}
                                        />
                                        <button
                                          type="button"
                                          className="primary"
                                          style={{ padding: '7px 11px', fontSize: 11, width: 'auto' }}
                                          onClick={() => saveEditedPlayerMatchNote(match.id, ps.athleteId)}
                                        >
                                          Zapisz
                                        </button>
                                        <button
                                          type="button"
                                          className="secondary"
                                          style={{ padding: '7px 10px', fontSize: 11 }}
                                          onClick={() => setEditingPlayerMatchNoteKey(null)}
                                        >
                                          Anuluj
                                        </button>
                                      </div>
                                    ) : (
                                      ps.coachMatchPlayerNote && (
                                        <div style={{ color: '#7dd3fc', marginTop: 4 }}>
                                          💬 Komentarz trenera do meczu: „{ps.coachMatchPlayerNote}”
                                        </div>
                                      )
                                    )}

                                    {ps.playerNote && (
                                      <div className="muted" style={{ fontStyle: 'italic', marginTop: 3 }}>
                                        Notatka gracza: „{ps.playerNote}”
                                      </div>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          )}

                          {match.tournamentType === 'hala' && match.hallLineup && (() => {
                            const { slots, startersBySlot, bench } = getMatchLineup(match)
                            const startingPlayers = slots
                              .map(slot => startersBySlot[slot.id])
                              .filter((entry): entry is MatchScoreboardEntry => Boolean(entry))
                            
                            const renderScoreboardRows = (players: MatchScoreboardEntry[]) => (
                              <div style={{ overflowX: 'auto', marginBottom: 16 }}>
                                <div style={{ minWidth: 750 }}>
                                  <div
                                    style={{
                                      display: 'grid',
                                      gridTemplateColumns: 'minmax(180px, 1.8fr) 55px 50px 50px 55px 70px 60px',
                                      gap: 8,
                                      padding: '8px 10px',
                                      color: '#a1a1aa',
                                      fontSize: 10,
                                      fontWeight: 800,
                                      letterSpacing: 0.4,
                                      background: '#0f172a',
                                      borderRadius: '4px 4px 0 0'
                                    }}
                                  >
                                    <span>ZAWODNIK</span>
                                    <span>MIN</span>
                                    <span>⚽</span>
                                    <span>👟</span>
                                    <span>🧤</span>
                                    <span>OCENA</span>
                                    <span>MVP</span>
                                  </div>
                                  {players.length === 0 ? (
                                    <div className="muted" style={{ padding: 10, fontSize: 12 }}>Brak zawodników w tej części składu.</div>
                                  ) : players.map(({ athlete, stat }) => {
                                    const rating = getMatchPerformanceRating(stat, athlete)
                                    const ratingColor = rating >= 8
                                      ? { color: '#86efac', background: '#13362b', border: '#21634b' }
                                      : rating >= 6
                                        ? { color: '#fcd34d', background: '#3d2e14', border: '#75561e' }
                                        : { color: '#fca5a5', background: '#3f1717', border: '#7f1d1d' }
                                    const mvpScore = calculateMVPScore(stat)
                                    const shirtNumber = getAthleteShirtNumber(athlete)
                                    
                                    return (
                                      <button
                                        type="button"
                                        key={athlete.id}
                                        onClick={() => {
                                          if (active === 'Mecze') {
                                            setHallScorebordModalOpen({ matchId: match.id, athleteId: athlete.id })
                                            setHallScoreboardDraft({
                                              goalsLeft: stat.goalsLeftFoot?.toString() || '',
                                              goalsRight: stat.goalsRightFoot?.toString() || '',
                                              goalsHead: stat.goalsHead?.toString() || '',
                                              assists: stat.assists?.toString() || '',
                                              minutes: stat.minutesPlayed?.toString() || '',
                                              cleanSheet: stat.cleanSheet || false,
                                              coachMVP: stat.mvpCoachVotes?.toString() || '',
                                              coachNote: stat.coachMatchPlayerNote || ''
                                            })
                                          } else {
                                            setHallScorebordModalOpen({ matchId: match.id, athleteId: athlete.id })
                                            setHallScoreboardDraft({
                                              goalsLeft: '',
                                              goalsRight: '',
                                              goalsHead: '',
                                              assists: '',
                                              minutes: '',
                                              cleanSheet: false,
                                              coachMVP: stat.mvpPlayerVotes?.toString() || '',
                                              coachNote: ''
                                            })
                                          }
                                        }}
                                        aria-label={`Otwórz szczegóły: ${athlete.name}`}
                                        style={{
                                          display: 'grid',
                                          gridTemplateColumns: 'minmax(180px, 1.8fr) 55px 50px 50px 55px 70px 60px',
                                          alignItems: 'center',
                                          gap: 8,
                                          width: '100%',
                                          padding: '9px 10px',
                                          border: 0,
                                          borderTop: '1px solid #27272a',
                                          background: 'transparent',
                                          color: '#f4f4f5',
                                          cursor: 'pointer',
                                          transition: 'background 0.2s',
                                          fontSize: 12
                                        }}
                                        onMouseEnter={(e) => (e.currentTarget.style.background = '#1e293b')}
                                        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                                      >
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                                          <div style={{ fontSize: 10, color: '#a5b4fc' }}>{athlete.position}</div>
                                          <div style={{ fontWeight: 'bold' }}>{athlete.name} #{shirtNumber}</div>
                                        </div>
                                        <div style={{ textAlign: 'center', color: '#7dd3fc' }}>{stat.minutesPlayed ?? '—'}</div>
                                        <div style={{ textAlign: 'center' }}>{stat.goals ?? 0}</div>
                                        <div style={{ textAlign: 'center' }}>{stat.assists ?? 0}</div>
                                        <div style={{ textAlign: 'center' }}>
                                          {stat.cleanSheet ? '✓' : '—'}
                                        </div>
                                        <div
                                          style={{
                                            textAlign: 'center',
                                            color: ratingColor.color,
                                            background: ratingColor.background,
                                            border: `1px solid ${ratingColor.border}`,
                                            borderRadius: 3,
                                            padding: '2px 4px',
                                            fontSize: 11,
                                            fontWeight: 'bold'
                                          }}
                                        >
                                          {rating}
                                        </div>
                                        <div style={{ textAlign: 'center', fontWeight: 'bold', color: '#fbbf24' }}>
                                          {mvpScore}
                                        </div>
                                      </button>
                                    )
                                  })}
                                </div>
                              </div>
                            )
                            
                            return (
                              <div style={{ marginTop: 20, padding: 16, background: '#1e293b', borderRadius: 8, border: '2px solid #38bdf8' }}>
                                <strong style={{ display: 'block', marginBottom: 12, color: '#38bdf8', fontSize: 14 }}>
                                  🏆 SofaScore - Hala ({match.hallLineup.formation})
                                </strong>
                                
                                <details style={{ marginBottom: 12, color: '#e2e8f0' }} open>
                                  <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#06d6a0', marginBottom: 8 }}>
                                    ✓ WYJŚCIOWY SKŁAD ({startingPlayers.length})
                                  </summary>
                                  {renderScoreboardRows(startingPlayers)}
                                </details>
                                
                                {bench.length > 0 && (
                                  <details style={{ color: '#e2e8f0' }}>
                                    <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#fcd34d', marginBottom: 8 }}>
                                      🔄 ŁAWKA REZERWOWYCH ({bench.length})
                                    </summary>
                                    {renderScoreboardRows(bench)}
                                  </details>
                                )}
                              </div>
                            )
                          })()}

                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          <button
                            className="primary"
                            style={{ padding: '9px 13px', fontSize: 12 }}
                            onClick={() => openPlayerPortal('match', match.id)}
                          >
                            📱 Otwórz ankietę graczy
                          </button>
                          <button
                            className="secondary"
                            style={{ padding: '8px 13px', fontSize: 12 }}
                            onClick={() => copySurveyLink(match.id)}
                          >
                            🔗 Kopiuj link ankiety
                          </button>
                          <button
                            className="danger"
                            style={{ padding: '8px 13px', fontSize: 12 }}
                            onClick={() => deleteMatch(match.id)}
                          >
                            Usuń mecz
                          </button>
                        </div>
                      </div>
                    </div>
                  )
                })
              )
            })()}
              </section>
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
                  <label>
                    <span className="muted">Awatar zawodnika</span>
                    <select className="field" value={avatar} onChange={e => setAvatar(e.target.value)}>
                      {avatars.map(a => <option key={a} value={a}>{a} {a === '⚽' ? '(domyślny)' : ''}</option>)}
                    </select>
                  </label>
                  <label>
                    <span className="muted">Indywidualny PIN zawodnika (4 cyfry)</span>
                    <input
                      className="field"
                      maxLength={8}
                      value={athletePinInput}
                      onChange={e => setAthletePinInput(e.target.value)}
                      placeholder="Zostaw puste – wygeneruje się automatycznie"
                    />
                  </label>
                </div>
                <div className="help-text">
                  Zawodnik używa tego PIN-u na starcie w Widoku Zawodnika, aby odblokować swoje kafelki (ankiety, testy, wyzwania, rating i statystyki).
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
                      setAthletePinInput('')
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div style={{ fontSize: 32, lineHeight: 1 }}>{athlete.avatar ?? '⚽'}</div>
                      <div>
                        <div style={{ fontWeight: 700 }}>{athlete.name}</div>
                        <div className="muted" style={{ fontSize: 13, marginTop: 5 }}>
                          {athlete.position} • <span style={{ color: '#7dd3fc' }}>PIN gracza: <strong>{athlete.pin}</strong></span>
                        </div>
                      </div>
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
                <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
                  {/* Interaktywna sylwetka zawodnika */}
                  <PlayerSilhouetteCard
                    athleteId={selectedAthlete.id}
                    athleteName={selectedAthlete.name}
                    athleteJerseyNumber={editingAthleteProfile ? editingAthletePin || '?' : (selectedAthlete.jerseyNumber || '?')}
                    goalsHead={getPlayerGoalsByBody(selectedAthlete.id).head}
                    goalsLeftFoot={getPlayerGoalsByBody(selectedAthlete.id).leftFoot}
                    goalsRightFoot={getPlayerGoalsByBody(selectedAthlete.id).rightFoot}
                    isEditable={false}
                  />

                  {/* Informacje zawodnika */}
                  <div style={{ flex: 1, minWidth: 250 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                      <h2 style={{ margin: 0 }}>{selectedAthlete.name}</h2>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAthleteProfile(true)
                          setEditingAthleteName(selectedAthlete.name)
                          setEditingAthletePin(selectedAthlete.pin || '')
                        }}
                        style={{
                          padding: '4px 12px',
                          fontSize: 12,
                          background: '#0ea5e9',
                          color: '#0b1727',
                          border: 'none',
                          borderRadius: 4,
                          cursor: 'pointer',
                          fontWeight: 'bold'
                        }}
                      >
                        ✎ Edytuj
                      </button>
                    </div>

                    {editingAthleteProfile ? (
                      <div style={{
                        background: '#1a2f3f',
                        border: '1px solid #0ea5e9',
                        borderRadius: 8,
                        padding: 12,
                        marginBottom: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 8
                      }}>
                        <div>
                          <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Pseudonim:</label>
                          <input
                            type="text"
                            value={editingAthleteName}
                            onChange={e => setEditingAthleteName(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              background: '#0b1727',
                              border: '1px solid #0ea5e9',
                              borderRadius: 4,
                              color: '#e2e8f0',
                              fontSize: 13,
                              boxSizing: 'border-box'
                            }}
                            maxLength={30}
                          />
                        </div>

                        <div>
                          <label style={{ display: 'block', fontSize: 12, color: '#94a3b8', marginBottom: 4 }}>Numer na koszulce (0-99):</label>
                          <input
                            type="number"
                            min="0"
                            max="99"
                            value={editingAthletePin}
                            onChange={e => setEditingAthletePin(e.target.value)}
                            style={{
                              width: '100%',
                              padding: '6px 8px',
                              background: '#0b1727',
                              border: '1px solid #0ea5e9',
                              borderRadius: 4,
                              color: '#e2e8f0',
                              fontSize: 13,
                              boxSizing: 'border-box'
                            }}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            onClick={saveAthleteProfile}
                            style={{
                              flex: 1,
                              padding: '6px 12px',
                              fontSize: 12,
                              background: '#0ea5e9',
                              color: '#0b1727',
                              border: 'none',
                              borderRadius: 4,
                              cursor: 'pointer',
                              fontWeight: 'bold'
                            }}
                          >
                            Zapisz
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingAthleteProfile(false)
                              setEditingAthleteName('')
                              setEditingAthletePin('')
                            }}
                            style={{
                              flex: 1,
                              padding: '6px 12px',
                              fontSize: 12,
                              background: '#243952',
                              color: '#94a3b8',
                              border: 'none',
                              borderRadius: 4,
                              cursor: 'pointer'
                            }}
                          >
                            Anuluj
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="muted" style={{ fontSize: 13, marginBottom: 16 }}>
                        {selectedAthlete.position} • <span style={{ color: '#7dd3fc' }}>PIN gracza: <strong>{selectedAthlete.pin}</strong></span>
                      </div>
                    )}

                    {(() => {
                      const playerMatches = matches.filter(m =>
                        m.playerStats.some(ps => ps.athleteId === selectedAthlete.id)
                      )
                      const goals = playerMatches.reduce((sum, m) => {
                        const stat = m.playerStats.find(ps => ps.athleteId === selectedAthlete.id)
                        return sum + (stat?.goals ?? 0)
                      }, 0)
                      const assists = playerMatches.reduce((sum, m) => {
                        const stat = m.playerStats.find(ps => ps.athleteId === selectedAthlete.id)
                        return sum + (stat?.assists ?? 0)
                      }, 0)
                      const cleanSheets = playerMatches.reduce((sum, m) => {
                        const stat = m.playerStats.find(ps => ps.athleteId === selectedAthlete.id)
                        return sum + (stat?.cleanSheet ? 1 : 0)
                      }, 0)

                      const playerWeeklyRatings = weeklyRatings
                        .map(w => {
                          const en = w.entries.find(e => e.athleteId === selectedAthlete.id)
                          if (!en) return null
                          return en.displayRating ?? en.finalRating
                        })
                        .filter((v): v is number => typeof v === 'number')

                      const avgSeasonRating =
                        playerWeeklyRatings.length > 0
                          ? playerWeeklyRatings.reduce((a, b) => a + b, 0) / playerWeeklyRatings.length
                          : null

                      const lastWeekVal = playerWeeklyRatings[0] ?? null

                      return (
                        <>
                          <div className="test-grid" style={{ marginTop: 0 }}>
                            <div className="result-box" style={{ marginTop: 0 }}>
                              <div className="small-label">Rating Ogólny</div>
                              <div className="result-value" style={{ color: '#86efac' }}>
                                {avgSeasonRating !== null ? avgSeasonRating.toFixed(1) : '—'}
                              </div>
                            </div>
                            <div className="result-box" style={{ marginTop: 0 }}>
                              <div className="small-label">Rating (ubiegły tydzień)</div>
                              <div className="result-value" style={{ color: '#fcd34d' }}>
                                {lastWeekVal !== null ? lastWeekVal.toFixed(1) : '—'}
                              </div>
                            </div>
                            <div className="result-box" style={{ marginTop: 0 }}>
                              <div className="small-label">Bramki / Asysty / Cz. konta</div>
                              <div className="result-value">{goals} / {assists} / {cleanSheets}</div>
                            </div>
                            <div className="result-box" style={{ marginTop: 0 }}>
                              <div className="small-label">Rozegrane mecze</div>
                              <div className="result-value">{playerMatches.length}</div>
                            </div>
                          </div>
                        </>
                      )
                    })()}
                  </div>
                </div>

                <button className="secondary" onClick={() => editAthlete(selectedAthlete)}>Edytuj profil</button>
                <button className="secondary" style={{ marginLeft: 10 }} onClick={() => setSelectedAthlete(null)}>Wróć do listy</button>
              </section>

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
                          {tests.map(test => (
                            <option key={test.id} value={test.id}>
                              {(test.category ?? 'physical') === 'physical' ? 'Fizyczny' : 'Techniczny'} — {test.name}
                            </option>
                          ))}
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
                            <input className="field" value={attemptsInput} onChange={e => setAttemptsInput(e.target.value)} placeholder="Wpisz próby oddzielone przecinkami" />
                          </label>
                        </div>
                      ) : (
                        <div className="test-grid" style={{ marginTop: 17 }}>
                          <label>
                            <span className="muted">Próby lewej strony ({selectedTest.unit})</span>
                            <input className="field" value={leftAttemptsInput} onChange={e => setLeftAttemptsInput(e.target.value)} placeholder="Wpisz próby lewej strony" />
                          </label>
                          <label>
                            <span className="muted">Próby prawej strony ({selectedTest.unit})</span>
                            <input className="field" value={rightAttemptsInput} onChange={e => setRightAttemptsInput(e.target.value)} placeholder="Wpisz próby prawej strony" />
                          </label>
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
                {tests.length === 0 ? (
                  <div className="empty-state">Nie ma jeszcze utworzonych testów.</div>
                ) : tests.map(test => {
                  const key = `${selectedAthlete.id}-${test.id}`
                  const individual = individualNorms[key]

                  return (
                    <div className="test-card" key={test.id}>
                      <h3 style={{ marginTop: 0 }}>{test.name}</h3>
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
                    </div>
                  )
                })}
              </section>

              <section className="panel">
                <h2>Historia testów i progres</h2>
                {measurements.filter(m => m.athleteId === selectedAthlete.id).length === 0 ? (
                  <div className="empty-state">Nie zapisano jeszcze wyników.</div>
                ) : tests.map(test => {
                  const history = measurements
                    .filter(m => m.athleteId === selectedAthlete.id && m.testId === test.id)
                    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id)

                  if (!history.length) return null

                  const current = history[0]
                  const currentAnalysis = getMeasurementAnalysis(current, test)
                  const normKey = `${selectedAthlete.id}-${test.id}`
                  const norm = individualNorms[normKey] ?? test.teamNorm

                  return (
                    <div className="test-card" key={test.id}>
                      <h3 style={{ marginTop: 0 }}>{test.name}</h3>
                      {test.type === 'single' ? (
                        <>
                          <div className="result-box">
                            <div className="small-label">Najlepsza próba ({current.date})</div>
                            <div className="result-value">{currentAnalysis.best} {test.unit}</div>
                          </div>
                          {norm !== undefined && currentAnalysis.best !== null && renderNormStatus(currentAnalysis.best, norm, test)}
                        </>
                      ) : (
                        <div className="result-box">
                          <div className="small-label">Lewa / Prawa ({current.date})</div>
                          <div className="result-value">
                            {currentAnalysis.left} / {currentAnalysis.right} {test.unit}
                          </div>
                          <div style={{ marginTop: 8, color: getAsymmetryColor(currentAnalysis.asymmetry ?? 0), fontWeight: 700 }}>
                            Asymetria: {formatNumber(currentAnalysis.asymmetry ?? 0)}% ({getAsymmetryLabel(currentAnalysis.asymmetry ?? 0)})
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </section>
            </>
          )}

          {active === 'Testy sportowe' && testCategoryView === null && (
            <section className="panel">
              <h2>Testy sportowe</h2>
              <div className="test-grid">
                <button className="category-card" onClick={() => openTestCategory('physical')}>
                  <div>
                    <div className="category-icon">🏃</div>
                    <div className="category-title">Testy fizyczne</div>
                    <div className="category-description">Testy sprawnościowe i motoryczne.</div>
                  </div>
                  <div className="category-count">{physicalTests.length} testów</div>
                </button>
                <button className="category-card" onClick={() => openTestCategory('technical')}>
                  <div>
                    <div className="category-icon">⚽</div>
                    <div className="category-title">Testy techniczne</div>
                    <div className="category-description">Testy umiejętności technicznych.</div>
                  </div>
                  <div className="category-count">{technicalTests.length} testów</div>
                </button>
              </div>
            </section>
          )}

          {active === 'Testy sportowe' && testCategoryView !== null && (
            <>
              <div style={{ marginBottom: 18 }}>
                <button className="secondary" onClick={() => {
                  setTestCategoryView(null)
                  resetTestForm()
                }}>
                  ← Wróć do kategorii
                </button>
              </div>

              <section className="panel">
                <h2>{editingTestId !== null ? 'Edytuj test' : testCategoryView === 'physical' ? 'Utwórz test fizyczny' : 'Utwórz test techniczny'}</h2>
                <div className="test-grid">
                  <label>
                    <span className="muted">Nazwa testu</span>
                    <input className="field" value={testName} onChange={e => setTestName(e.target.value)} placeholder="Wpisz własną nazwę testu" />
                  </label>
                  <label>
                    <span className="muted">Jednostka pomiaru</span>
                    <input className="field" value={testUnit} onChange={e => setTestUnit(e.target.value)} placeholder="Np. sekundy, kg, cm, liczba" />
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
                    <span className="muted">Norma drużynowa – opcjonalnie</span>
                    <input className="field" type="number" min="0" step="any" value={testTeamNorm} onChange={e => setTestTeamNorm(e.target.value)} />
                  </label>
                </div>
                <div style={{ marginTop: 20 }}>
                  <button className="primary" onClick={saveTest}>
                    {editingTestId !== null ? 'Zapisz zmiany' : '+ Utwórz test'}
                  </button>
                </div>
              </section>

              <section className="panel">
                <h2>{testCategoryView === 'physical' ? 'Twoje testy fizyczne' : 'Twoje testy techniczne'}</h2>
                {visibleTests.map(test => (
                  <div className="test-card" key={test.id}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                      <div>
                        <h3 style={{ margin: '0 0 8px' }}>{test.name}</h3>
                        <div className="muted" style={{ fontSize: 13 }}>
                          Jednostka: {test.unit} • {test.direction === 'higher' ? 'Wyższy = lepiej' : 'Niższy = lepiej'}
                        </div>
                      </div>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="secondary" onClick={() => editTest(test)}>Edytuj</button>
                        <button className="danger" onClick={() => deleteTest(test.id)}>Usuń</button>
                      </div>
                    </div>
                  </div>
                ))}
              </section>
            </>
          )}

          {active === 'Ustawienia' && (
            <>
              <section className="panel">
                <h2>☁️ Synchronizacja z chmurą i kopia zapasowa</h2>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
                  <button type="button" className="secondary" onClick={() => pullFromCloud()}>
                    🔄 Odśwież dane z chmury teraz
                  </button>
                  <button type="button" className="primary" onClick={exportBackupFile}>
                    ⬇️ Pobierz kopię zapasową (.json)
                  </button>
                  <label className="secondary" style={{ cursor: 'pointer', display: 'inline-flex', alignItems: 'center' }}>
                    ⬆️ Wczytaj kopię z pliku (.json)
                    <input type="file" accept=".json,application/json" onChange={importBackupFile} style={{ display: 'none' }} />
                  </label>
                </div>
              </section>

              <section className="panel">
                <h2>🔒 Zabezpieczenie Panelu Trenera (Kod PIN)</h2>
                <div style={{ maxWidth: 320 }}>
                  <label>
                    <span className="muted">Twój PIN Trenera</span>
                    <input
                      className="field"
                      type="text"
                      maxLength={12}
                      value={coachPin}
                      onChange={e => {
                        if (e.target.value.trim() !== '') setCoachPin(e.target.value.trim())
                      }}
                    />
                  </label>
                </div>
              </section>

              <section className="panel">
                <h2>Normy asymetrii</h2>
                <div className="test-grid">
                  <label>
                    <span className="muted">Zielony – maksymalna asymetria (%)</span>
                    <input
                      className="field"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={asymmetrySettings.greenMax}
                      onChange={e => {
                        const value = Number(e.target.value)
                        if (e.target.value !== '' && Number.isFinite(value) && value >= 0 && value < asymmetrySettings.yellowMax) {
                          setAsymmetrySettings(current => ({ ...current, greenMax: value }))
                        }
                      }}
                    />
                  </label>
                  <label>
                    <span className="muted">Żółty – maksymalna asymetria (%)</span>
                    <input
                      className="field"
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={asymmetrySettings.yellowMax}
                      onChange={e => {
                        const value = Number(e.target.value)
                        if (e.target.value !== '' && Number.isFinite(value) && value > asymmetrySettings.greenMax && value <= 100) {
                          setAsymmetrySettings(current => ({ ...current, yellowMax: value }))
                        }
                      }}
                    />
                  </label>
                </div>
              </section>
            </>
          )}

          {active === 'Analityka' && analyticsSection === null && (
            <section className="panel">
              <h2>Analityka drużyny i trenera</h2>
              <div className="test-grid">
                <button className="category-card" onClick={() => setAnalyticsSection('matches')}>
                  <div>
                    <div className="category-icon">🏆</div>
                    <div className="category-title">Mecze</div>
                    <div className="category-description">Klasyfikacja kanadyjska, czyste konta i statystyki pomeczowe.</div>
                  </div>
                  <div className="category-count">{matches.length} meczów</div>
                </button>
                <button className="category-card" onClick={() => setAnalyticsSection('physical')}>
                  <div>
                    <div className="category-icon">🏃</div>
                    <div className="category-title">Trening i testy fizyczne</div>
                    <div className="category-description">Rankingi motoryczne i asymetria.</div>
                  </div>
                  <div className="category-count">{physicalTests.length} testów</div>
                </button>
                <button className="category-card" onClick={() => setAnalyticsSection('technical')}>
                  <div>
                    <div className="category-icon">⚽</div>
                    <div className="category-title">Testy techniczne</div>
                    <div className="category-description">Rankingi umiejętności technicznych.</div>
                  </div>
                  <div className="category-count">{technicalTests.length} testów</div>
                </button>
                <button className="category-card" onClick={() => setAnalyticsSection('gym')}>
                  <div>
                    <div className="category-icon">🏋️</div>
                    <div className="category-title">Trening siłowy (Twój)</div>
                    <div className="category-description">Rekordy życiowe i % masy ciała.</div>
                  </div>
                  <div className="category-count">{gymRecords.length} ćwiczeń</div>
                </button>
              </div>
            </section>
          )}

          {active === 'Analityka' && analyticsSection !== null && (
            <>
              <div style={{ marginBottom: 18 }}>
                <button className="secondary" onClick={() => setAnalyticsSection(null)}>
                  ← Wróć do kategorii analityki
                </button>
              </div>

              {analyticsSection === 'matches' && (
                <section className="panel">
                  <h2>🏆 Klasyfikacja kanadyjska i czyste konta</h2>
                  {renderCanadianRankingTable()}
                </section>
              )}

              {(analyticsSection === 'physical' || analyticsSection === 'technical') && (
                <section className="panel">
                  <h2>{analyticsSection === 'physical' ? '🏃 Testy fizyczne' : '⚽ Testy techniczne'}</h2>
                  {(analyticsSection === 'physical' ? physicalTests : technicalTests).map(test => (
                    <div key={test.id} style={{ marginTop: 20 }}>
                      <h3>{test.name}</h3>
                      {test.type === 'single'
                        ? renderRankingTable('Ranking', getRankingRows(test, 'single'), test.unit)
                        : (
                          <>
                            {renderRankingTable('Lewa strona', getRankingRows(test, 'left'), test.unit)}
                            {renderRankingTable('Prawa strona', getRankingRows(test, 'right'), test.unit)}
                            {renderRankingTable('Najmniejsza asymetria', getRankingRows(test, 'asymmetry'), '%')}
                          </>
                        )}
                    </div>
                  ))}
                </section>
              )}

              {analyticsSection === 'gym' && (
                <section className="panel">
                  <h2>🏋️ Rekordy życiowe (PR)</h2>
                  {gymRecords.length === 0 ? (
                    <div className="empty-state">Brak treningów siłowych.</div>
                  ) : gymRecords.map(rec => (
                    <div className="athlete-row" key={rec.displayName}>
                      <strong>{rec.displayName}</strong>
                      <span className="ranking-value">{rec.bestWeight} kg ({formatNumber(getBodyweightPercent(rec.bestWeight))}% MC)</span>
                    </div>
                  ))}
                </section>
              )}
            </>
          )}
        </main>

        {/* Modał dla SofaScore Hala - Trener */}
        {hallScorebordModalOpen && active === 'Mecze' && (() => {
          const stat = matches.find(m => m.id === hallScorebordModalOpen.matchId)?.playerStats.find(ps => ps.athleteId === hallScorebordModalOpen.athleteId)
          const athlete = athletes.find(a => a.id === hallScorebordModalOpen.athleteId)
          if (!stat || !athlete) return null
          
          const totalGoals = (parseInt(hallScoreboardDraft.goalsLeft) || 0) + 
                              (parseInt(hallScoreboardDraft.goalsRight) || 0) + 
                              (parseInt(hallScoreboardDraft.goalsHead) || 0)
          
          return (
            <div style={{
              position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
              background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 10000
            }}>
              <div style={{
                background: '#0f172a', borderRadius: 8, padding: 24, border: '2px solid #38bdf8',
                maxWidth: 500, width: '90%', maxHeight: '90vh', overflowY: 'auto'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                  <h3 style={{ color: '#38bdf8', margin: 0 }}>
                    {athlete.avatar ?? '⚽'} {athlete.name} - Statystyki
                  </h3>
                  <button
                    type="button"
                    onClick={() => setHallScorebordModalOpen(null)}
                    style={{ background: 'transparent', border: 0, color: '#7dd3fc', fontSize: 20, cursor: 'pointer' }}
                  >
                    ✕
                  </button>
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12, marginBottom: 16 }}>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Gole - Lewa noga</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      value={hallScoreboardDraft.goalsLeft}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, goalsLeft: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Gole - Prawa noga</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      value={hallScoreboardDraft.goalsRight}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, goalsRight: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Gole - Głowa</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      value={hallScoreboardDraft.goalsHead}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, goalsHead: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Asysty</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      value={hallScoreboardDraft.assists}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, assists: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Minuty</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      max="90"
                      value={hallScoreboardDraft.minutes}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, minutes: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                  <label style={{ display: 'block' }}>
                    <span className="muted" style={{ fontSize: 11 }}>Głosy MVP (trener)</span>
                    <input
                      type="number"
                      className="field"
                      min="0"
                      value={hallScoreboardDraft.coachMVP}
                      onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, coachMVP: e.target.value })}
                      style={{ fontSize: 12 }}
                    />
                  </label>
                </div>
                
                <label style={{ display: 'block', marginBottom: 16 }}>
                  <input
                    type="checkbox"
                    checked={hallScoreboardDraft.cleanSheet}
                    onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, cleanSheet: e.target.checked })}
                    style={{ marginRight: 8 }}
                  />
                  <span className="muted">🧤 Czyste konto</span>
                </label>
                
                <label style={{ display: 'block', marginBottom: 16 }}>
                  <span className="muted" style={{ fontSize: 11 }}>Komentarz trenera do gry zawodnika</span>
                  <textarea
                    className="field"
                    rows={3}
                    value={hallScoreboardDraft.coachNote}
                    onChange={e => setHallScoreboardDraft({ ...hallScoreboardDraft, coachNote: e.target.value })}
                    placeholder="Notatka trenera..."
                    style={{ fontSize: 12, marginTop: 4 }}
                  />
                </label>
                
                <div style={{ padding: 12, background: '#1e293b', borderRadius: 6, border: '1px solid #38bdf8', marginBottom: 16 }}>
                  <strong style={{ color: '#86efac' }}>⚽ Razem bramki (sprawdzenie):</strong> {totalGoals}
                </div>
                
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    type="button"
                    className="primary"
                    style={{ flex: 1, padding: '10px 16px', fontSize: 12 }}
                    onClick={() => {
                      const match = matches.find(m => m.id === hallScorebordModalOpen.matchId)
                      if (match) {
                        const ps = match.playerStats.find(p => p.athleteId === hallScorebordModalOpen.athleteId)
                        if (ps) {
                          ps.goalsLeftFoot = parseInt(hallScoreboardDraft.goalsLeft) || 0
                          ps.goalsRightFoot = parseInt(hallScoreboardDraft.goalsRight) || 0
                          ps.goalsHead = parseInt(hallScoreboardDraft.goalsHead) || 0
                          ps.goals = totalGoals
                          ps.assists = parseInt(hallScoreboardDraft.assists) || 0
                          ps.minutesPlayed = parseInt(hallScoreboardDraft.minutes) || 0
                          ps.cleanSheet = hallScoreboardDraft.cleanSheet
                          ps.mvpCoachVotes = parseInt(hallScoreboardDraft.coachMVP) || 0
                          ps.coachMatchPlayerNote = hallScoreboardDraft.coachNote
                          saveMatch()
                        }
                      }
                      setHallScorebordModalOpen(null)
                    }}
                  >
                    Zapisz statystyki
                  </button>
                  <button
                    type="button"
                    className="secondary"
                    style={{ flex: 1, padding: '10px 16px', fontSize: 12 }}
                    onClick={() => setHallScorebordModalOpen(null)}
                  >
                    Zamknij
                  </button>
                </div>
              </div>
            </div>
          )
        })()}
      </div>
    </div>
  )
}

// ============================================================================
// KOMPONENT: PlayerSilhouetteCard
// Wyświetla sylwetkę zawodnika z numerem koszulki i interaktywnymi strefami
// bramek (głowa, lewa noga, prawa noga). Obsługuje zarówno odczyt jak i edycję.
// Wygląd wzorowany na Rudzik Football - kompaktowe znaczniki poza sylwetą.
// ============================================================================

type BodyPart = 'head' | 'leftFoot' | 'rightFoot'

interface PlayerSilhouetteCardProps {
  athleteId: number
  athleteName: string
  athleteJerseyNumber: number | string
  goalsHead: number
  goalsLeftFoot: number
  goalsRightFoot: number
  isEditable: boolean
  onGoalsChange?: (part: BodyPart, value: number) => void
  onBodyPartClick?: (part: BodyPart) => void
}

function PlayerSilhouetteCard({
  athleteName,
  athleteJerseyNumber,
  goalsHead,
  goalsLeftFoot,
  goalsRightFoot,
  isEditable,
  onGoalsChange,
  onBodyPartClick
}: PlayerSilhouetteCardProps) {
  const [editingPart, setEditingPart] = useState<BodyPart | null>(null)
  const [editValue, setEditValue] = useState('')

  const silhouetteImagePath = 'silhouette-player.jpeg'

  const handlePartClick = (part: BodyPart) => {
    if (onBodyPartClick) {
      onBodyPartClick(part)
    }
    if (isEditable) {
      setEditingPart(part)
      const currentValue = part === 'head' ? goalsHead : part === 'leftFoot' ? goalsLeftFoot : goalsRightFoot
      setEditValue(String(currentValue || 0))
    }
  }

  const handleSave = (part: BodyPart) => {
    const val = Math.max(0, Math.floor(Number(editValue) || 0))
    if (onGoalsChange) {
      onGoalsChange(part, val)
    }
    setEditingPart(null)
    setEditValue('')
  }

  const handleCancel = () => {
    setEditingPart(null)
    setEditValue('')
  }

  return (
    <div style={{
      flex: '0 0 auto',
      minWidth: 280,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: 8
    }}>
      {/* ZNACZNIK GŁOWY - nad sylwetką */}
      <div
        onClick={() => handlePartClick('head')}
        style={{
          cursor: isEditable ? 'pointer' : 'default',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: 140,
          padding: '3px 10px',
          borderRadius: 999,
          background: '#1a2f3f',
          border: '1px solid #243952',
          fontSize: 11,
          fontWeight: 700,
          opacity: isEditable ? 1 : 0.8
        }}
      >
        {editingPart === 'head' ? (
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', width: '100%' }}>
            <input
              type="number"
              min="0"
              value={editValue}
              onChange={e => setEditValue(e.target.value)}
              style={{
                width: '50px',
                padding: '2px 4px',
                background: '#0b1727',
                border: '1px solid #0ea5e9',
                borderRadius: 4,
                color: '#0ea5e9',
                textAlign: 'center',
                fontSize: 11,
                fontWeight: 'bold'
              }}
              autoFocus
            />
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                handleSave('head')
              }}
              style={{
                padding: '2px 6px',
                fontSize: 10,
                background: '#0ea5e9',
                color: '#0b1727',
                border: 'none',
                borderRadius: 3,
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              OK
            </button>
            <button
              type="button"
              onClick={e => {
                e.stopPropagation()
                handleCancel()
              }}
              style={{
                padding: '2px 6px',
                fontSize: 10,
                background: '#243952',
                color: '#94a3b8',
                border: 'none',
                borderRadius: 3,
                cursor: 'pointer'
              }}
            >
              ✕
            </button>
          </div>
        ) : (
          <>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#cbd5e1' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#0ea5e9' }} />
              Głowa
            </span>
            <span style={{ color: '#0ea5e9', fontWeight: 800 }}>{goalsHead}</span>
          </>
        )}
      </div>

      {/* SYLWETKA - środek */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          maxWidth: 220,
          aspectRatio: '1 / 1',
          borderRadius: 12,
          overflow: 'hidden',
          background: '#0b1727',
          border: '1px solid #243952'
        }}
      >
        <img
          src={silhouetteImagePath}
          alt={`${athleteName} - sylwetka`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            display: 'block',
            userSelect: 'none'
          }}
        />

        {/* Numer zawodnika na piersi */}
        {athleteJerseyNumber && (
          <span
            style={{
              position: 'absolute',
              top: '33.5%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 2,
              color: '#0ea5e9',
              fontSize: 20,
              fontWeight: 800,
              letterSpacing: '-0.02em',
              lineHeight: 1,
              textShadow: '0 2px 6px rgba(0, 0, 0, 0.9)',
              pointerEvents: 'none',
              userSelect: 'none'
            }}
          >
            {athleteJerseyNumber}
          </span>
        )}
      </div>

      {/* ZNACZNIKI NOG - pod sylwetką */}
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, width: '100%' }}>
        {/* Prawa noga */}
        <div
          onClick={() => handlePartClick('rightFoot')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '3px 9px',
            borderRadius: 999,
            background: '#1a2f3f',
            border: '1px solid #243952',
            fontSize: 10.5,
            fontWeight: 700,
            cursor: isEditable ? 'pointer' : 'default',
            opacity: isEditable ? 1 : 0.8
          }}
        >
          {editingPart === 'rightFoot' ? (
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', width: '100%' }}>
              <input
                type="number"
                min="0"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                style={{
                  width: '45px',
                  padding: '2px 3px',
                  background: '#0b1727',
                  border: '1px solid #06b6d4',
                  borderRadius: 4,
                  color: '#06b6d4',
                  textAlign: 'center',
                  fontSize: 10,
                  fontWeight: 'bold'
                }}
                autoFocus
              />
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleSave('rightFoot')
                }}
                style={{
                  padding: '2px 5px',
                  fontSize: 9,
                  background: '#06b6d4',
                  color: '#0b1727',
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                OK
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleCancel()
                }}
                style={{
                  padding: '2px 5px',
                  fontSize: 9,
                  background: '#243952',
                  color: '#94a3b8',
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#cbd5e1' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#06b6d4' }} />
                Pr. noga
              </span>
              <span style={{ color: '#06b6d4', fontWeight: 800 }}>{goalsRightFoot}</span>
            </>
          )}
        </div>

        {/* Lewa noga */}
        <div
          onClick={() => handlePartClick('leftFoot')}
          style={{
            flex: 1,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '3px 9px',
            borderRadius: 999,
            background: '#1a2f3f',
            border: '1px solid #243952',
            fontSize: 10.5,
            fontWeight: 700,
            cursor: isEditable ? 'pointer' : 'default',
            opacity: isEditable ? 1 : 0.8
          }}
        >
          {editingPart === 'leftFoot' ? (
            <div style={{ display: 'flex', gap: 4, alignItems: 'center', width: '100%' }}>
              <input
                type="number"
                min="0"
                value={editValue}
                onChange={e => setEditValue(e.target.value)}
                style={{
                  width: '45px',
                  padding: '2px 3px',
                  background: '#0b1727',
                  border: '1px solid #14b8a6',
                  borderRadius: 4,
                  color: '#14b8a6',
                  textAlign: 'center',
                  fontSize: 10,
                  fontWeight: 'bold'
                }}
                autoFocus
              />
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleSave('leftFoot')
                }}
                style={{
                  padding: '2px 5px',
                  fontSize: 9,
                  background: '#14b8a6',
                  color: '#0b1727',
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer',
                  fontWeight: 'bold'
                }}
              >
                OK
              </button>
              <button
                type="button"
                onClick={e => {
                  e.stopPropagation()
                  handleCancel()
                }}
                style={{
                  padding: '2px 5px',
                  fontSize: 9,
                  background: '#243952',
                  color: '#94a3b8',
                  border: 'none',
                  borderRadius: 3,
                  cursor: 'pointer'
                }}
              >
                ✕
              </button>
            </div>
          ) : (
            <>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#cbd5e1' }}>
                <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#14b8a6' }} />
                Lew. noga
              </span>
              <span style={{ color: '#14b8a6', fontWeight: 800 }}>{goalsLeftFoot}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default App