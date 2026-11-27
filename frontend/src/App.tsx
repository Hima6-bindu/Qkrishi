import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Dashboard from './pages/Dashboard'
import ProblemCatalogue from './pages/ProblemCatalogue'
import ProblemWorkspace from './pages/ProblemWorkspace'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Billing from './pages/Billing'
import ProtectedRoute from './components/auth/ProtectedRoute'
import { SubscriptionProvider } from './contexts/SubscriptionContext'

function App() {
  // Check if user is authenticated
  const isAuthenticated = localStorage.getItem('is_authenticated') === 'true';

  return (
    <SubscriptionProvider>
      <Router>
        <Routes>
          {/* Root - Redirect based on auth status */}
          <Route 
            path="/" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <Navigate to="/signin" replace />
            } 
          />
          
          {/* Public Auth Routes */}
          <Route path="/signin" element={<SignIn />} />
          <Route path="/signup" element={<SignUp />} />
          
          {/* Billing Page - Protected */}
          <Route 
            path="/billing" 
            element={
              <ProtectedRoute>
                <Billing />
              </ProtectedRoute>
            } 
          />
          
          {/* Protected Routes - Require Authentication */}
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
          </Route>
        </Routes>
      </Router>
    </SubscriptionProvider>
  )
}

export default App
