import { Button, Card, Col, Layout, Modal, Popconfirm, Row, Space, Typography, message } from 'antd'
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deleteProject, fetchProjects, type Project } from '../entities/project/model'
import LogoutButton from '../features/auth/LogoutButton'
import { useAuth } from '../features/auth/auth-context'
import CreateProjectForm from '../features/create-project/CreateProjectForm'
import DataState from '../shared/ui/DataState'
import { useRequest } from '../shared/lib/useRequest'

const { Header, Content } = Layout
const { Title, Paragraph, Text } = Typography

function ProjectsPage() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [editing, setEditing] = useState<Project | 'new' | null>(null)
  const { data: projects, reload, loading, error } = useRequest(fetchProjects)

  function handleSaved() {
    setEditing(null)
    reload()
  }

  async function handleDelete(id: number) {
    try {
      await deleteProject(id)
      reload()
      message.success('Проект удалён')
    } catch (error) {
      message.error((error as Error).message)
    }
  }

  return (
    <Layout className="public-layout">
      <Header className="public-header">
        <Text strong>BotInsight</Text>
        <Space style={{ lineHeight: 'normal' }}>
          <Text ellipsis style={{ maxWidth: 160 }}>{user?.name}</Text>
          <LogoutButton />
        </Space>
      </Header>
      <Content className="public-content">
        <div className="page-header">
          <div>
            <Title level={2}>Проекты</Title>
            <Paragraph type="secondary">Выберите проект для просмотра аналитики.</Paragraph>
          </div>
          <Button type="primary" onClick={() => setEditing('new')}>Создать проект</Button>
        </div>

        <DataState loading={loading} error={error} isEmpty={!projects || projects.length === 0}>
          <Row gutter={[16, 16]}>
            {projects?.map((project) => (
              <Col xs={24} md={12} key={project.id} className="fade-in">
                <Card title={project.name}>
                  <Space orientation="vertical" size="middle">
                    <Paragraph>{project.description}</Paragraph>
                    <Space wrap>
                      <Button type="primary" onClick={() => navigate(`/projects/${project.id}/dashboard`)}>Открыть</Button>
                      <Button onClick={() => setEditing(project)}>Редактировать</Button>
                      <Popconfirm
                        title="Удалить проект со всеми его данными?"
                        okText="Удалить"
                        cancelText="Отмена"
                        onConfirm={() => handleDelete(project.id)}
                      >
                        <Button danger>Удалить</Button>
                      </Popconfirm>
                    </Space>
                  </Space>
                </Card>
              </Col>
            ))}
          </Row>
        </DataState>

        {editing && (
          <Modal
            title={editing === 'new' ? 'Новый проект' : 'Редактирование проекта'}
            open
            onCancel={() => setEditing(null)}
            footer={null}
          >
            <div className="modal-form">
              <CreateProjectForm project={editing === 'new' ? undefined : editing} onSaved={handleSaved} />
            </div>
          </Modal>
        )}
      </Content>
    </Layout>
  )
}

export default ProjectsPage
