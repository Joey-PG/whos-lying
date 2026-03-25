import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useGame } from '../../store/gameContext'
import './index.scss'

export default function Accusation() {
  const { state, dispatch } = useGame()
  const c = state.currentCase

  if (!c) {
    Taro.navigateBack()
    return null
  }

  const { accusation } = state
  const canSubmit = accusation.selectedLiars.length > 0 && accusation.selectedLie && accusation.selectedTruth

  const toggleLiar = (id: string) => {
    const arr = accusation.selectedLiars.includes(id)
      ? accusation.selectedLiars.filter(x => x !== id)
      : [id]
    dispatch({ type: 'SELECT_ACCUSATION', field: 'selectedLiars', value: arr })
  }

  const handleSubmit = () => {
    if (!canSubmit) return
    dispatch({ type: 'CALCULATE_SCORE' })
    dispatch({ type: 'SET_PHASE', phase: 'revelation' })
    Taro.redirectTo({ url: '/pages/revelation/index' })
  }

  return (
    <View className='accusation-page'>
      <View className='section-title'>1️⃣ 谁在说谎？</View>
      <View className='section-desc'>选择你认为在说谎的人</View>
      <View className='option-list'>
        {c.accusationOptions.liarOptions.map(opt => (
          <View
            key={opt.value}
            className={`option-item ${accusation.selectedLiars.includes(opt.value) ? 'selected' : ''}`}
            onClick={() => toggleLiar(opt.value)}
          >
            <View className='option-text'>{opt.label}</View>
          </View>
        ))}
      </View>

      <View className='section-title'>2️⃣ 谎言是什么？</View>
      <View className='section-desc'>{c.accusationOptions.lieQuestion}</View>
      <View className='option-list'>
        {c.accusationOptions.lieOptions.map(opt => (
          <View
            key={opt.value}
            className={`option-item ${accusation.selectedLie === opt.value ? 'selected' : ''}`}
            onClick={() => dispatch({ type: 'SELECT_ACCUSATION', field: 'selectedLie', value: opt.value })}
          >
            <View className='option-text'>{opt.label}</View>
          </View>
        ))}
      </View>

      <View className='section-title'>3️⃣ 真相是什么？</View>
      <View className='section-desc'>{c.accusationOptions.truthQuestion}</View>
      <View className='option-list'>
        {c.accusationOptions.truthOptions.map(opt => (
          <View
            key={opt.value}
            className={`option-item ${accusation.selectedTruth === opt.value ? 'selected' : ''}`}
            onClick={() => dispatch({ type: 'SELECT_ACCUSATION', field: 'selectedTruth', value: opt.value })}
          >
            <View className='option-text'>{opt.label}</View>
          </View>
        ))}
      </View>

      <View className={`submit-btn ${canSubmit ? '' : 'disabled'}`} onClick={handleSubmit}>
        揭晓真相 🔍
      </View>
    </View>
  )
}
