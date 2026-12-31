import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import PageHeader from '../components/PageHeader.jsx'

export default function NotFound() {
  return (
    <>
      <PageHeader title="Page not found">Check the address, or go back to the overview.</PageHeader>
      <Button as={Link} to="/">
        Go to overview
      </Button>
    </>
  )
}
