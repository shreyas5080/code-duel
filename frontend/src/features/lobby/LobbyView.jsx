import Brand from '../../components/Brand.jsx'
import { achievements, ranks } from './lobbyData.js'

export default function LobbyView({
  isSearching,
  language,
  user,
  authStatus,
  onJoinQueue,
  onLanguageChange,
  onPreviewArena,
  onOpenAuth,
  onSignOut,
}) {
  return (
    <div className="lobby" id="lobby">
      <header className="topbar">
        <Brand />
        <div className="topbar-account">
          <div className="account-rank">
            <span>Class C</span>
            <span className="account-elo mono">800</span>
          </div>
          <div className="streak"><span aria-hidden="true">🔥</span> <span className="mono">0d</span></div>
          {user ? (
            <>
              <span className="account-email" title={user.email}>{user.email}</span>
              <button className="button button-quiet" type="button" onClick={onSignOut}>Sign Out</button>
            </>
          ) : (
            <button className="button button-quiet" type="button" onClick={() => onOpenAuth('login')}>Sign In</button>
          )}
        </div>
      </header>

      <main className="lobby-content">
        <section className="lobby-hero" aria-labelledby="lobby-title">
          <p className="section-kicker mono">CODE DUEL / 01</p>
          <h1 id="lobby-title">The greatest programmer wasn&apos;t born,<br />they were made.</h1>
          <p className="lobby-subtitle">Pick a language. Find an opponent. Write the better solution.</p>

          <div className="language-control" aria-label="Choose a programming language">
            <button
              className={language === 'cpp' ? 'language-option is-selected' : 'language-option'}
              type="button"
              aria-pressed={language === 'cpp'}
              onClick={() => onLanguageChange('cpp')}
            >
              <span>C++</span> <span className="mono">20</span>
            </button>
            <button
              className={language === 'python' ? 'language-option is-selected' : 'language-option'}
              type="button"
              aria-pressed={language === 'python'}
              onClick={() => onLanguageChange('python')}
            >
              <span>Python</span> <span className="mono">3.14</span>
            </button>
          </div>

          <div className="queue-actions">
            <button
              className="button button-primary queue-button"
              type="button"
              onClick={onJoinQueue}
              disabled={isSearching}
            >
              {isSearching ? (
                <>
                  <span className="queue-indicator" aria-hidden="true" />
                  Searching for opponent...
                </>
              ) : (
                'Enter 1v1 Queue'
              )}
            </button>
            <button className="button button-secondary preview-button" type="button" onClick={onPreviewArena}>
              Preview Arena
              <span className="mono">↗</span>
            </button>
          </div>
          <p className="queue-note" role="status">
            {authStatus || (isSearching
              ? 'Queue connection is a backend placeholder.'
              : 'No match found until queue service is connected.')}
          </p>
        </section>

        <section className="rank-section" aria-labelledby="rank-title">
          <div className="section-heading">
            <div>
              <p className="section-kicker mono">RANK PROGRESSION</p>
              <h2 id="rank-title">Elo ladder</h2>
            </div>
            <span className="section-aside mono">CURRENT ELO / 800</span>
          </div>
          <div className="rank-grid">
            {ranks.map(([name, threshold]) => (
              <div className={name === 'Class C' ? 'rank-card is-current' : 'rank-card'} key={name}>
                <span className="rank-name">{name}</span>
                <span className="rank-threshold mono">{threshold}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="badge-section" aria-labelledby="badges-title">
          <div className="section-heading badge-heading">
            <div>
              <p className="section-kicker mono">MILESTONES</p>
              <h2 id="badges-title">Achievement badges</h2>
            </div>
            <span className="section-aside mono">0 / 4 UNLOCKED</span>
          </div>
          <div className="badge-list">
            {achievements.map((achievement) => (
              <div className="achievement-badge" key={achievement}>
                <span className="badge-symbol" aria-hidden="true">◇</span>
                <span>{achievement}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="lobby-footer">
        <span>CODE DUEL</span>
        <span className="mono">QUEUE / MATCH / SUBMIT</span>
      </footer>
    </div>
  )
}
