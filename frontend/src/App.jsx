import { Route, Routes } from 'react-router'
import Layout from './components/Layout.jsx'
import Auction from './pages/Auction.jsx'
import Participants from './pages/Participants.jsx'
import Components from './pages/Components.jsx'
import NotFound from './pages/NotFound.jsx'
import Overview from './pages/Overview.jsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Overview />} />
        <Route path="auction" element={<Auction />} />
        <Route path="players" element={<Participants page="players" />} />
        <Route path="teams" element={<Participants page="teams" />} />
        <Route path="approvals" element={<Participants page="approvals" />} />
        <Route path="tournament" element={<Participants page="tournament" />} />
        <Route path="components" element={<Components />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
