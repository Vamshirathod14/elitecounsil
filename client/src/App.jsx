import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.jsx';
import { Loading } from './components/ui.jsx';
import { AdminShell, StudentShell } from './components/Layout.jsx';
import Login from './pages/Login.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import TestList from './pages/admin/TestList.jsx';
import TestBuilder from './pages/admin/TestBuilder.jsx';
import AdminResults from './pages/admin/Results.jsx';
import Students from './pages/admin/Students.jsx';
import StudentDashboard from './pages/student/StudentDashboard.jsx';
import ExamInstructions from './pages/student/ExamInstructions.jsx';
import Exam from './pages/student/Exam.jsx';
import Result from './pages/student/Result.jsx';
import History from './pages/student/History.jsx';

function Guard({ role, children }) {
  const { user, loading } = useAuth();
  if (loading) return <Loading label="Verifying session…" className="min-h-screen" />;
  if (!user) return <Navigate to={`/login?portal=${role}`} replace />;
  if (user.role !== role) return <Navigate to={user.role === 'admin' ? '/admin' : '/student'} replace />;
  return children;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          <Route path="/login" element={<Login />} />

          <Route
            path="/admin"
            element={<Guard role="admin"><AdminShell /></Guard>}
          >
            <Route index element={<AdminDashboard />} />
            <Route path="tests" element={<TestList />} />
            <Route path="tests/:id/edit" element={<TestBuilder />} />
            <Route path="students" element={<Students />} />
            <Route path="results" element={<AdminResults />} />
          </Route>

          <Route
            path="/student"
            element={<Guard role="student"><StudentShell /></Guard>}
          >
            <Route index element={<StudentDashboard />} />
            <Route path="history" element={<History />} />
            <Route path="start/:testId" element={<ExamInstructions />} />
            <Route path="result/:attemptId" element={<Result />} />
          </Route>

          {/* Exam runs full-screen outside the standard portal shell */}
          <Route
            path="/student/exam/:attemptId"
            element={<Guard role="student"><Exam /></Guard>}
          />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
