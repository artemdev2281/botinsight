import { Card, Space } from 'antd'
import { useParams } from 'react-router-dom'
import ImportLogsForm from '../features/import-logs/ImportLogsForm'
import PageHeader from '../shared/ui/PageHeader'

function ImportPage() {
  const { projectId = '' } = useParams()
  return (
    <section className="page">
      <PageHeader title="Импорт данных" description="Выберите CSV или JSON-файл с логами чат-бота." />
      <Card title="Загрузка файла" className="narrow-card">
        <Space orientation="vertical" size="middle">
          <Space wrap>
            <a href="/examples/chat-logs.csv" download>Пример CSV</a>
            <a href="/examples/chat-logs.json" download>Пример JSON</a>
          </Space>
          <ImportLogsForm projectId={projectId} />
        </Space>
      </Card>
    </section>
  )
}

export default ImportPage
