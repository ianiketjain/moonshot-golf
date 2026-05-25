/**
 * Home route. Renders the entire game; all interactive logic lives
 * inside `<GameShell />` (client component).
 */

import { GameShell } from '../components/GameShell'

export default function Page() {
  return <GameShell />
}
