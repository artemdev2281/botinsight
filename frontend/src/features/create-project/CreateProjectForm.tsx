import { Button, Form, Input, message } from 'antd'
import { useState } from 'react'
import { createProject, updateProject, type NewProject, type Project } from '../../entities/project/model'

type CreateProjectFormProps = {
  project?: Project
  onSaved: (project: Project) => void
}

// Форма создания проекта. Используется на странице /projects/new и в модальном окне на странице проектов.
function CreateProjectForm({ project, onSaved }: CreateProjectFormProps) {
  const [saving, setSaving] = useState(false)

  // Вызывается, только если все поля прошли валидацию.
  const handleFinish = async (values: NewProject) => {
    setSaving(true)
    try {
      const data = { name: values.name.trim(), description: values.description ?? '' }
      const saved = project ? await updateProject(project.id, data) : await createProject(data)
      message.success(project ? 'Проект обновлён' : 'Проект создан')
      onSaved(saved)
    } catch (error) {
      message.error((error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Form layout="vertical" initialValues={project} onFinish={handleFinish}>
      <Form.Item
        label="Название"
        name="name"
        rules={[
          { required: true, whitespace: true, message: 'Введите название проекта' },
          { max: 100, message: 'Название должно быть не длиннее 100 символов' },
        ]}
      >
        <Input placeholder="Например, Support Bot" />
      </Form.Item>
      <Form.Item
        label="Описание"
        name="description"
        rules={[
          { max: 200, message: 'Описание должно быть не длиннее 200 символов' },
        ]}
      >
        <Input.TextArea rows={3} />
      </Form.Item>
      <Button type="primary" htmlType="submit" loading={saving}>{project ? 'Сохранить' : 'Создать'}</Button>
    </Form>
  )
}

export default CreateProjectForm
