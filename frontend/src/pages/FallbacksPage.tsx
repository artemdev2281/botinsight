import { Button, Card, Col, Row, Statistic, Table, type TableColumnsType } from 'antd'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchAnalytics, type FallbackMessage } from '../entities/analytics/model'
import DialogMessages from '../features/dialog-messages/DialogMessages'
import DataState from '../shared/ui/DataState'
import PageHeader from '../shared/ui/PageHeader'
import { useRequest } from '../shared/lib/useRequest'

function FallbacksPage() {
  const { projectId = '' } = useParams()
  const { data, loading, error } = useRequest(fetchAnalytics, projectId)
  const [dialogId, setDialogId] = useState<number | null>(null)
  const columns: TableColumnsType<FallbackMessage> = [
    { title: 'Сообщение', dataIndex: 'message', width: 320 },
    { title: 'Intent', dataIndex: 'intent', render: (value: string | null) => value ?? '—' },
    { title: 'Confidence', dataIndex: 'confidence', render: (value: number | null) => value?.toFixed(2) ?? '—' },
    { title: 'Сценарий', dataIndex: 'scenario', render: (value: string | null) => value ?? '—' },
    { title: 'Диалог', key: 'dialog', render: (_, item) => (
      <Button onClick={() => setDialogId(item.dialogId)}>Открыть диалог</Button>
    ) },
  ]

  return (
    <section className="page">
      <PageHeader title="Fallback-запросы" description="Сообщения, которые бот не смог обработать."
        action={<Link to="../backlog">Перейти в backlog</Link>} />
      <DataState loading={loading} error={error} isEmpty={data?.fallbackRate == null}>
        <Row gutter={[16, 16]} className="summary-row">
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="Fallback rate" value={data?.fallbackRate ?? 0} precision={1} suffix="%" />
            </Card>
          </Col>
          <Col xs={24} sm={12}>
            <Card>
              <Statistic title="Fallback-запросов" value={data?.fallbackMessages.length ?? 0} groupSeparator=" " />
            </Card>
          </Col>
        </Row>
        <Card title="Проблемные сообщения" className="section-card">
          <Table dataSource={data?.fallbackMessages} columns={columns} rowKey="id" scroll={{ x: 850 }} />
        </Card>
      </DataState>
      {dialogId !== null && <DialogMessages projectId={projectId} dialogId={dialogId} onClose={() => setDialogId(null)} />}
    </section>
  )
}

export default FallbacksPage
