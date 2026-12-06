import { Button, Result, Spin } from 'antd'
import { Navigate, Outlet, Route, Routes } from 'react-router-dom'
import './App.css'
import { useAuth } from '../features/auth/auth-context'
import ProjectLayout from './layouts/ProjectLayout'
import BacklogPage from '../pages/BacklogPage'
import CreateProjectPage from '../pages/CreateProjectPage'
import DashboardPage from '../pages/DashboardPage'
import FallbacksPage from '../pages/FallbacksPage'
import ImportPage from '../pages/ImportPage'
import LoginPage from '../pages/LoginPage'
import ProjectsPage from '../pages/ProjectsPage'
import RegisterPage from '../pages/RegisterPage'
import RequestsPage from '../pages/RequestsPage'
import ScenariosPage from '../pages/ScenariosPage'

function App() {
  const { user, status } = useAuth()

  if (status === 'checking') {
    return <div className="form-content"><Spin size="large" aria-label="Проверяем сеанс" /></div>
  }

  if (status === 'unavailable') {
    return (
      <div className="form-content">
        <Result
          status="error"
          title="Не удалось проверить сеанс"
          extra={<Button onClick={() => window.location.reload()}>Повторить</Button>}
        />
      </div>
    )
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to="/projects" replace />} />
      <Route element={user ? <Navigate to="/projects" replace /> : <Outlet />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={user ? <Outlet /> : <Navigate to="/login" replace />}>
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/new" element={<CreateProjectPage />} />
        <Route path="/projects/:projectId" element={<ProjectLayout />}>
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="requests" element={<RequestsPage />} />
          <Route path="fallbacks" element={<FallbacksPage />} />
          <Route path="scenarios" element={<ScenariosPage />} />
          <Route path="import" element={<ImportPage />} />
          <Route path="backlog" element={<BacklogPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/projects" replace />} />
    </Routes>
  )
}

export default App
