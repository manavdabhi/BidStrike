import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router'
import { AuctionContext } from './useAuction.js'
import { api } from '../lib/api.js'
import Access from '../pages/Access.jsx'
import Lobby from '../pages/Lobby.jsx'

function Room({ user, id, children, leave, signOut }) {
  const [state, setState] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const path = 'tournaments/' + id
  const refresh = useCallback(async () => {
    const next = await api(path + '/auction')
    setState((old) => (old && old.revision > next.revision ? old : next))
  }, [path])
  useEffect(() => {
    let active = true
    let timer
    async function poll() {
      try {
        await refresh()
      } catch (e) {
        if (active) setError(e.message || 'Connection lost.')
      }
      if (active) timer = setTimeout(poll, 3000)
    }
    poll()
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [refresh])
  async function change(url, method, body) {
    setBusy(true)
    setError('')
    try {
      const next = await api(url, method, body)
      setState((old) => (old && old.revision > next.revision ? old : next))
      return true
    } catch (e) {
      setError(e.message)
      await refresh().catch(() => {})
      return false
    } finally {
      setBusy(false)
    }
  }
  const mutate = (verb, body = {}) =>
    change(path + '/auction/' + verb, 'POST', { revision: state.revision, ...body })
  return (
    <>
      {error && (
        <div className="p-3 text-center text-bad" role="alert">
          {error}{' '}
          <button
            className="underline"
            onClick={() =>
              refresh()
                .then(() => setError(''))
                .catch((e) => setError(e.message))
            }
          >
            Reconnect
          </button>
        </div>
      )}
      {state ? (
        <AuctionContext
          value={{
            ...state,
            user,
            busy,
            leave,
            signOut,
            mutate,
            change,
            path,
            strikes: state.revision,
            sell: (team, price) => mutate('sell', { team_id: team.id, price, entry_id: state.current.id }),
            pass: () => mutate('unsold', { entry_id: state.current.id }),
            undo: () => mutate('undo'),
          }}
        >
          {children}
        </AuctionContext>
      ) : (
        <main className="p-6">
          <p role="status">Loading auction…</p>
          <button onClick={leave}>Back to tournaments</button>
        </main>
      )}
    </>
  )
}
export default function AuctionProvider({ children }) {
  const [user, setUser] = useState(undefined)
  const [id, setId] = useState(() => sessionStorage.getItem('tournament'))
  const [error, setError] = useState('')
  const navigate = useNavigate()
  useEffect(() => {
    const expired = () => { sessionStorage.removeItem('tournament'); setId(null); setUser(null) }
    window.addEventListener('session-expired', expired)
    api('me')
      .then((r) => setUser(r.user))
      .catch((e) => setError(e.message))
    return () => window.removeEventListener('session-expired', expired)
  }, [])
  function leave() {
    sessionStorage.removeItem('tournament')
    setId(null)
    navigate('/')
  }
  async function signOut() {
    try {
      await api('logout', 'POST')
      leave()
      setUser(null)
    } catch (e) {
      setError(e.message)
    }
  }
  if (error)
    return (
      <main className="p-6" role="alert">
        {error} <button onClick={() => location.reload()}>Retry</button>
      </main>
    )
  if (user === undefined) return <p role="status">Loading account…</p>
  if (!user)
    return (
      <Access
        signedIn={(u) => {
          leave()
          setUser(u)
        }}
      />
    )
  if (!id)
    return (
      <Lobby
        user={user}
        signOut={signOut}
        enter={(value) => {
          sessionStorage.setItem('tournament', value)
          setId(value)
          navigate('/')
        }}
      />
    )
  return (
    <Room key={id} id={id} user={user} leave={leave} signOut={signOut}>
      {children}
    </Room>
  )
}
