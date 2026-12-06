import { Drawer, Table, type TableColumnsType } from 'antd'
import { useCallback } from 'react'
import { fetchMessages, type Message } from '../../entities/analytics/model'
import DataState from '../../shared/ui/DataState'
import { useRequest } from '../../shared/lib/useRequest'

const roles = { user: 'Пользователь', bot: 'Бот', operator: 'Оператор' }
const columns: TableColumnsType<Message> = [
  { title: 'Автор', dataIndex: 'role', render: (role: Message['role']) => roles[role] },
  { title: 'Сообщение', dataIndex: 'text' },
  { title: 'Время', dataIndex: 'sent_at', render: (date: string) => new Date(date).toLocaleString('ru-RU') },
]

type Props = { projectId: string; dialogId: number; onClose: () => void }

function DialogMessages({ projectId, dialogId, onClose }: Props) {
  const load = useCallback((id: string, signal: AbortSignal) => fetchMessages(projectId, id, signal), [projectId])
  const { data, loading, error } = useRequest(load, String(dialogId))

  return (
    <Drawer title="Сообщения диалога" open onClose={onClose} size="large">
      <DataState loading={loading} error={error} isEmpty={!data?.length}>
        <Table dataSource={data ?? []} rowKey="id" columns={columns} size="small" />
      </DataState>
    </Drawer>
  )
}

export default DialogMessages
