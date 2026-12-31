import { useEffect, useRef, useState } from 'react'
import BaseSales from './BaseSales.jsx'
import SaleForm from '../components/SaleForm.jsx'
import Stage from '../components/Stage.jsx'
import TeamBudgets from '../components/TeamBudgets.jsx'
import UpNext from '../components/UpNext.jsx'
import { formatRupees } from '../lib/format.js'
import { flyBall, reducedMotion } from '../lib/motion.js'
import { useAuction } from '../state/useAuction.js'

const EMPTY = { teamId: '', price: '' }

// How long the result stays up before the next player walks on.
const SOLD_MS = 2000
const UNSOLD_MS = 1200

function LastResult({ result, onUndo }) {
  return (
    <div className="mt-2 flex min-h-8 flex-wrap items-center gap-x-3 text-sm text-muted">
      <p role="status">
        {result &&
          (result.team
            ? `${result.entry.player.full_name} sold to ${result.team.name} for ${formatRupees(result.price)}.`
            : `${result.entry.player.full_name} went unsold.`)}
      </p>
      {result && (
        <button
          type="button"
          onClick={onUndo}
          className="min-h-8 px-1 font-semibold text-[#7fb0ff] underline underline-offset-4 hover:text-ink"
        >
          Undo
        </button>
      )}
    </div>
  )
}

export default function Auction() {
  const { tournament, current, queue, teams, lastResult, revision, canUndo, user, busy, sell, pass, undo } =
    useAuction()
  const [savedDraft, saveDraft] = useState(null)
  const draft = savedDraft?.revision === revision ? savedDraft.value : EMPTY
  const setDraft = (value) => saveDraft({ revision, value })
  // The result on show. The sale is already recorded; this only holds the stage.
  const [verdict, setVerdict] = useState(null)
  const stage = useRef(null)

  useEffect(() => {
    if (!verdict) return
    // On small screens the form sits below the player, so bring the player back into view.
    if (stage.current.getBoundingClientRect().top < 0) {
      stage.current.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth' })
    }
    const timer = setTimeout(() => setVerdict(null), verdict.team ? SOLD_MS : UNSOLD_MS)
    return () => clearTimeout(timer)
  }, [verdict])

  const approved = teams.filter((team) => team.status === 'approved')
  const onStage = verdict?.entry ?? current
  const upNext = (verdict && current ? [current, ...queue] : queue).filter((entry) => entry.id !== onStage?.id)

  async function recordSale(team, price, button) {
    if (!(await sell(team, price))) return
    flyBall(button, document.querySelector(`[data-team="${team.id}"]`), 'var(--color-ink)')
    setVerdict({ entry: current, team, price })
    setDraft(EMPTY)
  }

  async function recordUnsold() {
    if (!(await pass())) return
    setVerdict({ entry: current })
    setDraft(EMPTY)
  }

  function undoLast() {
    setVerdict(null)
    setDraft(EMPTY)
    undo()
  }

  const last = user.role === 'organizer' && canUndo && <LastResult result={lastResult} onUndo={undoLast} />

  return (
    <div className="grid grow gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,28.5%)] lg:grid-rows-[1fr_auto]">
      <title>Auction | BidStrike</title>
      <section
        ref={stage}
        aria-label="Player up now"
        className="scroll-mt-4 flex flex-col overflow-hidden rounded-lg border border-line bg-panel/85"
      >
        {onStage ? (
          <>
            <Stage entry={onStage} result={verdict} />
            {user.role === 'organizer' && (
              <SaleForm
                key={onStage.id}
                entry={onStage}
                teams={approved}
                tournament={tournament}
                draft={draft}
                onDraft={setDraft}
                busy={busy || verdict != null}
                onSold={recordSale}
                onUnsold={recordUnsold}
              >
                {last}
              </SaleForm>
            )}
          </>
        ) : tournament.status === 'base_sales' ? (
          <BaseSales />
        ) : (
          <div className="flex grow animate-rise flex-col items-start justify-center gap-4 p-8 lg:p-14">
            <h1 className="display text-5xl leading-none font-extrabold uppercase lg:text-7xl">
              {tournament.status === 'registration' ? 'Registration open' : 'Auction complete'}
            </h1>
            <p className="text-lg text-muted">
              {tournament.status === 'registration'
                ? 'The organiser can start the auction after registration.'
                : 'The final budgets are on the overview.'}
            </p>
            {last}
          </div>
        )}
      </section>
      <UpNext queue={upNext} />
      <div className="lg:col-span-2">
        <TeamBudgets
          teams={approved}
          tournament={tournament}
          entry={onStage}
          draft={draft}
          soldTo={verdict?.team}
          busy={user.role !== 'organizer' || busy || verdict != null}
          onPick={(teamId) => setDraft({ ...draft, teamId })}
        />
      </div>
    </div>
  )
}
