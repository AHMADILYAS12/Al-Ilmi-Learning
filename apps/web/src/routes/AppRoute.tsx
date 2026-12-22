import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "../pages/auth/ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Logout from "../pages/auth/Logout";


import AdminLayout from "../layouts/AdminLayout";
import AdminDashboard from "../pages/Admin/AdminDashboard";
import StudentListPage from "../pages/Admin/StudentListPage";
import TutorListPage from "../pages/Admin/TutorListPage";
import SchedulePage from "../pages/Admin/SchedulePage";
import AttendancePage from "../pages/Admin/AttendancePage";
import FinancePage from "../pages/Admin/FinancePage";
import ExpensesPage from "../pages/Admin/ExpensesPage";
import ReportsPage from "../pages/Admin/ReportsPage";
import SettingsPage from "../pages/Admin/SettingsPage";
import AuditLogPage from "../pages/Admin/AuditLogPage";
import { AdminNotificationsPage, StudentNotificationsPage, TutorNotificationsPage } from "../pages/NotificationsPage";
import RoleChatPage from "../pages/Chat/RoleChatPage";
import TutorLayout from "../pages/Tutor/TutorLayout";
import TutorDashboard from "../pages/Tutor/TutorDashboard";
import TutorSchedulePage from "../pages/Tutor/TutorSchedulePage";
import TutorAttendancePage from "../pages/Tutor/TutorAttendancePage";
import TutorNotesPage from "../pages/Tutor/TutorNotesPage";
import TutorGradesPage from "../pages/Tutor/TutorGradesPage";
import TutorSettingsPage from "../pages/Tutor/TutorSettingsPage";
import StudentLayout from "../pages/Siswa/StudentLayout";
import StudentDashboard from "../pages/Siswa/StudentDashboard";
import StudentSchedulePage from "../pages/Siswa/StudentSchedulePage";
import StudentNotesPage from "../pages/Siswa/StudentNotesPage";
import StudentGradesPage from "../pages/Siswa/StudentGradesPage";
import StudentPaymentsPage from "../pages/Siswa/StudentPaymentsPage";
import StudentSettingsPage from "../pages/Siswa/StudentSettingsPage";
import StudentProfileSetupPage from "../pages/Siswa/StudentProfileSetupPage";


import PublicLayout from "../layouts/PublicLayout";
import PublicRoute from "./PublicRoute";

const AppRoute = () => {
  return (
    <Routes>
      {/* auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/logout" element={<Logout />} />


      {/* admin */}
      <Route element={<ProtectedRoute allow={['admin']} />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="siswa">
            <Route index element={<StudentListPage />} />
            <Route path="absensi" element={<AttendancePage />} />
          </Route>
          <Route path="tutor" element={<TutorListPage />} />
          <Route path="jadwal" element={<SchedulePage />} />
          <Route path="absensi" element={<Navigate to="/admin/siswa/absensi" replace />} />
          <Route path="keuangan">
            <Route index element={<FinancePage />} />
            <Route path="pengeluaran" element={<ExpensesPage />} />
            <Route path="laporan" element={<ReportsPage />} />
          </Route>
          <Route path="laporan" element={<Navigate to="/admin/keuangan/laporan" replace />} />
          <Route path="pengaturan" element={<SettingsPage />} />
          <Route path="log-aktivitas" element={<AuditLogPage />} />
          <Route path="pesan" element={<RoleChatPage role="admin" />} />
          <Route path="notifikasi" element={<AdminNotificationsPage />} />
          <Route path="*" element={<AdminDashboard />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allow={['tutor']} />}>
        <Route path="/tutor" element={<TutorLayout />}>
          <Route index element={<TutorDashboard />} />
          <Route path="jadwal" element={<TutorSchedulePage />} />
          <Route path="absensi" element={<TutorAttendancePage />} />
          <Route path="catatan" element={<TutorNotesPage />} />
          <Route path="nilai" element={<TutorGradesPage />} />
          <Route path="pengaturan" element={<TutorSettingsPage />} />
          <Route path="pesan" element={<RoleChatPage role="tutor" />} />
          <Route path="notifikasi" element={<TutorNotificationsPage />} />
          <Route path="*" element={<TutorDashboard />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute allow={['siswa']} />}>
        <Route path="/siswa" element={<StudentLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="jadwal" element={<StudentSchedulePage />} />
          <Route path="catatan" element={<StudentNotesPage />} />
          <Route path="nilai" element={<StudentGradesPage />} />
          <Route path="pembayaran" element={<StudentPaymentsPage />} />
          <Route path="pengaturan" element={<StudentSettingsPage />} />
          <Route path="lengkapi-biodata" element={<StudentProfileSetupPage />} />
          <Route path="pesan" element={<RoleChatPage role="siswa" />} />
          <Route path="notifikasi" element={<StudentNotificationsPage />} />
          <Route path="*" element={<StudentDashboard />} />
        </Route>
      </Route>

      {/* public */}
      <Route path="/*" element={<PublicLayout />}>
        <Route path="*" element={<PublicRoute />} />
      </Route>
    </Routes>
  );
};

export default AppRoute;

