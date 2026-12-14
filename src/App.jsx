import { BrowserRouter } from 'react-router'
import ScrollToTop from './components/navigation/ScrollToTop'
import AuthProvider from './context/AuthProvider'
import ToastProvider from './context/ToastProvider'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <ScrollToTop />
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  )
}
