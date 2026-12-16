import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import type { User } from '@supabase/supabase-js'
import type { FoodInsert, FoodRow } from './lib/database.types'
import { supabase } from './lib/supabase'

interface FoodItem {
  id: string
  name: string
  category: 'Fruits'
  fodmap: number
  digestiveLoad: number
  healthImpact: number
  safeLimit: string
  notes: string
  createdBy: string | null
}

const foodColumns =
  'id,name,category,fodmap,digestive_load,health_impact,safe_limit,notes,created_by,created_at'

const toFoodItem = (food: FoodRow): FoodItem => ({
  id: food.id,
  name: food.name,
  category: food.category,
  fodmap: food.fodmap,
  digestiveLoad: food.digestive_load,
  healthImpact: food.health_impact,
  safeLimit: food.safe_limit,
  notes: food.notes,
  createdBy: food.created_by
})

export default function App() {
  const [foods, setFoods] = useState<FoodItem[]>([])
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(Boolean(supabase))
  const [loadError, setLoadError] = useState('')
  const [formError, setFormError] = useState('')
  const [authError, setAuthError] = useState('')
  const [authNotice, setAuthNotice] = useState('')
  const [isGoogleSigningIn, setIsGoogleSigningIn] = useState(false)
  const [isSaving, setIsSaving] = useState(false)

  const [search, setSearch] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('ALL')
  const [maxFodmap, setMaxFodmap] = useState(5)
  const [maxDigestive, setMaxDigestive] = useState(5)
  const [maxHealth, setMaxHealth] = useState(5)
  const [showAdd, setShowAdd] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState<'signIn' | 'signUp'>('signIn')

  const [name, setName] = useState('')
  const [fodmap, setFodmap] = useState(1)
  const [digestiveLoad, setDigestiveLoad] = useState(1)
  const [healthImpact, setHealthImpact] = useState(2)
  const [safeLimit, setSafeLimit] = useState('')
  const [notes, setNotes] = useState('')
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')

  useEffect(() => {
    if (!supabase) return
    const client = supabase

    let active = true
    const loadFoods = async () => {
      const { data, error } = await client
        .from('foods')
        .select(foodColumns)
        .order('name')

      if (!active) return
      if (error) {
        setLoadError(`Unable to load foods: ${error.message}`)
      } else {
        setFoods(data.map(toFoodItem))
      }
      setIsLoading(false)
    }

    void loadFoods()
    const {
      data: { subscription }
    } = client.auth.onAuthStateChange((_event, session) => {
      if (active) setUser(session?.user ?? null)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const categories = useMemo(
    () => ['ALL', ...Array.from(new Set(foods.map((food) => food.category)))],
    [foods]
  )

  const filtered = useMemo(() => {
    const query = search.toLowerCase()
    return foods.filter(
      (food) =>
        (food.name.toLowerCase().includes(query) ||
          food.notes.toLowerCase().includes(query)) &&
        (categoryFilter === 'ALL' || food.category === categoryFilter) &&
        food.fodmap <= maxFodmap &&
        food.digestiveLoad <= maxDigestive &&
        food.healthImpact <= maxHealth
    )
  }, [foods, search, categoryFilter, maxFodmap, maxDigestive, maxHealth])

  const submitAuth = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return

    setAuthError('')
    setAuthNotice('')
    const { data, error } =
      authMode === 'signUp'
        ? await supabase.auth.signUp({
            email: authEmail.trim(),
            password: authPassword
          })
        : await supabase.auth.signInWithPassword({
            email: authEmail.trim(),
            password: authPassword
          })

    if (error) {
      setAuthError(error.message)
      return
    }

    if (authMode === 'signUp' && !data.session) {
      setAuthNotice('Check your email to confirm your account, then sign in.')
    } else {
      setShowAuth(false)
    }
    setAuthPassword('')
  }

  const signInWithGoogle = async () => {
    if (!supabase) return

    setAuthError('')
    setAuthNotice('')
    setIsGoogleSigningIn(true)
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin }
    })

    if (error) {
      setAuthError(`Google sign-in failed: ${error.message}`)
      setIsGoogleSigningIn(false)
    }
  }

  const signOut = async () => {
    if (!supabase) return
    setAuthError('')
    const { error } = await supabase.auth.signOut()
    if (error) setAuthError(`Unable to sign out: ${error.message}`)
  }

  const addFood = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || !user || !name.trim()) return

    setFormError('')
    setIsSaving(true)
    const newFood: FoodInsert = {
      name: name.trim(),
      category: 'Fruits',
      fodmap,
      digestive_load: digestiveLoad,
      health_impact: healthImpact,
      safe_limit: safeLimit.trim() || 'Test personal tolerance',
      notes: notes.trim(),
      created_by: user.id
    }
    const { data, error } = await supabase
      .from('foods')
      .insert(newFood)
      .select(foodColumns)
      .single()

    setIsSaving(false)
    if (error) {
      setFormError(`Unable to save food: ${error.message}`)
      return
    }

    setFoods((current) => [...current, toFoodItem(data)].sort((a, b) => a.name.localeCompare(b.name)))
    setName('')
    setSafeLimit('')
    setNotes('')
    setShowAdd(false)
  }

  const deleteFood = async (food: FoodItem) => {
    if (!supabase || !user) return

    setFormError('')
    const { error } = await supabase.from('foods').delete().eq('id', food.id)
    if (error) {
      setFormError(`Unable to delete food: ${error.message}`)
      return
    }

    setFoods((current) => current.filter((item) => item.id !== food.id))
  }

  const badgeColor = (score: number) =>
    score <= 2
      ? { bg: '#065f46', fg: '#a7f3d0' }
      : score === 3
        ? { bg: '#92400e', fg: '#fde68a' }
        : { bg: '#991b1b', fg: '#fecaca' }

  return (
    <div style={{ maxWidth: 640, margin: '0 auto', padding: 16, fontFamily: 'system-ui, sans-serif', background: '#0f172a', minHeight: '100vh', color: '#f8fafc' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.35rem' }}>Gut & FODMAP DB</h1>
          <span style={{ fontSize: '0.78rem', color: '#94a3b8' }}>1 = Best • 5 = Worst</span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {user ? (
            <>
              <button onClick={() => setShowAdd(!showAdd)} style={btnPrimary}>
                {showAdd ? 'Close' : '+ Add Food'}
              </button>
              <button onClick={signOut} style={btnSecondary}>Sign out</button>
            </>
          ) : supabase ? (
            <button onClick={() => setShowAuth(!showAuth)} style={btnPrimary}>
              {showAuth ? 'Close' : 'Sign in'}
            </button>
          ) : null}
        </div>
      </header>

      {!supabase && (
        <p role="alert" style={errorBox}>
          Supabase is not configured. Add your project URL and anon key to <code>.env.local</code>, then restart the dev server.
        </p>
      )}
      {loadError && <p role="alert" style={errorBox}>{loadError}</p>}
      {authError && <p role="alert" style={errorBox}>{authError}</p>}
      {authNotice && <p role="status" style={noticeBox}>{authNotice}</p>}
      {formError && <p role="alert" style={errorBox}>{formError}</p>}

      {showAuth && supabase && !user && (
        <form onSubmit={submitAuth} style={panelStyle}>
          <h2 style={panelTitle}>{authMode === 'signUp' ? 'Create account' : 'Sign in'}</h2>
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={isGoogleSigningIn}
            style={googleButton}
          >
            {isGoogleSigningIn ? 'Connecting to Google…' : 'Continue with Google'}
          </button>
          <div style={{ color: '#94a3b8', fontSize: '0.8rem', textAlign: 'center' }}>or use email</div>
          <input
            required
            type="email"
            autoComplete="email"
            placeholder="Email"
            value={authEmail}
            onChange={(event) => setAuthEmail(event.target.value)}
            style={inputBox}
          />
          <input
            required
            type="password"
            minLength={6}
            autoComplete={authMode === 'signUp' ? 'new-password' : 'current-password'}
            placeholder="Password (at least 6 characters)"
            value={authPassword}
            onChange={(event) => setAuthPassword(event.target.value)}
            style={inputBox}
          />
          <button type="submit" style={btnPrimary}>
            {authMode === 'signUp' ? 'Create account' : 'Sign in'}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === 'signUp' ? 'signIn' : 'signUp')
              setAuthError('')
              setAuthNotice('')
            }}
            style={btnSecondary}
          >
            {authMode === 'signUp' ? 'Already have an account? Sign in' : 'Create an account'}
          </button>
        </form>
      )}

      {showAdd && user && (
        <form onSubmit={addFood} style={panelStyle}>
          <input required placeholder="Food name" value={name} onChange={(event) => setName(event.target.value)} style={inputBox} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <label style={lbl}>FODMAPs<select value={fodmap} onChange={(event) => setFodmap(+event.target.value)} style={inputBox}>{[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score}</option>)}</select></label>
            <label style={lbl}>Dig. Load<select value={digestiveLoad} onChange={(event) => setDigestiveLoad(+event.target.value)} style={inputBox}>{[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score}</option>)}</select></label>
            <label style={lbl}>Health<select value={healthImpact} onChange={(event) => setHealthImpact(+event.target.value)} style={inputBox}>{[1, 2, 3, 4, 5].map((score) => <option key={score} value={score}>{score}</option>)}</select></label>
          </div>
          <input placeholder="IBS-D Safe Limit" value={safeLimit} onChange={(event) => setSafeLimit(event.target.value)} style={inputBox} />
          <input placeholder="Note (optional)" value={notes} onChange={(event) => setNotes(event.target.value)} style={inputBox} />
          <button type="submit" disabled={isSaving} style={btnPrimary}>{isSaving ? 'Saving…' : 'Save Food'}</button>
        </form>
      )}

      <input type="search" placeholder="Search foods..." value={search} onChange={(event) => setSearch(event.target.value)} style={{ ...inputBox, width: '100%', boxSizing: 'border-box', marginBottom: 10, padding: 12 }} />

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 10, background: '#1e293b', padding: 10, borderRadius: 10 }}>
        <label style={lbl}>Max FODMAPs<select value={maxFodmap} onChange={(event) => setMaxFodmap(+event.target.value)} style={selBox}>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>≤ {score}</option>)}</select></label>
        <label style={lbl}>Max Dig. Load<select value={maxDigestive} onChange={(event) => setMaxDigestive(+event.target.value)} style={selBox}>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>≤ {score}</option>)}</select></label>
        <label style={lbl}>Max Health<select value={maxHealth} onChange={(event) => setMaxHealth(+event.target.value)} style={selBox}>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>≤ {score}</option>)}</select></label>
      </div>

      <div style={{ display: 'flex', gap: 6, overflowX: 'auto', marginBottom: 14, paddingBottom: 4 }}>
        {categories.map((category) => (
          <button key={category} onClick={() => setCategoryFilter(category)} style={{ padding: '5px 10px', borderRadius: 8, border: '1px solid #334155', fontSize: '0.78rem', background: categoryFilter === category ? '#334155' : 'transparent', color: '#e2e8f0', whiteSpace: 'nowrap', cursor: 'pointer' }}>
            {category}
          </button>
        ))}
      </div>

      {!supabase ? null : isLoading ? (
        <p style={{ color: '#94a3b8' }}>Loading foods…</p>
      ) : loadError ? null : (
        <div style={{ display: 'grid', gap: 10 }}>
          {filtered.map((food) => {
            const fodmapColor = badgeColor(food.fodmap)
            const digestiveColor = badgeColor(food.digestiveLoad)
            const healthColor = badgeColor(food.healthImpact)
            return (
              <div key={food.id} style={{ background: '#1e293b', padding: 14, borderRadius: 12, border: '1px solid #334155' }}>
                <span style={{ fontSize: '0.72rem', color: '#94a3b8', textTransform: 'uppercase' }}>{food.category}</span>
                <h3 style={{ margin: '2px 0 8px', fontSize: '1.05rem' }}>{food.name}</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                  <span style={{ background: fodmapColor.bg, color: fodmapColor.fg, padding: '3px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700 }}>FODMAPs: {food.fodmap}/5</span>
                  <span style={{ background: digestiveColor.bg, color: digestiveColor.fg, padding: '3px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700 }}>Dig. Load: {food.digestiveLoad}/5</span>
                  <span style={{ background: healthColor.bg, color: healthColor.fg, padding: '3px 8px', borderRadius: 6, fontSize: '0.75rem', fontWeight: 700 }}>Health: {food.healthImpact}/5</span>
                </div>
                <p style={{ margin: '4px 0', fontSize: '0.86rem' }}><strong>Limit:</strong> {food.safeLimit}</p>
                {food.notes && <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: '#94a3b8', fontStyle: 'italic' }}>{food.notes}</p>}
                {user && food.createdBy === user.id && (
                  <div style={{ textAlign: 'right', marginTop: 6 }}>
                    <button onClick={() => void deleteFood(food)} style={deleteButton}>Delete</button>
                  </div>
                )}
              </div>
            )
          })}
          {filtered.length === 0 && <p style={{ color: '#94a3b8' }}>No foods match these filters.</p>}
        </div>
      )}
    </div>
  )
}

const inputBox: React.CSSProperties = { background: '#0f172a', border: '1px solid #334155', borderRadius: 8, padding: 9, color: '#f8fafc', fontSize: '0.9rem' }
const selBox: React.CSSProperties = { background: '#0f172a', border: '1px solid #334155', borderRadius: 6, padding: 6, color: '#f8fafc', fontSize: '0.82rem', marginTop: 4 }
const lbl: React.CSSProperties = { display: 'flex', flexDirection: 'column', fontSize: '0.72rem', color: '#94a3b8', fontWeight: 600 }
const btnPrimary: React.CSSProperties = { background: '#38bdf8', color: '#0f172a', border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 700, cursor: 'pointer' }
const btnSecondary: React.CSSProperties = { background: '#334155', color: '#e2e8f0', border: 'none', borderRadius: 8, padding: '8px 14px', fontWeight: 600, cursor: 'pointer' }
const panelStyle: React.CSSProperties = { background: '#1e293b', padding: 12, borderRadius: 10, marginBottom: 14, display: 'grid', gap: 8 }
const panelTitle: React.CSSProperties = { margin: '0 0 4px', fontSize: '1rem' }
const googleButton: React.CSSProperties = { background: '#fff', color: '#1f2937', border: '1px solid #cbd5e1', borderRadius: 8, padding: '9px 14px', fontWeight: 700, cursor: 'pointer' }
const errorBox: React.CSSProperties = { background: '#7f1d1d', color: '#fecaca', padding: 10, borderRadius: 8, fontSize: '0.86rem' }
const noticeBox: React.CSSProperties = { background: '#064e3b', color: '#a7f3d0', padding: 10, borderRadius: 8, fontSize: '0.86rem' }
const deleteButton: React.CSSProperties = { background: 'none', border: 'none', color: '#64748b', fontSize: '0.75rem', cursor: 'pointer' }
