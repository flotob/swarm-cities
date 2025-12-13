import { useBeeContext } from '../context/BeeContext'
import { DeploySection } from './DeploySection'
import './Hero.css'

interface HeroProps {
  onStartBuilding: () => void
}

export function Hero({ onStartBuilding }: HeroProps) {
  const { status, nodeInfo, checkConnection } = useBeeContext()
  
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
          <h3>⚠️ Swarm Connection</h3>
          <p>
            {nodeInfo.provider === 'none' && !window.swarm ? (
              <>
                No Swarm connection detected. For the best experience, use{' '}
                <strong>Freedom Browser</strong> which has built-in Swarm support.
                You can still build your site offline.
              </>
            ) : (
              <>
                Swarm node is not responding. Please wait or check your connection.
              </>
            )}
          </p>
          <div className="card-actions">
            <button onClick={checkConnection} className="secondary-button">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {status === 'connected' && (
        <div className="card success-card">
          <h3>✓ {nodeInfo.provider === 'window.swarm' ? 'Swarm Ready' : 'Bee Node Connected'}</h3>
          <p>
            {nodeInfo.provider === 'window.swarm' ? (
              <>Connected via Freedom Browser. You can create and publish websites directly to the Swarm network.</>
            ) : (
              <>Connected to local Bee node{nodeInfo.version ? ` (v${nodeInfo.version})` : ''}. Ready to publish.</>
            )}
          </p>
        </div>
      )}

      {status === 'checking' && (
        <div className="card info-card">
          <h3>🔄 Connecting...</h3>
          <p>Looking for Swarm connection...</p>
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
      
      <DeploySection />
    </section>
  )
}
