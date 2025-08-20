console.log('=== APP.TSX LOADING START ===');
console.log('Current location:', window.location.href);
console.log('Base URL:', import.meta.env.BASE_URL);
console.log('Mode:', import.meta.env.MODE);
console.log('Dev:', import.meta.env.DEV);

import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { AuthProvider } from "./contexts/AuthContext"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { RoleBasedLayout } from "./components/RoleBasedLayout"
import { DevAccountSwitcher } from "./components/DevAccountSwitcher"
import { BlankPage } from "./pages/BlankPage"
import { Dashboard } from "./pages/Dashboard"
import { Projects } from "./pages/Projects"
import { CreateProject } from "./pages/CreateProject"
import { ProjectDetail } from "./pages/ProjectDetail"
import { DesignDashboard } from "./pages/DesignDashboard"
import { ConstructionDashboard } from "./pages/ConstructionDashboard"
import { QualityDashboard } from "./pages/QualityDashboard"
import { SalesDashboard } from "./pages/SalesDashboard"
import { TeamDashboard } from "./pages/TeamDashboard"
import { SettingsDashboard } from "./pages/SettingsDashboard"
import { AdminDashboard } from "./pages/AdminDashboard"
import { TasksDashboard } from "./pages/TasksDashboard"
import { CalendarDashboard } from "./pages/CalendarDashboard"

console.log('=== APP.TSX IMPORTS COMPLETED ===');

function App() {
  console.log('=== APP COMPONENT RENDERING ===');
  
  return (
  <AuthProvider>
    <ThemeProvider defaultTheme="system" storageKey="vite-ui-theme">
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/" element={<ProtectedRoute> <RoleBasedLayout /> </ProtectedRoute>}>
            <Route index element={<Dashboard />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="projects" element={<Projects />} />
            <Route path="projects/new" element={<CreateProject />} />
            <Route path="projects/:id" element={<ProjectDetail />} />
            <Route path="tasks" element={<TasksDashboard />} />
            <Route path="calendar" element={<CalendarDashboard />} />
            <Route path="design" element={<DesignDashboard />} />
            <Route path="construction" element={<ConstructionDashboard />} />
            <Route path="quality" element={<QualityDashboard />} />
            <Route path="sales" element={<SalesDashboard />} />
            <Route path="team" element={<TeamDashboard />} />
            <Route path="admin" element={<AdminDashboard />} />
            <Route path="settings" element={<SettingsDashboard />} />
          </Route>
          <Route path="*" element={<BlankPage />} />
        </Routes>
        <DevAccountSwitcher />
      </Router>
      <Toaster />
    </ThemeProvider>
  </AuthProvider>
  )
}

console.log('=== APP.TSX EXPORT ===');

export default App