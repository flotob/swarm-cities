import { useBeeContext } from '../context/BeeContext'
import './Hero.css'

export function Hero() {
  const { status, checkConnection } = useBeeContext()
  
  return (
    <section className="hero">
      <h2>Build Your Decentralized Website</h2>
      <p>
        Create, edit, and publish static websites directly to the Swarm network. 
        No servers, no censorship, just you and the swarm.
      </p>
      
      {status === 'disconnected' && (
        <div className="card warning-card">
          <h3>⚠️ Bee Node Required</h3>
          <p>
            To use Swarm Cities, you need a running Bee node at{' '}
            <code>localhost:1633</code>
          </p>
          <div className="card-actions">
            <a 
              href="https://docs.ethswarm.org/docs/bee/installation/quick-start" 
              target="_blank" 
              rel="noopener noreferrer"
              className="link-button"
            >
              Get started with Bee →
            </a>
            <button onClick={checkConnection} className="secondary-button">
              Retry Connection
            </button>
          </div>
        </div>
      )}

      {status === 'connected' && (
        <div className="card success-card">
          <h3>✓ Ready to Build</h3>
          <p>Your Bee node is connected. Connect your wallet and start creating.</p>
          <button className="primary-button">
            Create New Site
          </button>
        </div>
      )}

      {status === 'checking' && (
        <div className="card info-card">
          <h3>🔄 Connecting...</h3>
          <p>Checking connection to your local Bee node...</p>
        </div>
      )}
    </section>
  )
}

