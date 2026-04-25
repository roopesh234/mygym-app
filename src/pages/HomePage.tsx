/**
 * MY-G-YM — marketing hero and links to app sections.
 */
import { Link } from "react-router-dom";

export function HomePage() {
  return (
    <div className="page home-page">
      <header className="hero-header">
        <div className="logo-badge">🔥 Fitness Tracker Pro</div>
        <h1 className="hero-title mygym-hero">MY-G-YM</h1>
        <p className="tagline">Track. Calculate. Transform. 💪</p>
      </header>
      <div className="home-cards">
        <Link to="/calculator" className="home-card home-card-accent">
          <span className="home-card-icon">📊</span>
          <h2>BMI &amp; calories</h2>
          <p>TDEE, deficit, and month-by-month weight plan.</p>
        </Link>
        <Link to="/weight" className="home-card home-card-warm">
          <span className="home-card-icon">⚖️</span>
          <h2>Weight log</h2>
          <p>Record weight, save to your account, and view the trend graph.</p>
        </Link>
        <Link to="/gym" className="home-card home-card-warm">
          <span className="home-card-icon">🧬</span>
          <h2>3D muscle map</h2>
          <p>Rotate the body, tap muscles, get exercise plans.</p>
        </Link>
        <Link to="/cardio" className="home-card home-card-neon">
          <span className="home-card-icon">🏃</span>
          <h2>Cardio plans</h2>
          <p>Running, cycling, HIIT, swim, rope, row — 7-day schedules.</p>
        </Link>
        <Link to="/nutrition" className="home-card home-card-warm">
          <span className="home-card-icon">🥗</span>
          <h2>Calories &amp; intake</h2>
          <p>AI meal patterns aligned to your goals and saved BMI, month by month.</p>
        </Link>
      </div>
    </div>
  );
}
