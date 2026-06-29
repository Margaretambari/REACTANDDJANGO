
import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute, RoleProtectedRoute } from './components/ProtectedRoute';

// Auth Pages
import Home from './pages/Home';
import Login from './pages/login_new';

// Student Pages
import { StudentCatalog, StudentLoans, StudentReservations, StudentFines } from './pages/Student/StudentPages';

// Librarian Pages
import { LibrarianDashboard, LibrarianInventory, LibrarianLoans, LibrarianFines, LibrarianReservations, LibrarianPatrons, LibrarianLogs, LibrarianFineSettings, LibrarianDepartments } from './pages/Librarian/LibrarianPages';
import { AppLayout } from "./components/Layout";

import { UserManagement } from './pages/UserManagement';
import { useAuth } from './hooks/useAuth';

const HeadLibrarianRoute = ({ children }) => {
    const { user } = useAuth();
    const isHeadLibrarian = user?.role === 'LIBRARIAN' && !user?.department;
    
    if (!isHeadLibrarian) {
        return <Navigate to="/librarian/dashboard" replace />;
    }
    return children;
};

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        
          
          <Route path="/login" element={<Login />} />
      
        
          <Route element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
          <Route index path="/" element={<Home />} />


        {/* Student/Teacher Portal */}
        <Route path="/student/catalog"
          element={
              <RoleProtectedRoute allowedRoles={['STUDENT', 'TEACHER']}>
                <StudentCatalog />
              </RoleProtectedRoute>
          }
        />
        <Route path="/student/loans"
          element={
              <RoleProtectedRoute allowedRoles={['STUDENT', 'TEACHER']}>
                <StudentLoans />
              </RoleProtectedRoute>
          }
        />
        <Route path="/student/reservations"
          element={
              <RoleProtectedRoute allowedRoles={['STUDENT', 'TEACHER']}>
                <StudentReservations />
              </RoleProtectedRoute>
          }
        />
        <Route path="/student/fines"
          element={
              <RoleProtectedRoute allowedRoles={['STUDENT', 'TEACHER']}>
                <StudentFines />
              </RoleProtectedRoute>
          }
        />

        <Route path="/librarian/user-management" element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <HeadLibrarianRoute>
                <UserManagement />
              </HeadLibrarianRoute>
            </RoleProtectedRoute>
          } 
        />

        <Route path="/librarian/departments" element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <HeadLibrarianRoute>
                <LibrarianDepartments />
              </HeadLibrarianRoute>
            </RoleProtectedRoute>
          } 
        />

        {/* Librarian Dashboard */}
        <Route path="/librarian/dashboard"
          element={
              <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
                <LibrarianDashboard />
              </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/inventory"
          element={
              <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
                <LibrarianInventory />
              </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/loans"
          element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianLoans />
            </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/fines"
          element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianFines />
            </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/reservations"
          element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianReservations />
            </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/patrons"
          element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianPatrons />
            </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/logs"
          element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <LibrarianLogs />
            </RoleProtectedRoute>
          }
        />
        <Route path="/librarian/fine-settings" element={
            <RoleProtectedRoute allowedRoles={['LIBRARIAN']}>
              <HeadLibrarianRoute>
                <LibrarianFineSettings />
              </HeadLibrarianRoute>
            </RoleProtectedRoute>
          } />
        </Route>

        {/* Catch-all redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App