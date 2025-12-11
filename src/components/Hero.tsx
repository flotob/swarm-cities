import { useBeeContext } from '../context/BeeContext'
import './Hero.css'

interface HeroProps {
  onStartBuilding: () => void
}

export function Hero({ onStartBuilding }: HeroProps) {
  const { status, checkConnection } = useBeeContext()
  
  return (
    <section className="hero">
      <h2>Build Your Decentralized Website</h2>
      <p>
        Create, edit, and publish static websites directly to the Swarm network. 
        No servers, no censorship, just you and the swarm.
      </p>
      
      <div className="hero-actions">
        <button onClick={onStartBuilding} className="primary-button">
          Start Building
        </button>
      </div>
      
      {status === 'disconnected' && (
        <div className="card warning-card">
          <h3>⚠️ Bee Node Status</h3>
          <p>
            Local Bee node not detected at <code>localhost:1633</code>. 
            You can still build your site — publishing requires a Swarm-enabled browser or local Bee node.
          </p>
          <div className="card-actions">
            <a 
              href="https://docs.ethswarm.org/docs/bee/installation/quick-start" 
              target="_blank" 
              rel="noopener noreferrer"
              className="link-button"
            >
              Learn about Bee →
            </a>
            <button onClick={checkConnection} className="secondary-button">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {status === 'connected' && (
        <div className="card success-card">
          <h3>✓ Bee Node Connected</h3>
          <p>Your local Bee node is running. You can publish directly from here.</p>
        </div>
      )}

      {status === 'checking' && (
        <div className="card info-card">
          <h3>🔄 Checking Connection...</h3>
          <p>Looking for local Bee node...</p>
        </div>
      )}
      
      <div className="features">
        <div className="feature">
          <span className="feature-icon">📝</span>
          <h4>Create & Edit</h4>
          <p>Write HTML, CSS, and JavaScript with our built-in editor</p>
        </div>
        <div className="feature">
          <span className="feature-icon">📤</span>
          <h4>Publish to Swarm</h4>
          <p>Upload your site to the decentralized network</p>
        </div>
        <div className="feature">
          <span className="feature-icon">🔗</span>
          <h4>Permanent URLs</h4>
          <p>Get a stable address that survives updates</p>
        </div>
      </div>
    </section>
  )
}
