import PageHeader from '../components/PageHeader.jsx'

export default function ComingSoon({ title, plan }) {
  return (
    <PageHeader title={title}>
      Not built yet. Planned: {plan}
    </PageHeader>
  )
}
