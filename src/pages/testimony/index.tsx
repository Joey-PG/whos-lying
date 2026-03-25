import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useGame } from '../../store/gameContext'
import './index.scss'

export default function Testimony() {
  const { state, dispatch } = useGame()
  const c = state.currentCase

  if (!c) {
    Taro.navigateBack()
    return null
  }

  const handleNext = () => {
    dispatch({ type: 'SET_PHASE', phase: 'interrogation' })
    Taro.navigateTo({ url: '/pages/interrogation/index' })
  }

  return (
    <View className='testimony-page'>
      <View className='section-title'>📋 证词记录</View>

      {c.characters.map(ch => (
        <View className='char-card' key={ch.id}>
          <View className='char-header'>
            <View className='char-name'>{ch.name}</View>
            <View className='char-role'>{ch.role}</View>
          </View>
          <View className='char-desc'>{ch.description}</View>
          <View className='testimony-label'>📝 证词</View>
          <View className='testimony-text'>{ch.testimony}</View>
        </View>
      ))}

      <View style={{ height: '100px' }} />
      <View className='bottom-bar'>
        <View className='next-btn' onClick={handleNext}>开始审讯 →</View>
      </View>
    </View>
  )
}
