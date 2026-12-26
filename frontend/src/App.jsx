import { useEffect, useState } from 'react'
import ArenaView from './features/arena/ArenaView.jsx'
import ResultModal from './features/arena/ResultModal.jsx'
import { starterCode } from './features/arena/arenaData.js'
import AuthView from './features/auth/AuthView.jsx'
import { getCurrentUser, login, logout, signup } from './features/auth/authApi.js'
import LobbyView from './features/lobby/LobbyView.jsx'
import './App.css'

function App() {
  const [initialOAuthError] = useState(
    () => new URLSearchParams(window.location.search).get('oauth_error'),
  )
  const [view, setView] = useState(initialOAuthError ? 'auth' : 'lobby')
  const [authMode, setAuthMode] = useState('login')
  const [language, setLanguage] = useState('cpp')
  const [code, setCode] = useState(starterCode.cpp)
  const [isSearching, setIsSearching] = useState(false)
  const [isAuthLoading, setIsAuthLoading] = useState(true)
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false)
  const [authError, setAuthError] = useState(initialOAuthError ?? '')
  const [authNotice, setAuthNotice] = useState('')
  const [authStatus, setAuthStatus] = useState('')
  const [user, setUser] = useState(null)
  const [opponentSubmitted, setOpponentSubmitted] = useState(false)
  const [runMessage, setRunMessage] = useState('')
  const [timeRemaining, setTimeRemaining] = useState(30 * 60)

  useEffect(() => {
    if (initialOAuthError) {
      const currentUrl = new URL(window.location.href)
      currentUrl.searchParams.delete('oauth_error')
      window.history.replaceState(
        {},
        '',
        `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`,
      )
    }

    let active = true
    getCurrentUser()
      .then((currentUser) => {
        if (active) setUser(currentUser)
      })
      .catch((error) => {
        if (active) {
          setUser(null)
          setAuthStatus(`Unable to check your sign-in status: ${error.message}`)
        }
      })
      .finally(() => {
        if (active) setIsAuthLoading(false)
      })

    return () => {
      active = false
    }
  }, [initialOAuthError])

  useEffect(() => {
    if (view !== 'arena' || timeRemaining === 0) return undefined

    const timeout = window.setTimeout(() => setTimeRemaining(timeRemaining - 1), 1000)
    return () => window.clearTimeout(timeout)
  }, [timeRemaining, view])

  function onOpenAuth(mode) {
    setAuthMode(mode)
    setAuthError('')
    setAuthNotice('')
    setAuthStatus('')
    setView('auth')
  }

  async function onAuthSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const email = String(formData.get('email') ?? '').trim()
    const password = String(formData.get('password') ?? '')
    const username = String(formData.get('username') ?? '').trim()

    setIsSubmittingAuth(true)
    setAuthError('')
    setAuthNotice('')

    try {
      if (authMode === 'signup') {
        const result = await signup({ email, password, username: username || undefined })
        if (result.email_confirmation_required) {
          setAuthNotice('Check your email to confirm your account, then sign in.')
          setAuthMode('login')
        } else {
          setUser(result.user)
          setAuthStatus('')
          setView('lobby')
        }
      } else {
        const currentUser = await login({ email, password })
        setUser(currentUser)
        setAuthStatus('')
        setView('lobby')
      }
    } catch (error) {
      setAuthError(error.message)
    } finally {
      setIsSubmittingAuth(false)
    }
  }
  async function handleRun() {
    try {
      const response = await fetch("http://localhost:8000/submission/run", {
        method: 'POST',
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          code,
          language,
          problem_id: 1,
        }),
      });
      const result = await response.json();

      console.log(result);
    }
    catch (error) {
      console.log(error);
    }
  }

  async function onSignOut() {
    try {
      await logout()
      setUser(null)
      setAuthError('')
      setView('lobby')
    } catch (error) {
      setAuthError(error.message)
      setAuthMode('login')
      setView('auth')
    }
  }

  function onLanguageChange(nextLanguage) {
    setLanguage(nextLanguage)
    setCode(starterCode[nextLanguage])
  }

  function onPreviewArena() {
    setTimeRemaining(30 * 60)
    setRunMessage('')
    setOpponentSubmitted(false)
    setView('arena')
  }

  function onBackToLobby() {
    setView('lobby')
  }

  return (
    <div className="app-shell">
      {view === 'auth' ? (
        <AuthView
          mode={authMode}
          isSubmitting={isSubmittingAuth || isAuthLoading}
          error={authError}
          notice={authNotice}
          onModeChange={(mode) => {
            setAuthMode(mode)
            setAuthError('')
            setAuthNotice('')
          }}
          onSubmit={onAuthSubmit}
          onBack={onBackToLobby}
        />
      ) : view === 'lobby' ? (
        <LobbyView
          isSearching={isSearching}
          language={language}
          user={user}
          authStatus={authStatus}
          onJoinQueue={() => setIsSearching(true)}
          onLanguageChange={onLanguageChange}
          onPreviewArena={onPreviewArena}
          onOpenAuth={onOpenAuth}
          onSignOut={onSignOut}
        />
      ) : (
        <>
          <ArenaView
            code={code}
            language={language}
            opponentSubmitted={opponentSubmitted}
            runMessage={runMessage}
            timeRemaining={timeRemaining}
            onCodeChange={setCode}
            onRunSample={handleRun}
            onSubmitCode={() => setView('result')}
          />
          {view === 'result' && (
            <ResultModal
              onBackToLobby={onBackToLobby}
              onReviewArena={() => setView('arena')}
            />
          )}
        </>
      )}
    </div>
  )
}

export default App
