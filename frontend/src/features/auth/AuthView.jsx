import Brand from '../../components/Brand.jsx'
import { startGithubOAuth } from './authApi.js'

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
          <button
            className="button button-secondary github-auth-button"
            type="button"
            onClick={startGithubOAuth}
            disabled={isSubmitting}
          >
            <svg aria-hidden="true" viewBox="0 0 16 16">
              <path
                fill="currentColor"
                d="M8 .2a7.8 7.8 0 0 0-2.47 15.2c.39.07.53-.17.53-.38v-1.49c-2.17.47-2.63-.92-2.63-.92-.36-.9-.87-1.14-.87-1.14-.71-.49.05-.48.05-.48.79.06 1.21.81 1.21.81.7 1.2 1.83.85 2.28.65.07-.51.27-.85.5-1.05-1.73-.2-3.55-.87-3.55-3.86 0-.85.3-1.55.81-2.1-.08-.2-.35-1 .08-2.08 0 0 .66-.21 2.15.8a7.45 7.45 0 0 1 3.92 0c1.49-1.01 2.14-.8 2.14-.8.43 1.08.16 1.88.08 2.08.51.55.81 1.25.81 2.1 0 3-1.82 3.65-3.56 3.85.28.24.53.72.53 1.45v2.18c0 .21.14.46.54.38A7.8 7.8 0 0 0 8 .2Z"
              />
            </svg>
            Continue with GitHub
          </button>
          <div className="auth-divider"><span>or continue with email</span></div>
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
