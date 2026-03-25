import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useGame } from '../../store/gameContext'
import './index.scss'

export default function Scene() {
  const { state, dispatch } = useGame()
  const c = state.currentCase

  if (!c) {
    Taro.navigateBack()
    return null
  }

  const handleEnter = () => {
    dispatch({ type: 'SET_PHASE', phase: 'testimony' })
    Taro.navigateTo({ url: '/pages/testimony/index' })
  }

  return (
    <View className='scene-page'>
      <View className='case-title'>{c.title}</View>
      <View className='case-meta'>{c.theme} · {c.difficulty === 'easy' ? '简单' : c.difficulty === 'normal' ? '普通' : '困难'}</View>

      <View className='scene-box'>
        <View className='scene-text'>{c.scene}</View>
      </View>

      <View className='characters-title'>🔍 涉案人员</View>
      <View className='character-grid'>
        {c.characters.map(ch => (
          <View className='character-chip' key={ch.id}>
            <View className='chip-name'>{ch.name}</View>
            <View className='chip-role'>{ch.role}</View>
          </View>
        ))}
      </View>

      <View className='enter-btn' onClick={handleEnter}>听取证词 →</View>
    </View>
  )
}
