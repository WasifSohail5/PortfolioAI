import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function OnboardingGuard({ children }) {
  const { user } = useAuth()
  if (!user) return children

  const done = localStorage.getItem(`onboarding_done_${user.id}`)
  if (!done) return <Navigate to="/onboarding" replace />

  return children
}
