import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Auction from './pages/Auction.jsx'
import ComingSoon from './pages/ComingSoon.jsx'
import Components from './pages/Components.jsx'
import NotFound from './pages/NotFound.jsx'
import Overview from './pages/Overview.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="auction" element={<Auction />} />
        <Route
          path="players"
          element={<ComingSoon title="Players" plan="The full player pool, with filters and each player's stats." />}
        />
        <Route
          path="teams"
          element={<ComingSoon title="Teams" plan="Each team's squad, spending and remaining budget." />}
        />
        <Route
          path="approvals"
          element={<ComingSoon title="Approvals" plan="Team registrations waiting for the organiser to accept or reject." />}
        />
        <Route
          path="tournament"
          element={<ComingSoon title="Tournament" plan="Number of teams, team budget and maximum players per team." />}
        />
        <Route path="components" element={<Components />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
