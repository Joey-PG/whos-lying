import { View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useGame } from '../../store/gameContext'
import './index.scss'

export default function Revelation() {
  const { state, dispatch } = useGame()
  const c = state.currentCase

  if (!c) {
    Taro.navigateBack()
    return null
  }

  const liar = c.characters.find(ch => ch.isLying)!
  const { score } = state

  const handleRestart = () => {
    if (c) dispatch({ type: 'SELECT_CASE', caseId: c.id })
    Taro.redirectTo({ url: '/pages/scene/index' })
  }

  const handleHome = () => {
    dispatch({ type: 'RESET' })
    Taro.reLaunch({ url: '/pages/index/index' })
  }

  return (
    <View className='revelation-page'>
      <View className='score-card'>
        <View className='score-label'>最终得分</View>
        <View className='score-value'>{score.total}</View>
        <View className='score-details'>
          <View className='detail-item'>
            <View className='detail-label'>识破说谎者</View>
            <View className={`detail-val ${score.liarCorrect ? 'correct' : 'wrong'}`}>
              {score.liarCorrect ? '✅ +30' : '❌ +0'}
            </View>
          </View>
          <View className='detail-item'>
            <View className='detail-label'>识破谎言</View>
            <View className={`detail-val ${score.lieCorrect ? 'correct' : 'wrong'}`}>
              {score.lieCorrect ? '✅ +20' : '❌ +0'}
            </View>
          </View>
          <View className='detail-item'>
            <View className='detail-label'>还原真相</View>
            <View className={`detail-val ${score.truthCorrect ? 'correct' : 'wrong'}`}>
              {score.truthCorrect ? '✅ +20' : '❌ +0'}
            </View>
          </View>
          <View className='detail-item'>
            <View className='detail-label'>效率奖励</View>
            <View className='detail-val'>{score.efficiencyBonus > 0 ? `⚡ +${score.efficiencyBonus}` : '—'}</View>
          </View>
          {score.hintPenalty > 0 && (
            <View className='detail-item'>
              <View className='detail-label'>提示扣分</View>
              <View className='detail-val wrong'>💡 -{score.hintPenalty}</View>
            </View>
          )}
        </View>
      </View>

      <View className='liar-reveal'>
        <View className='liar-title'>🎭 说谎者：{liar.name}（{liar.role}）</View>
        <View className='liar-text'>{liar.truth}</View>
      </View>

      <View className='truth-section'>
        <View className='truth-title'>✨ 真相</View>
        <View className='truth-text'>{c.truthSummary}</View>
      </View>

      <View className='timeline-section'>
        <View className='timeline-title'>⏱ 事件时间线</View>
        {c.timeline.map((t, i) => (
          <View className='timeline-item' key={i}>
            <View className='tl-time'>{t.time}</View>
            <View className='tl-event'>{t.event}</View>
          </View>
        ))}
      </View>

      <View className='restart-btn' onClick={handleRestart}>🔄 再玩一次</View>
      <View className='home-btn' onClick={handleHome}>🏠 返回首页</View>
    </View>
  )
}
