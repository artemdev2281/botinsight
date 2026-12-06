import { Button, Card, Space, Table, type TableColumnsType } from 'antd'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { dialogStatus, fetchAnalytics, type ScenarioStat } from '../entities/analytics/model'
import DialogMessages from '../features/dialog-messages/DialogMessages'
import DataState from '../shared/ui/DataState'
import PageHeader from '../shared/ui/PageHeader'
import { useRequest } from '../shared/lib/useRequest'

const percent = (value: number | null) => value === null ? '—' : `${value}%`

const columns: TableColumnsType<ScenarioStat> = [
  { title: 'Сценарий', dataIndex: 'name' },
  { title: 'Диалоги', key: 'dialogs', render: (_, row) => row.dialogs.length },
  { title: 'Completion', dataIndex: 'completionRate', render: percent },
  { title: 'Abandoned', dataIndex: 'abandonedRate', render: percent },
  { title: 'Fallback', dataIndex: 'fallbackRate', render: percent },
  { title: 'Operator', dataIndex: 'operatorRate', render: percent },
]

function ScenariosPage() {
  const { projectId = '' } = useParams()
  const { data, loading, error } = useRequest(fetchAnalytics, projectId)
  const [dialogId, setDialogId] = useState<number | null>(null)

  return (
    <section className="page">
      <PageHeader title="Сценарии" description="Показатели прохождения пользовательских сценариев." />
      <DataState loading={loading} error={error} isEmpty={!data || data.scenarios.length === 0}>
        <Card>
          <Table
            dataSource={data?.scenarios}
            columns={columns}
            rowKey="id"
            scroll={{ x: 760 }}
            expandable={{
              rowExpandable: (row) => row.dialogs.length > 0,
              expandedRowRender: (row) => (
                <Space wrap>
                  {row.dialogs.map((dialog) => (
                    <Button key={dialog.id} onClick={() => setDialogId(dialog.id)}>
                      {dialog.label} · {dialogStatus[dialog.status]}
                    </Button>
                  ))}
                </Space>
              ),
            }}
          />
        </Card>
      </DataState>
      {dialogId !== null && <DialogMessages projectId={projectId} dialogId={dialogId} onClose={() => setDialogId(null)} />}
    </section>
  )
}

export default ScenariosPage
