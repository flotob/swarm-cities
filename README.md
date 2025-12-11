# 🐝 Swarm Cities

A decentralized website builder on the Swarm network. Create, edit, and publish static websites with no backend servers—just you and the swarm.

## Features

- **Fully Decentralized** — No backend servers, hosted entirely on Swarm
- **Wallet Integration** — Ethereum wallet for identity and BZZ payments
- **Persistent URLs** — Swarm Feeds provide stable addresses that survive updates
- **Static File Hosting** — Upload HTML, CSS, JS, and images directly to Swarm

## Prerequisites

- **Node.js 18+**
- **Bee Node** — Running at `localhost:1633` ([Bee Installation Guide](https://docs.ethswarm.org/docs/bee/installation/quick-start))
- **BZZ Tokens** — For purchasing postage stamps (storage)

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Project Structure

```
swarm-cities/
├── src/
│   ├── components/     # React components
│   ├── config/         # Wagmi & Bee configuration
│   ├── context/        # React context providers
│   ├── hooks/          # Custom React hooks
│   ├── App.tsx         # Main app component
│   └── main.tsx        # Entry point
├── public/             # Static assets
├── docs/               # Documentation
└── index.html          # HTML template
```

## Tech Stack

| Technology | Purpose |
|------------|---------|
| Vite | Build tool & dev server |
| React | UI framework |
| TypeScript | Type safety |
| bee-js | Swarm SDK |
| wagmi/viem | Ethereum interactions |
| RainbowKit | Wallet connection UI |

## Configuration

### Bee Node

By default, the app connects to a local Bee node at `http://localhost:1633`. To change this, edit `src/config/wagmi.ts`:

```typescript
export const BEE_API_URL = 'http://localhost:1633'
```

### Networks

The app is configured for Gnosis Chain (where Swarm operates), Ethereum mainnet, and Sepolia testnet.

## Development Roadmap

See [docs/roadmap.md](docs/roadmap.md) for the full development plan.

## License

MIT

