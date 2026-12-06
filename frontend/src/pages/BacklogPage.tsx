import { Button, Card, Popconfirm, Segmented, Space, Table, Tag, message, type TableColumnsType } from 'antd'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import {
  deleteBacklogItem, fetchBacklog, priorityColors, priorityLabels, sourceLabels, statusLabels,
  type BacklogItem, type BacklogPriority, type BacklogSource, type BacklogStatus,
} from '../entities/backlog/model'
import CreateBacklogItemModal from '../features/create-backlog-item/CreateBacklogItemModal'
import DataState from '../shared/ui/DataState'
import PageHeader from '../shared/ui/PageHeader'
import { useRequest } from '../shared/lib/useRequest'

type StatusFilter = 'all' | BacklogStatus

const statusOptions = [
  { value: 'all', label: 'Все' },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value: value as BacklogStatus, label })),
] satisfies { value: StatusFilter; label: string }[]

function BacklogPage() {
  const { projectId = '' } = useParams()
  const { data: items, reload, loading, error } = useRequest(fetchBacklog, projectId)
  const [editing, setEditing] = useState<BacklogItem | 'new' | null>(null)
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all')
  const [newItemId, setNewItemId] = useState<number | null>(null)

  const visibleItems = (items ?? []).toReversed().filter((item) => statusFilter === 'all' || item.status === statusFilter)

  function handleSaved(item: BacklogItem) {
    if (editing === 'new') setNewItemId(item.id)
    if (statusFilter !== 'all') setStatusFilter(item.status)
    setEditing(null)
    reload()
  }

  async function handleDelete(id: number) {
    try {
      await deleteBacklogItem(projectId, id)
      reload()
      message.success('Задача удалена')
    } catch (error) {
      message.error((error as Error).message)
    }
  }

  const columns: TableColumnsType<BacklogItem> = [
    { title: 'Название', dataIndex: 'title' },
    { title: 'Описание', dataIndex: 'description' },
    { title: 'Приоритет', dataIndex: 'priority', render: (value: BacklogPriority) =>
      <Tag color={priorityColors[value]}>{priorityLabels[value]}</Tag> },
    { title: 'Статус', dataIndex: 'status', render: (value: BacklogStatus) => statusLabels[value] },
    { title: 'Источник', dataIndex: 'source', render: (value: BacklogSource) => sourceLabels[value] },
    { title: 'Действия', key: 'actions', render: (_, item) => (
      <Space wrap>
        <Button onClick={() => setEditing(item)}>Редактировать</Button>
        <Popconfirm title="Удалить задачу?" okText="Удалить" cancelText="Отмена"
          onConfirm={() => handleDelete(item.id)}>
          <Button danger>Удалить</Button>
        </Popconfirm>
      </Space>
    ) },
  ]

  return (
    <section className="page">
      <PageHeader title="Backlog" description="Задачи на улучшение чат-бота."
        action={<Button type="primary" onClick={() => setEditing('new')}>Создать задачу</Button>} />
      <Segmented<StatusFilter> className="summary-row" options={statusOptions}
        value={statusFilter} onChange={setStatusFilter} />
      <DataState loading={loading} error={error} isEmpty={visibleItems.length === 0}>
        <Card>
          <Table dataSource={visibleItems} columns={columns} rowKey="id" scroll={{ x: 900 }}
            rowClassName={(item) => (item.id === newItemId ? 'new-row' : '')} />
        </Card>
      </DataState>
      {editing && (
        <CreateBacklogItemModal projectId={projectId} item={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)} onSaved={handleSaved} />
      )}
    </section>
  )
}

export default BacklogPage
