import Button from '../../components/common/Button'
import Container from '../../components/common/Container'
import { Home, Search } from 'lucide-react'

/** Shown for any address that does not exist. */
export default function NotFound() {
  return (
    <Container className="py-20 text-center sm:py-28">
      <p className="text-gradient font-display text-8xl font-extrabold sm:text-9xl">404</p>
      <h1 className="mt-4 font-display text-3xl font-bold text-navy">This page could not be found</h1>
      <p className="mx-auto mt-3 max-w-md text-body">
        The link may be broken or the page may have moved. Try searching for what you need or head back to the homepage.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button to="/" leftIcon={Home}>
          Back to home
        </Button>
        <Button to="/search" variant="secondary" leftIcon={Search}>
          Search resources
        </Button>
      </div>
    </Container>
  )
}
