import { Alert, Button, Form, Input, message } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthApiError, registerUser } from './api'

type RegisterValues = {
  name: string
  email: string
  password: string
  confirm: string
}

function RegisterForm() {
  const navigate = useNavigate()
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleFinish({ name, email, password }: RegisterValues) {
    setSubmitting(true)
    setError('')
    try {
      await registerUser({ name, email, password })
      message.success('Аккаунт создан. Теперь войдите.')
      navigate('/login', { replace: true })
    } catch (error) {
      if (error instanceof AuthApiError && error.status === 409) {
        setError('Этот email уже зарегистрирован.')
      } else {
        setError('Не удалось зарегистрироваться. Проверьте данные и попробуйте ещё раз.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Form layout="vertical" onFinish={handleFinish}>
      <Form.Item
        label="Имя"
        name="name"
        rules={[
          { required: true, whitespace: true, message: 'Введите имя' },
          { max: 100, message: 'Имя должно содержать не больше 100 символов' },
        ]}
      >
        <Input autoComplete="name" />
      </Form.Item>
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
          { min: 15, message: 'Пароль должен содержать не меньше 15 символов' },
          { max: 128, message: 'Пароль должен содержать не больше 128 символов' },
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      <Form.Item
        label="Подтверждение пароля"
        name="confirm"
        dependencies={['password']}
        rules={[
          { required: true, message: 'Повторите пароль' },
          // Своё правило: значение должно совпадать с полем «Пароль».
          ({ getFieldValue }) => ({
            validator(_, value) {
              if (!value || getFieldValue('password') === value) {
                return Promise.resolve()
              }
              return Promise.reject(new Error('Пароли не совпадают'))
            },
          }),
        ]}
      >
        <Input.Password autoComplete="new-password" />
      </Form.Item>
      {error && <Form.Item><Alert type="error" title={error} showIcon /></Form.Item>}
      <Button type="primary" htmlType="submit" loading={submitting} block>Зарегистрироваться</Button>
    </Form>
  )
}

export default RegisterForm
