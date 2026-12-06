import { Button, message } from 'antd'
import { useState } from 'react'
import { useAuth } from './auth-context'

function LogoutButton() {
  const { signOut } = useAuth()
  const [submitting, setSubmitting] = useState(false)

  async function handleLogout() {
    setSubmitting(true)
    try {
      await signOut()
      window.location.replace('/login')
    } catch {
      message.error('Не удалось завершить сеанс. Попробуйте ещё раз.')
      setSubmitting(false)
    }
  }

  return <Button loading={submitting} onClick={handleLogout}>Выйти</Button>
}

export default LogoutButton
