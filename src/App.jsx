import { BrowserRouter } from 'react-router'
import ScrollToTop from './components/navigation/ScrollToTop'
import ToastProvider from './context/ToastProvider'
import AppRoutes from './routes/AppRoutes'

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <ScrollToTop />
        <AppRoutes />
      </ToastProvider>
    </BrowserRouter>
  )
}
