import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useGame } from '../../store/gameContext'
import case1 from '../../data/case1'
import case2 from '../../data/case2'
import './index.scss'

const allCases = [case1, case2]

const diffMap = { easy: '简单', normal: '普通', hard: '困难' }

export default function Index() {
  const { dispatch } = useGame()

  const handleStart = (id: string) => {
    dispatch({ type: 'SELECT_CASE', caseId: id })
    Taro.navigateTo({ url: '/pages/scene/index' })
  }

  return (
    <View className='case-list'>
      <View className='title'>🦐 谁在说谎</View>
      <View className='subtitle'>AI 剧本杀推理小游戏 · 找出谎言背后的真相</View>

      {allCases.map(c => (
        <View className='card' key={c.id} onClick={() => handleStart(c.id)}>
          <View className='card-theme'>{c.theme}</View>
          <View className='card-title'>{c.title}</View>
          <View className='card-desc'>{c.scene.slice(0, 80)}...</View>
          <View className='card-footer'>
            <View className={`difficulty ${c.difficulty}`}>{diffMap[c.difficulty]}</View>
            <View className='start-btn'>开始推理 →</View>
          </View>
        </View>
      ))}
    </View>
  )
}
