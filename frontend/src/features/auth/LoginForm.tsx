import { Alert, Button, Form, Input } from 'antd'
import { useState } from 'react'
import { AuthApiError, type Credentials } from './api'
import { useAuth } from './auth-context'

function LoginForm() {
  const { signIn } = useAuth()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleFinish(values: Credentials) {
    setSubmitting(true)
    setError('')
    try {
      await signIn(values)
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 401) {
        setError('Неверный email или пароль.')
      } else {
        setError('Не удалось войти. Попробуйте ещё раз.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Email"
        name="email"
        rules={[
          { required: true, message: 'Введите email' },
          { type: 'email', message: 'Некорректный email' },
        ]}
      >
        <Input autoComplete="email" />
      </Form.Item>
      <Form.Item
        label="Пароль"
        name="password"
        rules={[
          { required: true, message: 'Введите пароль' },
          { max: 128, message: 'Пароль должен содержать не больше 128 символов' },
        ]}
      >
        <Input.Password autoComplete="current-password" />
      </Form.Item>
      {error && <Form.Item><Alert type="error" title={error} showIcon /></Form.Item>}
      <Button type="primary" htmlType="submit" loading={submitting} block>Войти</Button>
    </Form>
  )
}

export default LoginForm
