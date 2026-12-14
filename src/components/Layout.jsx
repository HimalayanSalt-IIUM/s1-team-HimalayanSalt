import { Suspense } from 'react'
import { Outlet } from 'react-router'
import Header from './Header.jsx'
import Footer from './Footer.jsx'
import { Loading } from './Status.jsx'

// Layout provides a consistent structure for all CampusEats pages.
// The Header and Footer remain visible when users navigate between pages.
// WEEK 8 B1: Suspense supports lazy-loaded pages.
export default function Layout() {
  return (
    <>
      {/* Display the navigation header on every page. */}
      <Header />

      {/* Display the currently selected page inside the main area. */}
      <main className="container">

        {/* WEEK 8: Show a loading component while
            a lazy-loaded page is being downloaded. */}
        <Suspense fallback={<Loading />}>
          <Outlet />
        </Suspense>

      </main>

      {/* Display the footer on every page. */}
      <Footer />
    </>
  )
}