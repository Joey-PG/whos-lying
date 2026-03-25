import { View, Input } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState, useRef } from 'react'
import { useGame } from '../../store/gameContext'
import './index.scss'

export default function Interrogation() {
  const { state, dispatch, getRound, getNPCReply } = useGame()
  const c = state.currentCase
  const [activeChar, setActiveChar] = useState(c?.characters[0]?.id || '')
  const [inputVal, setInputVal] = useState('')
  const [showHint, setShowHint] = useState(false)
  const chatEndRef = useRef<any>(null)

  if (!c) {
    Taro.navigateBack()
    return null
  }

  const char = c.characters.find(ch => ch.id === activeChar)!
  const round = getRound()
  const roundKey = `round${round}` as 'round1' | 'round2' | 'round3'
  const suggestedQs = char.suggestedQuestions[roundKey]
  const messages = state.interrogationLog[activeChar] || []

  const askQuestion = (q: string) => {
    if (!q.trim() || state.interrogationCount >= state.maxInterrogations) return
    dispatch({ type: 'ADD_CHAT', characterId: activeChar, message: { role: 'player', content: q.trim(), npcName: '你' } })
    const reply = getNPCReply(activeChar, q)
    setTimeout(() => {
      dispatch({ type: 'ADD_CHAT', characterId: activeChar, message: { role: 'npc', content: reply, npcName: char.name } })
    }, 500)
    setInputVal('')
  }

  const handleSend = () => askQuestion(inputVal)
  const handleHint = () => {
    if (state.hintsUsed >= state.maxHints) return
    dispatch({ type: 'USE_HINT' })
    setShowHint(true)
  }

  const handleAccuse = () => {
    Taro.navigateTo({ url: '/pages/accusation/index' })
  }

  return (
    <View className='interrogation-page'>
      <View className='top-bar'>
        <View className='stat'>
          审讯 {state.interrogationCount}/{state.maxInterrogations} · 第{round}轮
        </View>
        <View className='hint-btn' onClick={handleHint}>
          💡 提示 ({state.maxHints - state.hintsUsed})
        </View>
      </View>

      {showHint && state.hintsUsed > 0 && (
        <View className='hint-popup'>
          <View className='hint-text'>{c.hints[state.hintsUsed - 1]}</View>
        </View>
      )}

      <View className='char-tabs'>
        {c.characters.map(ch => (
          <View
            key={ch.id}
            className={`char-tab ${ch.id === activeChar ? 'active' : ''}`}
            onClick={() => setActiveChar(ch.id)}
          >
            {ch.name}
          </View>
        ))}
      </View>

      <View className='chat-area'>
        {messages.length === 0 && (
          <View style={{ color: '#8892b0', fontSize: '13px', textAlign: 'center', marginTop: '80px' }}>
            选择角色并提问，找出谁在说谎
          </View>
        )}
        {messages.map((msg, i) => (
          <View className='msg' key={i}>
            <View className='msg-name'>{msg.role === 'player' ? '👤 你' : `🎭 ${msg.npcName}`}</View>
            <View className={`msg-bubble ${msg.role}`}>{msg.content}</View>
          </View>
        ))}
      </View>

      <View className='suggested-questions'>
        {suggestedQs.map((q, i) => (
          <View key={i} className='sq-btn' onClick={() => askQuestion(q)}>{q}</View>
        ))}
      </View>

      <View className='input-area'>
        <Input
          className='input'
          placeholder='输入你的问题...'
          placeholderStyle='color: #8892b0'
          value={inputVal}
          onInput={e => setInputVal(e.detail.value)}
          onConfirm={handleSend}
          confirmType='send'
        />
        <View className='send-btn' onClick={handleSend}>发送</View>
        <View className='accuse-btn' onClick={handleAccuse}>指控 →</View>
      </View>
    </View>
  )
}
