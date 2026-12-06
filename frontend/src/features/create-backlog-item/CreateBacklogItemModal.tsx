import { Button, Form, Input, Modal, Select, message } from 'antd'
import { useState } from 'react'
import {
  createBacklogItem, updateBacklogItem, priorityLabels, sourceLabels, statusLabels,
  type BacklogFields, type BacklogItem,
} from '../../entities/backlog/model'

type Props = {
  projectId: string
  item?: BacklogItem
  onClose: () => void
  onSaved: (item: BacklogItem) => void
}

const options = (labels: Record<string, string>) =>
  Object.entries(labels).map(([value, label]) => ({ value, label }))

function CreateBacklogItemModal({ projectId, item, onClose, onSaved }: Props) {
  const [saving, setSaving] = useState(false)

  async function handleFinish(values: BacklogFields) {
    setSaving(true)
    try {
      const data = { ...values, title: values.title.trim(), description: values.description ?? '' }
      const saved = item
        ? await updateBacklogItem(projectId, item.id, data)
        : await createBacklogItem(projectId, data)
      message.success(item ? 'Задача обновлена' : 'Задача создана')
      onSaved(saved)
    } catch (error) {
      message.error((error as Error).message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal title={item ? 'Редактирование задачи' : 'Новая задача'} open onCancel={onClose} footer={null}>
      <Form
        layout="vertical"
        className="modal-form"
        initialValues={item ?? { priority: 'medium', status: 'open', source: 'manual' }}
        onFinish={handleFinish}
      >
        <Form.Item
          label="Название"
          name="title"
          rules={[
            { required: true, whitespace: true, message: 'Введите название задачи' },
            { max: 200, message: 'Название должно быть не длиннее 200 символов' },
          ]}
        >
          <Input />
        </Form.Item>
        <Form.Item label="Описание" name="description">
          <Input.TextArea rows={3} />
        </Form.Item>
        <Form.Item label="Приоритет" name="priority">
          <Select options={options(priorityLabels)} />
        </Form.Item>
        <Form.Item label="Статус" name="status">
          <Select options={options(statusLabels)} />
        </Form.Item>
        <Form.Item label="Источник" name="source">
          <Select options={options(sourceLabels)} />
        </Form.Item>
        <Button type="primary" htmlType="submit" loading={saving}>{item ? 'Сохранить' : 'Создать'}</Button>
      </Form>
    </Modal>
  )
}

export default CreateBacklogItemModal
