import { Link } from 'react-router'
import Card from '../components/Card'

function NotFound() {
  return (
    <main className="mx-auto max-w-[1100px] px-4 py-6">
      <Card>
        <h2 className="mb-2 text-xl font-bold">Page not found</h2>
        <p className="mb-2">That address does not exist.</p>
        <Link to="/" className="font-bold text-[#1560c0]">
          Back to home
        </Link>
      </Card>
    </main>
  )
}

export default NotFound