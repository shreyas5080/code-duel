export default function ResultModal({ onBackToLobby, onReviewArena }) {
  return (
    <div className="result-overlay">
      <section className="result-modal" role="dialog" aria-modal="true" aria-labelledby="result-title">
        <div className="result-heading">
          <span className="section-kicker mono">MATCH COMPLETE / PREVIEW RESULT</span>
          <span className="result-mark" aria-hidden="true">✓</span>
        </div>
        <p className="result-outcome mono">VICTORY</p>
        <h1 id="result-title">Well played.</h1>
        <p className="result-note">Demo outcome. Match evaluation will be connected to the backend.</p>

        <div className="elo-change">
          <span className="elo-change-label mono">ELO RATING</span>
          <div className="elo-values mono">
            <span>800</span><span className="elo-arrow">→</span><strong>824</strong>
            <span className="elo-gain">(+24)</span>
          </div>
        </div>

        <div className="tiebreaker">
          <p className="section-kicker mono">TIE-BREAK ORDER</p>
          <ol>
            <li><span className="tie-number mono">01</span><span>Correctness</span></li>
            <li><span className="tie-number mono">02</span><span>Execution / I/O Time</span></li>
            <li><span className="tie-number mono">03</span><span>Submission Timestamp</span></li>
          </ol>
        </div>

        <div className="unlocked-badge">
          <span className="badge-symbol" aria-hidden="true">◇</span>
          <span>
            <span className="unlocked-label mono">BADGE UNLOCKED</span>
            <strong>Emperor Slayer</strong>
          </span>
        </div>

        <div className="result-actions">
          <button className="button button-secondary" type="button" onClick={onBackToLobby}>Back to Lobby</button>
          <button className="button button-primary" type="button" onClick={onReviewArena}>Review Arena</button>
        </div>
      </section>
    </div>
  )
}
