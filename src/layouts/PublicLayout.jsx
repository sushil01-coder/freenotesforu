import { Suspense } from 'react'
import { Outlet, useLocation } from 'react-router'
import PageLoader from '../components/common/PageLoader'
import Footer from '../components/navigation/Footer'
import Navbar from '../components/navigation/Navbar'
import SampleDataBanner from '../components/common/SampleDataBanner'
import ScrollProgress from '../components/navigation/ScrollProgress'

/** Frame for every public page: navbar on top, footer at the bottom. */
export default function PublicLayout() {
  const { pathname } = useLocation()

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only z-[70] rounded-lg bg-white px-4 py-2 font-semibold text-primary shadow-card focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <ScrollProgress />
      <SampleDataBanner />
      <Navbar />
      <main id="main-content" className="flex-1">
        <div key={pathname} className="animate-fade-in">
          <Suspense fallback={<PageLoader />}>
            <Outlet />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  )
}
