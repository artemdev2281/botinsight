import { Card, Input, Table, type TableColumnsType } from 'antd'
import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { fetchAnalytics, type DayStat, type RequestStat } from '../entities/analytics/model'
import DataState from '../shared/ui/DataState'
import PageHeader from '../shared/ui/PageHeader'
import { useRequest } from '../shared/lib/useRequest'

const columns: TableColumnsType<RequestStat> = [
  { title: 'Intent', dataIndex: 'intent', render: (value: string | null) => value ?? 'Без intent' },
  { title: 'Обращений', dataIndex: 'requests', sorter: (a, b) => a.requests - b.requests, render: (value: number) => value.toLocaleString('ru-RU') },
  { title: 'Confidence', dataIndex: 'confidence', render: (value: number | null) => value?.toFixed(2) ?? '—' },
  { title: 'Fallback rate', dataIndex: 'fallbackRate', sorter: (a, b) => a.fallbackRate - b.fallbackRate, render: (value: number) => `${value.toFixed(1)}%` },
]

const days: TableColumnsType<DayStat> = [
  { title: 'Дата (UTC)', dataIndex: 'date' },
  { title: 'Обращения', dataIndex: 'requests' },
  { title: 'Fallback', dataIndex: 'fallbacks' },
]

function RequestsPage() {
  const { projectId = '' } = useParams()
  const { data, loading, error } = useRequest(fetchAnalytics, projectId)
  const [search, setSearch] = useState('')

  // Оставляем только intents, в названии которых есть введённый текст.
  const requests = (data?.requests ?? []).filter((item) =>
    (item.intent ?? 'Без intent').toLowerCase().includes(search.trim().toLowerCase()),
  )

  return (
    <section className="page">
      <PageHeader
        title="Обращения"
        description="Статистика по intents выбранного проекта."
        action={<Input.Search placeholder="Поиск по intent" allowClear onChange={(event) => setSearch(event.target.value)} />}
      />
      <DataState loading={loading} error={error} isEmpty={!data?.requests.length}>
        <Card title="Статистика по намерениям">
          <Table dataSource={requests} columns={columns} rowKey="id" scroll={{ x: 650 }} />
        </Card>
        <Card title="Динамика по дням" className="section-card">
          <Table dataSource={data?.daily ?? []} columns={days} rowKey="date" />
        </Card>
      </DataState>
    </section>
  )
}

export default RequestsPage
