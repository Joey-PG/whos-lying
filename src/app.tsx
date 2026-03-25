import { PropsWithChildren } from 'react'
import { GameProvider } from './store/gameContext'
import './app.scss'

function App(props: PropsWithChildren) {
  return <GameProvider>{props.children}</GameProvider>
}

export default App
