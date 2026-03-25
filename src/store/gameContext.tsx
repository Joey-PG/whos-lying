import React, { createContext, useContext, useReducer, ReactNode } from 'react'
import Taro from '@tarojs/taro'
import { GameState, CaseData, ChatMessage } from '../types/game'
import case1 from '../data/case1'
import case2 from '../data/case2'

const cases: Record<string, CaseData> = { case_001: case1, case_002: case2 }

type Action =
  | { type: 'SELECT_CASE'; caseId: string }
  | { type: 'SET_PHASE'; phase: GameState['phase'] }
  | { type: 'ADD_CHAT'; characterId: string; message: ChatMessage }
  | { type: 'USE_HINT' }
  | { type: 'SELECT_ACCUSATION'; field: 'selectedLiars' | 'selectedLie' | 'selectedTruth'; value: string | string[] }
  | { type: 'CALCULATE_SCORE' }
  | { type: 'RESET' }

const initialState: GameState = {
  currentCase: null,
  phase: 'scene',
  interrogationCount: 0,
  maxInterrogations: 12,
  hintsUsed: 0,
  maxHints: 3,
  interrogationLog: {},
  askedQuestions: new Set() as Set<string>,
  accusation: {
    selectedLiars: [],
    selectedLie: '',
    selectedTruth: '',
  },
  score: {
    liarCorrect: false,
    lieCorrect: false,
    truthCorrect: false,
    efficiencyBonus: 0,
    hintPenalty: 0,
    total: 0,
  },
}

function getRound(count: number): 1 | 2 | 3 {
  if (count <= 4) return 1
  if (count <= 8) return 2
  return 3
}

function generateNPCReply(character: any, question: string): string {
  const { testimony, truth, suggestedQuestions } = character
  const isLying = character.isLying

  // Check suggested questions for contextual replies
  const allQuestions = [
    ...suggestedQuestions.round1,
    ...suggestedQuestions.round2,
    ...suggestedQuestions.round3,
  ]

  for (let i = 0; i < allQuestions.length; i++) {
    const q = allQuestions[i]
    if (question.includes(q.slice(0, 4)) || q.includes(question.slice(0, 4))) {
      if (isLying && i >= 6) {
        return `（神色微变）这个问题...我不想多说什么。你就按我之前说的那样理解吧。`
      }
      if (isLying && i >= 3) {
        return `我说过了，当时我一直在做自己的事。你为什么一直盯着我问？`
      }
      return testimony
    }
  }

  // Keyword matching
  const lieKeywords = ['赌债', '儿子', '偷', '拿', '藏', '出去', '后门', '袋子', '离职', '创业', '打印', '密码', '远程', '删除']
  const qLower = question

  for (const kw of lieKeywords) {
    if (qLower.includes(kw) && isLying) {
      return `（表情一僵）我不知道你在说什么。我之前说的都是事实，你可以去查。`
    }
  }

  // Default responses
  const defaults = [
    '关于这件事，我前面已经说过了，真的没有什么要补充的。',
    '我没注意到你说的这些细节，当时我注意力没在这上面。',
    '你问的这个问题我确实不太清楚，抱歉。',
    '我只知道我看到和听到的，其他的真帮不了你。',
  ]
  return defaults[Math.floor(Math.random() * defaults.length)]
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'SELECT_CASE': {
      const c = cases[action.caseId]
      if (!c) return state
      return { ...initialState, currentCase: c, phase: 'scene' }
    }
    case 'SET_PHASE':
      return { ...state, phase: action.phase }
    case 'ADD_CHAT': {
      const { characterId, message } = action
      const log = { ...state.interrogationLog }
      const arr = log[characterId] ? [...log[characterId], message] : [message]
      log[characterId] = arr
      const asked = new Set(state.askedQuestions)
      if (message.role === 'player') asked.add(message.content)
      return {
        ...state,
        interrogationLog: log,
        askedQuestions: asked,
        interrogationCount: state.interrogationCount + 1,
      }
    }
    case 'USE_HINT':
      return { ...state, hintsUsed: Math.min(state.hintsUsed + 1, state.maxHints) }
    case 'SELECT_ACCUSATION': {
      const acc = { ...state.accusation }
      if (action.field === 'selectedLiars') {
        acc.selectedLiars = action.value as string[]
      } else {
        acc[action.field] = action.value as string
      }
      return { ...state, accusation: acc }
    }
    case 'CALCULATE_SCORE': {
      const { currentCase, accusation, interrogationCount, hintsUsed } = state
      if (!currentCase) return state
      const liar = currentCase.characters.find(c => c.isLying)!
      const liarCorrect = accusation.selectedLiars.includes(liar.id)
      const lieCorrect = accusation.selectedLie === 'b'
      const truthCorrect = accusation.selectedTruth === 'b'
      const efficiencyBonus = interrogationCount <= 6 ? 30 : interrogationCount <= 10 ? 15 : 0
      const hintPenalty = hintsUsed * 10
      const base = (liarCorrect ? 30 : 0) + (lieCorrect ? 20 : 0) + (truthCorrect ? 20 : 0)
      return {
        ...state,
        score: { liarCorrect, lieCorrect, truthCorrect, efficiencyBonus, hintPenalty, total: base + efficiencyBonus - hintPenalty },
      }
    }
    case 'RESET':
      return { ...initialState }
    default:
      return state
  }
}

const GameContext = createContext<{
  state: GameState
  dispatch: React.Dispatch<Action>
  getRound: () => 1 | 2 | 3
  getNPCReply: (characterId: string, question: string) => string
} | null>(null)

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState)
  const getRound = () => getRound(state.interrogationCount)
  const getNPCReply = (characterId: string, question: string) => {
    const char = state.currentCase?.characters.find(c => c.id === characterId)
    if (!char) return '...'
    return generateNPCReply(char, question)
  }

  return (
    <GameContext.Provider value={{ state, dispatch, getRound, getNPCReply }}>
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const ctx = useContext(GameContext)
  if (!ctx) throw new Error('useGame must be used within GameProvider')
  return ctx
}
