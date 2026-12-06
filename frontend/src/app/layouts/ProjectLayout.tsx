import { Button, Layout, Menu, Result, Space, Spin, Typography } from 'antd'
import { Outlet, useLocation, useNavigate, useParams } from 'react-router-dom'
import { fetchProject } from '../../entities/project/model'
import LogoutButton from '../../features/auth/LogoutButton'
import { useRequest } from '../../shared/lib/useRequest'

const { Sider, Content, Header } = Layout
const { Text, Title } = Typography

const menuItems = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'requests', label: 'Обращения' },
  { key: 'fallbacks', label: 'Fallback' },
  { key: 'scenarios', label: 'Сценарии' },
  { key: 'import', label: 'Импорт' },
  { key: 'backlog', label: 'Backlog' },
]

function ProjectLayout() {
  const navigate = useNavigate()
  const location = useLocation()
  const { projectId = '' } = useParams()
  const { data: project, error, loading, reload } = useRequest(fetchProject, projectId)

  if (loading) {
    return <div className="form-content"><Spin size="large" aria-label="Загружаем проект" /></div>
  }
  if (!project) {
    return (
      <Result status="error" title="Не удалось открыть проект" subTitle={error}
        extra={<Space><Button onClick={() => navigate('/projects')}>Проекты</Button>
          <Button onClick={reload}>Повторить</Button></Space>} />
    )
  }

  const currentSection = location.pathname.split('/').at(-1) || 'dashboard'

  return (
    <Layout className="app-shell">
      <Sider width={200} breakpoint="md" collapsedWidth={0}>
        <Title level={4} className="logo">BotInsight</Title>
        <Menu
          theme="dark"
          mode="inline"
          items={menuItems}
          selectedKeys={[currentSection]}
          onClick={({ key }) => navigate(`/projects/${projectId}/${key}`)}
        />
      </Sider>

      <Layout>
        <Header className="app-header">
          <Text strong>BotInsight / {project.name}</Text>
          <Space>
            <Button onClick={() => navigate('/projects')}>Проекты</Button>
            <LogoutButton />
          </Space>
        </Header>

        <Content className="app-content">
          <Outlet key={projectId} />
        </Content>
      </Layout>
    </Layout>
  )
}

export default ProjectLayout
