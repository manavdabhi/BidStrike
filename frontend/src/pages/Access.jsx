import { useState } from 'react'
import { api } from '../lib/api.js'
import Button from '../components/Button.jsx'

const fieldClass = 'mt-1 block min-h-11 w-full rounded border border-field bg-ground px-3'
export function Input({ name, label, type = 'text', ...props }) {
  return (
    <label className="block">
      {label}
      <input required className={fieldClass} name={name} type={type} {...props} />
    </label>
  )
}
export function Select({ name, label, children, ...props }) {
  return (
    <label className="block">
      {label}
      <select aria-label={label} name={name} className={fieldClass} {...props}>
        {children}
      </select>
    </label>
  )
}
export function Form({ title, submit, action, children }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function handle(event) {
    event.preventDefault()
    const data = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      await action(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form onSubmit={handle} className="space-y-4 rounded-lg border border-line bg-panel p-6">
      <h2 className="display text-3xl">{title}</h2>
      {children}
      {error && (
        <p role="alert" className="text-bad">
          {error}
        </p>
      )}
      <Button type="submit" disabled={busy}>
        {busy ? 'Saving…' : submit}
      </Button>
    </form>
  )
}
export default function Access({ signedIn }) {
  const [register, setRegister] = useState(false)
  return (
    <main className="mx-auto max-w-md space-y-4 p-6">
      <h1 className="display text-4xl">BidStrike</h1>
      <Form
        key={register}
        title={register ? 'Create account' : 'Sign in'}
        submit={register ? 'Register' : 'Sign in'}
        action={async (data) => signedIn((await api(register ? 'register' : 'login', 'POST', data)).user)}
      >
        {register && (
          <>
            <Input name="full_name" label="Full name" maxLength={120} />
            <Select label="Role" name="role">
              <option value="player">Player</option>
              <option value="team_owner">Team owner</option>
              <option value="organizer">Organiser</option>
            </Select>
          </>
        )}
        <Input name="email" label="Email" type="email" autoComplete="username" />
        <Input
          name="password"
          label="Password"
          type="password"
          autoComplete={register ? 'new-password' : 'current-password'}
        />
      </Form>
      <button onClick={() => setRegister(!register)} className="underline">
        {register ? 'Use an existing account' : 'Create an account'}
      </button>
    </main>
  )
}
