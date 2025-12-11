import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useBeeContext } from '../context/BeeContext'
import './Header.css'

export function Header() {
  const { status } = useBeeContext()
  
  return (
    <header className="header">
      <h1 className="logo">
        <span className="logo-icon">🐝</span>
        Swarm Cities
      </h1>
      
      <div className="header-right">
        <div className={`status-indicator ${status}`}>
          <span className="status-dot"></span>
          <span className="status-text">
            {status === 'checking' && 'Checking Bee...'}
            {status === 'connected' && 'Bee Connected'}
            {status === 'disconnected' && 'Bee Offline'}
          </span>
        </div>
        
        <ConnectButton 
          showBalance={true}
          chainStatus="icon"
          accountStatus="address"
        />
      </div>
    </header>
  )
}

