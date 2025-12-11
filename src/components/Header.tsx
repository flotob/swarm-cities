import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useBeeContext } from '../context/BeeContext'
import './Header.css'

interface HeaderProps {
  onLogoClick?: () => void
  showBackButton?: boolean
}

export function Header({ onLogoClick, showBackButton }: HeaderProps) {
  const { status, nodeInfo } = useBeeContext()
  
  const getStatusText = () => {
    if (status === 'checking') return 'Connecting...'
    if (status === 'connected') {
      if (nodeInfo.provider === 'window.swarm') {
        return 'Swarm Ready'
      }
      return 'Bee Connected'
    }
    return 'Offline'
  }
  
  return (
    <header className="header">
      <div className="header-left">
        {showBackButton && (
          <button className="back-button" onClick={onLogoClick} title="Back to home">
            ←
          </button>
        )}
        <h1 className="logo" onClick={onLogoClick} style={{ cursor: onLogoClick ? 'pointer' : 'default' }}>
          <span className="logo-icon">🐝</span>
          Swarm Cities
        </h1>
      </div>
      
      <div className="header-right">
        <div className={`status-indicator ${status}`} title={nodeInfo.provider}>
          <span className="status-dot"></span>
          <span className="status-text">{getStatusText()}</span>
        </div>
        
        <ConnectButton 
          showBalance={false}
          chainStatus="icon"
          accountStatus="address"
        />
      </div>
    </header>
  )
}
