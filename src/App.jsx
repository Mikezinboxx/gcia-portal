import { Routes, Route } from 'react-router-dom'
import AdminProtectedRoute from './components/AdminProtectedRoute'
import AdminLayout from './components/AdminLayout'
import AdminLogin from './pages/admin/AdminLogin'
import AdminOverview from './pages/admin/AdminOverview'
import RulesBrowser from './pages/admin/RulesBrowser'
import RuleDetail from './pages/admin/RuleDetail'
import ChangeLog from './pages/admin/ChangeLog'
import AuditTrail from './pages/admin/AuditTrail'
import TestRunner from './pages/admin/TestRunner'
import DatabaseStats from './pages/admin/DatabaseStats'
import PortalApp from './PortalApp'

export default function App() {
  return (
    <Routes>
      {/* ═══ EXISTING DEVELOPER PORTAL ═══ */}
      <Route path="/*" element={<PortalApp />} />

      {/* ═══ ADMIN DASHBOARD ═══ */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <AdminProtectedRoute>
            <AdminLayout />
          </AdminProtectedRoute>
        }
      >
        <Route index element={<AdminOverview />} />
        <Route path="rules" element={<RulesBrowser />} />
        <Route path="rules/:ruleId" element={<RuleDetail />} />
        <Route path="changes" element={<ChangeLog />} />
        <Route path="audit" element={<AuditTrail />} />
        <Route path="test" element={<TestRunner />} />
        <Route path="database" element={<DatabaseStats />} />
      </Route>
    </Routes>
  )
}
