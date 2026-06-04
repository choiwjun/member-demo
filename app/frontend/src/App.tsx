// @file src/App.tsx
// Root router — SiteShell (segment pill SSO) + admin back-office

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './lib/AuthContext'

// Main shell (멤버십+자사몰 with segment pill SSO)
import { SiteShell } from './surfaces/SiteShell'

// Admin
import { AdminLayout } from './surfaces/admin/AdminLayout'
import { AdminDashboard } from './surfaces/admin/pages/AdminDashboard'
import { ApiLogsPage } from './surfaces/admin/pages/ApiLogsPage'
import { SignupQueuePage } from './surfaces/admin/pages/SignupQueuePage'
import { MembersPage } from './surfaces/admin/pages/MembersPage'
import { ChildrenPage } from './surfaces/admin/pages/ChildrenPage'
import { GradeHistoryPage } from './surfaces/admin/pages/GradeHistoryPage'
import { ContentsPage } from './surfaces/admin/pages/ContentsPage'
import { EventsAdminPage } from './surfaces/admin/pages/EventsAdminPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          {/* SiteShell — handles / + /membership/* + /godomall internally */}
          <Route path="/*" element={<SiteShell />} />

          {/* Admin back-office — separate from SiteShell */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route index               element={<AdminDashboard />} />
            <Route path="api-logs"     element={<ApiLogsPage />} />
            <Route path="signup-queue" element={<SignupQueuePage />} />
            <Route path="members"      element={<MembersPage />} />
            <Route path="children"     element={<ChildrenPage />} />
            <Route path="grade-history" element={<GradeHistoryPage />} />
            <Route path="contents"      element={<ContentsPage />} />
            <Route path="events"        element={<EventsAdminPage />} />
            <Route path="*"             element={<Navigate to="/admin" replace />} />
          </Route>
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}
