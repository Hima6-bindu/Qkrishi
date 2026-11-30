import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/layout/Layout';
import Dashboard from './pages/Dashboard';
import ProblemCatalogue from './pages/ProblemCatalogue';
import ProblemWorkspace from './pages/ProblemWorkspace';
import SignIn from './pages/SignIn';
import SignUp from './pages/SignUp';
import Billing from './pages/Billing';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { SubscriptionProvider } from './contexts/SubscriptionContext';
import { AuthProvider, useAuth } from './contexts/AuthContext';

function RootRedirect() {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) {
    return null;
  }
  return isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/signin" replace />;
}

function App() {
  return (
    <AuthProvider>
      <SubscriptionProvider>
        <Router>
          <Routes>
            {/* Root Route */}
            <Route path="/" element={<RootRedirect />} />
            
            {/* Public Auth Routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            
            {/* Protected Billing Route */}
            <Route 
              path="/billing" 
              element={
                <ProtectedRoute>
                  <Billing />
                </ProtectedRoute>
              } 
            />
            
            {/* Protected Application Routes */}
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <Layout />
                </ProtectedRoute>
              }
            >
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="problems" element={<ProblemCatalogue />} />
              <Route path="problems/:problemId" element={<ProblemWorkspace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Route>
          </Routes>
        </Router>
      </SubscriptionProvider>
    </AuthProvider>
  );
}

export default App;
