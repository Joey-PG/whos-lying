export interface Character {
  id: string
  name: string
  role: string
  description: string
  isLying: boolean
  testimony: string
  truth: string
  suggestedQuestions: {
    round1: string[]
    round2: string[]
    round3: string[]
  }
}

export interface CaseData {
  id: string
  title: string
  theme: string
  difficulty: 'easy' | 'normal' | 'hard'
  scene: string
  characters: Character[]
  hints: string[]
  timeline: { time: string; event: string }[]
  truthSummary: string
  accusationOptions: {
    liarQuestion: string
    liarOptions: { label: string; value: string }[]
    lieQuestion: string
    lieOptions: { label: string; value: string }[]
    truthQuestion: string
    truthOptions: { label: string; value: string }[]
  }
}

export interface ChatMessage {
  role: 'player' | 'npc'
  content: string
  npcName?: string
}

export interface GameState {
  currentCase: CaseData | null
  phase: 'scene' | 'testimony' | 'interrogation' | 'accusation' | 'revelation'
  interrogationCount: number
  maxInterrogations: number
  hintsUsed: number
  maxHints: number
  interrogationLog: Record<string, ChatMessage[]>
  askedQuestions: Set<string>
  accusation: {
    selectedLiars: string[]
    selectedLie: string
    selectedTruth: string
  }
  score: {
    liarCorrect: boolean
    lieCorrect: boolean
    truthCorrect: boolean
    efficiencyBonus: number
    hintPenalty: number
    total: number
  }
}
