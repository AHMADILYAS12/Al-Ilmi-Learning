import { Routes, Route } from "react-router-dom";
import ProtectedRoute from "../pages/auth/ProtectedRoute";

import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";

import AdminLayout from "../layouts/AdminLayout";
import AdminRoute from "./AdminRoute";

import PublicLayout from "../layouts/PublicLayout";
import PublicRoute from "./PublicRoute";

const AppRoute = () => {
  return (
    <Routes>
      {/* auth */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      {/* admin */}
      <Route element={<ProtectedRoute allowRoles={["ADMIN"]} />}>
        <Route path="/admin/*" element={<AdminLayout />}>
          <Route path="*" element={<AdminRoute />} />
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
