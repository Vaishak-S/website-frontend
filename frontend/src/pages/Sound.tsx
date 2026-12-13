import { Navigate } from 'react-router-dom'

/** The Hear It tab became the "Feel the sound" section on the Race Kit page. Old links land there. */
export default function Sound() {
  return <Navigate to="/motorcycles/sport/daytona-660/race-kit?sound=1" replace />
}
