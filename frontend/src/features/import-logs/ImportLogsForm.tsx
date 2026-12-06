import { Alert, Button, Space, Typography, Upload } from 'antd'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api, jsonBody } from '../../shared/api/client'

const { Text } = Typography

// Выбор и загрузка файла с логами. Проверяет, что файл имеет формат CSV или JSON.
type ImportResult = { dialogs: number; messages: number }
const maxFileSize = 2_000_000

function ImportLogsForm({ projectId }: { projectId: string }) {
  const [file, setFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)
  const [result, setResult] = useState<ImportResult | null>(null)

  // Вызывается при выборе файла. Возвращаем false, чтобы antd не отправлял файл сам.
  const handleSelect = (selected: File) => {
    const name = selected.name.toLowerCase()
    setResult(null)
    if (!name.endsWith('.csv') && !name.endsWith('.json')) {
      setFile(null)
      setError('Выберите файл CSV или JSON.')
      return false
    }
    if (selected.size > maxFileSize) {
      setFile(null)
      setError('Размер файла должен быть не больше 2 МБ.')
      return false
    }
    setFile(selected)
    setError(null)
    return false
  }

  const handleUpload = async () => {
    if (!file) return
    setUploading(true)
    setError(null)
    setResult(null)
    try {
      const format = file.name.toLowerCase().endsWith('.csv') ? 'csv' : 'json'
      const imported = await api<ImportResult>(`/projects/${encodeURIComponent(projectId)}/import`, jsonBody(
        'POST', { format, content: await file.text() },
      ))
      setResult(imported)
      setFile(null)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setUploading(false)
    }
  }

  return (
    <Space orientation="vertical" size="middle">
      <Upload accept=".csv,.json" beforeUpload={handleSelect} showUploadList={false} disabled={uploading}>
        <Button disabled={uploading}>Выбрать файл</Button>
      </Upload>
      {file && <Text className="fade-in">Выбран файл: {file.name}</Text>}
      {error && <Alert className="fade-in" type="error" title={error} showIcon />}
      {result && (
        <Alert type="success" title={`Импорт завершён. Диалогов: ${result.dialogs}, сообщений: ${result.messages}.`}
          description={<Link to="../dashboard">Открыть Dashboard</Link>} showIcon />
      )}
      <Button type="primary" aria-label="Загрузить" disabled={!file} loading={uploading} onClick={handleUpload}>
        Загрузить
      </Button>
    </Space>
  )
}

export default ImportLogsForm
