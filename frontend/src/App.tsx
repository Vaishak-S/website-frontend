import { useEffect } from 'react'
import { Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { EnquireProvider } from './components/EnquireModal'
import Footer from './components/Footer'
import { ModelNav, SiteHeader } from './components/Header'
import Accessories from './pages/Accessories'
import BuildView from './pages/BuildView'
import Configurator from './pages/Configurator'
import InDetail from './pages/InDetail'
import Offers from './pages/Offers'
import Overview from './pages/Overview'
import RaceKit from './pages/RaceKit'
import Sound from './pages/Sound'

const BASE = '/motorcycles/sport/daytona-660'

function ScrollTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

function ModelLayout() {
  return (
    <>
      <ModelNav />
      <main id="page"><Outlet /></main>
      <Footer />
    </>
  )
}

function BareLayout() {
  return <main id="page"><Outlet /></main>
}

export default function App() {
  return (
    <EnquireProvider>
      <ScrollTop />
      <a href="#page" className="sr-only focus:not-sr-only">Skip to main content</a>
      <SiteHeader />
      <Routes>
        <Route path="/" element={<Navigate to={BASE} replace />} />
        <Route element={<ModelLayout />}>
          <Route path={BASE} element={<Overview />} />
          <Route path={`${BASE}/in-detail`} element={<InDetail />} />
          <Route path={`${BASE}/accessories`} element={<Accessories />} />
          <Route path={`${BASE}/race-kit`} element={<RaceKit />} />
          <Route path={`${BASE}/sound`} element={<Sound />} />
          <Route path={`${BASE}/offers`} element={<Offers />} />
          <Route path="/build/:code" element={<BuildView />} />
        </Route>
        <Route element={<BareLayout />}>
          <Route path="/configure/daytona-660" element={<Configurator />} />
        </Route>
        <Route path="*" element={<Navigate to={BASE} replace />} />
      </Routes>
    </EnquireProvider>
  )
}
