import { Route, Routes } from "react-router-dom";
import { lazy, Suspense } from "react";

import { SettingsProvider } from "./Context/SettingsContext.jsx";
import ProtectedRoute from "./Components/ProtectedRoute.jsx";

import "./App.css";

const HomePage = lazy(() => import("./Pages/home-page.jsx"));
const Dashboard = lazy(() => import("./Pages/dashboard.jsx"));
const StudentList = lazy(() => import("./Pages/student-list.jsx"));
const Course = lazy(() => import("./Pages/Course.jsx"));
const Payments = lazy(() => import("./Pages/Payments.jsx"));
const Settings = lazy(() => import("./Pages/Settings.jsx"));
const SignIn = lazy(() => import("./Pages/Sign-In.jsx"));
const SignUp = lazy(() => import("./Pages/Sign-up.jsx"));

function App() {

  return (

    <SettingsProvider>

      <Suspense fallback={<div>Loading...</div>}>

        <Routes>

          {/* Public Routes */}

          <Route path="/" element={<SignIn />} />

          <Route path="/signup" element={<SignUp />} />

          {/* Protected Routes */}

          <Route element={<ProtectedRoute />}>

            <Route path="/dashboard" element={<HomePage />}>

              <Route index element={<Dashboard />} />

              <Route path="students" element={<StudentList />} />

              <Route path="course" element={<Course />} />

              <Route path="payments" element={<Payments />} />

              <Route path="settings" element={<Settings />} />

            </Route>

          </Route>

          <Route
            path="*"
            element={<div>404 - Page Not Found</div>}
          />

        </Routes>

      </Suspense>

    </SettingsProvider>

  );

}

export default App;