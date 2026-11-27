import Brand from '../../components/Brand.jsx'

export default function AuthView({
  mode,
  isSubmitting,
  error,
  notice,
  onModeChange,
  onSubmit,
  onBack,
}) {
  const isSignup = mode === 'signup'

  return (
    <main className="auth-page">
      <header className="auth-topbar">
        <Brand />
        <button className="auth-back" type="button" onClick={onBack}>Back to lobby</button>
      </header>
      <section className="auth-content" aria-labelledby="auth-title">
        <p className="section-kicker mono">CODE DUEL / ACCOUNT</p>
        <h1 id="auth-title">{isSignup ? 'Create your account.' : 'Welcome back.'}</h1>
        <p className="auth-subtitle">
          {isSignup ? 'Join the arena and keep your rating between matches.' : 'Sign in to pick up where you left off.'}
        </p>

        <div className="auth-card">
          <div className="auth-tabs" role="tablist" aria-label="Account action">
            <button
              className={!isSignup ? 'auth-tab is-active' : 'auth-tab'}
              type="button"
              role="tab"
              aria-selected={!isSignup}
              onClick={() => onModeChange('login')}
            >
              Sign In
            </button>
            <button
              className={isSignup ? 'auth-tab is-active' : 'auth-tab'}
              type="button"
              role="tab"
              aria-selected={isSignup}
              onClick={() => onModeChange('signup')}
            >
              Create Account
            </button>
          </div>
          <form className="auth-form" key={mode} onSubmit={onSubmit}>
            {isSignup && (
              <label className="auth-field">
                <span>Username <span className="field-optional">Optional</span></span>
                <input name="username" type="text" autoComplete="nickname" maxLength="32" />
              </label>
            )}
            <label className="auth-field">
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" required maxLength="254" />
            </label>
            <label className="auth-field">
              <span>Password</span>
              <input
                name="password"
                type="password"
                autoComplete={isSignup ? 'new-password' : 'current-password'}
                required
                minLength="8"
                maxLength="128"
              />
            </label>
            {isSignup && <p className="password-hint">Use at least 8 characters.</p>}
            {error && <p className="auth-message auth-message-error" role="alert">{error}</p>}
            {notice && <p className="auth-message" role="status">{notice}</p>}
            <button className="button button-primary auth-submit" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
            </button>
          </form>
          <p className="auth-footnote">Your account is managed securely by Code Duel.</p>
        </div>
      </section>
    </main>
  )
}
