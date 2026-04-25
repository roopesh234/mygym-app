import { useCallback, useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useAuth } from '../hooks/useAuth'
import {
  addWeightEntry,
  fetchWeightEntries,
  removeWeightEntry,
  updateWeightEntry,
  type WeightEntry,
} from '../lib/weightApi'

type ChartPoint = { label: string; weightKg: number; loggedAt: string }

function IconPencil() {
  return (
    <svg
      className="weight-action-icon"
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z"
      />
    </svg>
  )
}

function IconTrash() {
  return (
    <svg
      className="weight-action-icon"
      viewBox="0 0 24 24"
      width={18}
      height={18}
      aria-hidden
    >
      <path
        fill="currentColor"
        d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"
      />
    </svg>
  )
}

function toDateTimeLocalValue(iso: string) {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) {
    return ''
  }
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export function WeightPage() {
  const { token } = useAuth()
  const [entries, setEntries] = useState<WeightEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [weight, setWeight] = useState('')
  const [loggedAtLocal, setLoggedAtLocal] = useState(() =>
    toDateTimeLocalValue(new Date().toISOString())
  )
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editWeight, setEditWeight] = useState('')
  const [editLoggedAt, setEditLoggedAt] = useState('')
  const [editNote, setEditNote] = useState('')
  const [editSaving, setEditSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!token) {
      setLoading(false)
      return
    }
    setError(null)
    setLoading(true)
    try {
      const res = await fetchWeightEntries(token)
      setEntries(res.entries)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load weight data')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    void load()
  }, [load])

  const sortedDesc = useMemo(
    () =>
      [...entries].sort(
        (a, b) =>
          new Date(b.loggedAt).getTime() - new Date(a.loggedAt).getTime()
      ),
    [entries]
  )

  const chartData = useMemo((): ChartPoint[] => {
    return [...entries]
      .sort(
        (a, b) =>
          new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
      )
      .map((e) => {
        const d = new Date(e.loggedAt)
        return {
          label: d.toLocaleDateString(undefined, {
            month: 'short',
            day: 'numeric',
          }),
          weightKg: Number(e.weightKg),
          loggedAt: e.loggedAt,
        }
      })
  }, [entries])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    if (!token) {
      return
    }
    const w = Number(weight)
    if (Number.isNaN(w) || w < 20 || w > 400) {
      setError('Enter a weight between 20 and 400 kg')
      return
    }
    const iso = new Date(loggedAtLocal)
    if (Number.isNaN(iso.getTime())) {
      setError('Invalid date / time')
      return
    }
    setSaving(true)
    setError(null)
    try {
      const res = await addWeightEntry(token, {
        weightKg: w,
        loggedAt: iso.toISOString(),
        note: note.trim() || undefined,
      })
      setEntries((prev) => [...prev, res.entry].sort(
        (a, b) =>
          new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
      ))
      setWeight('')
      setNote('')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  function startEdit(entry: WeightEntry) {
    setEditingId(entry.id)
    setEditWeight(String(entry.weightKg))
    setEditLoggedAt(toDateTimeLocalValue(entry.loggedAt))
    setEditNote(entry.note ?? '')
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit(e: FormEvent) {
    e.preventDefault()
    if (!token || !editingId) {
      return
    }
    const w = Number(editWeight)
    if (Number.isNaN(w) || w < 20 || w > 400) {
      setError('Edit: weight must be 20–400 kg')
      return
    }
    const iso = new Date(editLoggedAt)
    if (Number.isNaN(iso.getTime())) {
      setError('Edit: invalid date / time')
      return
    }
    setEditSaving(true)
    setError(null)
    try {
      const { entry } = await updateWeightEntry(token, editingId, {
        weightKg: w,
        loggedAt: iso.toISOString(),
        note: editNote,
      })
      setEntries((prev) => {
        const next = prev.map((row) => (row.id === entry.id ? entry : row))
        return next.sort(
          (a, b) =>
            new Date(a.loggedAt).getTime() - new Date(b.loggedAt).getTime()
        )
      })
      setEditingId(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed')
    } finally {
      setEditSaving(false)
    }
  }

  async function onDeleteEntry(entry: WeightEntry) {
    if (!token) {
      return
    }
    if (!window.confirm('Remove this weight entry? This cannot be undone.')) {
      return
    }
    setDeletingId(entry.id)
    setError(null)
    try {
      await removeWeightEntry(token, entry.id)
      setEntries((prev) => prev.filter((e) => e.id !== entry.id))
      if (editingId === entry.id) {
        setEditingId(null)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Delete failed')
    } finally {
      setDeletingId(null)
    }
  }

  return (
    <div className="page weight-page">
      <div className="section-head">
        <span className="icon">⚖️</span>
        <h2>Weight tracking</h2>
        <div className="line" />
      </div>
      <p className="weight-lead">
        Log your weight over time. Data is stored per account and shown in the
        chart below.
      </p>
      {error ? (
        <p className="weight-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="grid-2">
        <div className="card card-accent">
          <div className="card-title-row">
            <span>➕</span> Add entry
          </div>
          <form onSubmit={onSubmit}>
            <div className="field">
              <label htmlFor="w-kg">Weight (kg)</label>
              <div className="input-wrap">
                <input
                  id="w-kg"
                  type="number"
                  min={20}
                  max={400}
                  step={0.1}
                  value={weight}
                  onChange={(ev) => setWeight(ev.target.value)}
                  placeholder="e.g. 72.5"
                />
                <span className="unit">kg</span>
              </div>
            </div>
            <div className="field">
              <label htmlFor="w-when">Date &amp; time</label>
              <input
                id="w-when"
                type="datetime-local"
                value={loggedAtLocal}
                onChange={(ev) => setLoggedAtLocal(ev.target.value)}
                className="input-datetime"
              />
            </div>
            <div className="field">
              <label htmlFor="w-note">Note (optional)</label>
              <input
                id="w-note"
                type="text"
                maxLength={500}
                value={note}
                onChange={(ev) => setNote(ev.target.value)}
                placeholder="e.g. Morning, fasted"
                className="input-text"
              />
            </div>
            <button
              type="submit"
              className="btn"
              disabled={saving || !token}
            >
              {saving ? 'Saving...' : 'Save weight'}
            </button>
          </form>
        </div>
        <div className="card">
          <div className="card-title-row">
            <span>📈</span> Trend
          </div>
          {loading ? (
            <p className="weight-hint">Loading…</p>
          ) : chartData.length === 0 ? (
            <p className="weight-hint">No entries yet. Add your first weight.</p>
          ) : (
            <div className="weight-chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid stroke="rgba(255,255,255,0.08)" />
                  <XAxis
                    dataKey="label"
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                    tickLine={false}
                  />
                  <YAxis
                    domain={['dataMin - 1', 'dataMax + 1']}
                    tick={{ fill: 'var(--muted)', fontSize: 11 }}
                    tickLine={false}
                    width={44}
                    label={{
                      value: 'kg',
                      angle: -90,
                      position: 'insideLeft',
                      fill: 'var(--muted)',
                      fontSize: 11,
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--card)',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                    }}
                    labelStyle={{ color: 'var(--text)' }}
                    formatter={(value: number) => [`${value} kg`, 'Weight']}
                    labelFormatter={(_, items) => {
                      const p = items?.[0]?.payload as ChartPoint | undefined
                      return p
                        ? new Date(p.loggedAt).toLocaleString()
                        : ''
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="weightKg"
                    stroke="var(--accent)"
                    strokeWidth={2}
                    dot={{ r: 3, fill: 'var(--accent2)' }}
                    activeDot={{ r: 5 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {sortedDesc.length > 0 && (
        <div className="card weight-entries-card">
          <div className="card-title-row">
            <span>📋</span> Your entries
          </div>
          <p className="weight-hint weight-entries-hint">
            Edit a row to change weight, time, or note. Delete removes it from
            your account.
          </p>
          <div className="weight-table-wrap">
            <table className="weight-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>Weight</th>
                  <th>Note</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {sortedDesc.map((row) => (
                  <tr key={row.id}>
                    {editingId === row.id ? (
                      <>
                        <td colSpan={4} className="weight-edit-cell">
                          <form className="weight-edit-form" onSubmit={saveEdit}>
                            <input
                              type="datetime-local"
                              className="input-datetime"
                              value={editLoggedAt}
                              onChange={(ev) => setEditLoggedAt(ev.target.value)}
                              required
                            />
                            <div className="input-wrap">
                              <input
                                type="number"
                                min={20}
                                max={400}
                                step={0.1}
                                value={editWeight}
                                onChange={(ev) => setEditWeight(ev.target.value)}
                                required
                              />
                              <span className="unit">kg</span>
                            </div>
                            <input
                              type="text"
                              className="input-text"
                              placeholder="Note"
                              value={editNote}
                              onChange={(ev) => setEditNote(ev.target.value)}
                              maxLength={500}
                            />
                            <div className="weight-edit-actions">
                              <button
                                type="button"
                                className="link-btn"
                                onClick={cancelEdit}
                                disabled={editSaving}
                              >
                                Cancel
                              </button>
                              <button
                                type="submit"
                                className="btn btn-ghost"
                                disabled={editSaving}
                              >
                                {editSaving ? 'Saving...' : 'Save'}
                              </button>
                            </div>
                          </form>
                        </td>
                      </>
                    ) : (
                      <>
                        <td>
                          {new Date(row.loggedAt).toLocaleString(undefined, {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </td>
                        <td>{Number(row.weightKg).toFixed(1)} kg</td>
                        <td className="weight-note-cell">
                          {row.note || '—'}
                        </td>
                        <td>
                          <div className="weight-row-actions">
                            <button
                              type="button"
                              className="icon-btn"
                              onClick={() => startEdit(row)}
                              disabled={deletingId !== null}
                              title="Edit entry"
                              aria-label="Edit entry"
                            >
                              <IconPencil />
                            </button>
                            <button
                              type="button"
                              className="icon-btn icon-btn-danger"
                              onClick={() => {
                                void onDeleteEntry(row)
                              }}
                              disabled={deletingId !== null}
                              title={
                                deletingId === row.id
                                  ? 'Removing…'
                                  : 'Delete entry'
                              }
                              aria-label={
                                deletingId === row.id
                                  ? 'Removing entry'
                                  : 'Delete entry'
                              }
                              aria-busy={deletingId === row.id}
                            >
                              <IconTrash />
                            </button>
                          </div>
                        </td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
