# Swarm Cities - Development Roadmap

> A decentralized website builder on the Swarm network

## Project Vision

Swarm Cities is a Neocities-inspired static website builder that runs entirely on the Swarm decentralized storage network. No backend servers, no centralized infrastructure—just peer-to-peer web hosting powered by Ethereum wallets and Swarm's incentivized storage.

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Swarm Cities dApp                        │
│              (Static app hosted on Swarm)                   │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │   File       │  │   Code       │  │   Publishing     │  │
│  │   Manager    │  │   Editor     │  │   Engine         │  │
│  └──────────────┘  └──────────────┘  └──────────────────┘  │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │                    Bee-JS SDK                         │  │
│  │  • File uploads (uploadFiles)                         │  │
│  │  • Feed management (makeFeedWriter/Reader)            │  │
│  │  • Manifest creation (createFeedManifest)             │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌──────────────────┐        ┌──────────────────────────┐  │
│  │  Ethereum Wallet │        │  Bee Node (localhost)    │  │
│  │  • Identity      │        │  • API @ :1633           │  │
│  │  • BZZ Payments  │        │  • Postage stamps        │  │
│  └──────────────────┘        └──────────────────────────┘  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Swarm Network  │
                    │  (Distributed)  │
                    └─────────────────┘
```

---

## Development Phases

### Phase 1: Foundation & Setup (Sprint 1)
**Goal:** Establish project infrastructure and basic Bee-JS connectivity

#### Tasks:
- [ ] **1.1** Initialize project with Vite + TypeScript scaffolding
- [ ] **1.2** Install and configure `@ethersphere/bee-js` SDK
- [ ] **1.3** Create basic app shell with routing
- [ ] **1.4** Implement Bee node connection detection and status display
- [ ] **1.5** Set up development environment with local Bee node
- [ ] **1.6** Create configuration module for Bee API endpoint

#### Deliverables:
- Working dev environment with hot reload
- Basic UI shell that connects to local Bee node
- Connection status indicator

---

### Phase 2: File Management System (Sprint 2)
**Goal:** Build the core file manager for website creation

#### Tasks:
- [ ] **2.1** Design and implement file manager UI
  - File list with icons by type (HTML, CSS, JS, images)
  - Create new file button
  - Upload files from local system
  - Delete/rename file operations
- [ ] **2.2** Implement in-memory file storage structure
  - Track file name, content, MIME type, path
  - Support folder structure via path naming
- [ ] **2.3** Build file type detection and MIME type handling
- [ ] **2.4** Add drag-and-drop file upload support
- [ ] **2.5** Implement folder creation and organization
- [ ] **2.6** Create starter template (blank index.html)

#### Deliverables:
- Functional file manager UI
- Support for creating/uploading/organizing files
- In-memory project storage

---

### Phase 3: Code Editor Integration (Sprint 3)
**Goal:** Provide a code editing experience for text files

#### Tasks:
- [ ] **3.1** Integrate code editor library (Monaco or CodeMirror)
- [ ] **3.2** Implement syntax highlighting for HTML, CSS, JavaScript
- [ ] **3.3** Add file tab system for multiple open files
- [ ] **3.4** Implement auto-save to in-memory storage
- [ ] **3.5** Add basic editing features (undo/redo, find/replace)
- [ ] **3.6** Handle binary files gracefully (show preview or download)

#### Deliverables:
- Syntax-highlighted code editor
- Multi-file editing support
- Responsive editing experience

---

### Phase 4: Swarm Upload Engine (Sprint 4)
**Goal:** Implement content publishing to Swarm network

#### Tasks:
- [ ] **4.1** Implement postage stamp detection and management
  - List available stamps via `bee.getAllPostageBatch()`
  - Display stamp status (usable, capacity, expiry)
- [ ] **4.2** Build file-to-Blob conversion for uploads
- [ ] **4.3** Implement `bee.uploadFiles()` integration
  - Set `indexDocument: 'index.html'`
  - Set `errorDocument: '404.html'` if present
  - Configure `deferred: false` for immediate availability
  - Enable `pin: true` for local persistence
- [ ] **4.4** Create upload progress indicator
- [ ] **4.5** Display resulting Swarm reference hash
- [ ] **4.6** Implement upload error handling and retry logic

#### Deliverables:
- One-click publish to Swarm
- Progress feedback during upload
- Swarm hash display with copy button

---

### Phase 5: Feed System for Persistent URLs (Sprint 5)
**Goal:** Enable updatable sites with stable addresses

#### Tasks:
- [ ] **5.1** Implement feed key generation and secure storage
  - Generate keypair via `PrivateKey` class
  - Store in localStorage (with encryption consideration)
  - Provide key backup/export option
- [ ] **5.2** Build feed writer integration
  - Create topic from "website" string
  - Initialize `bee.makeFeedWriter(topic, privateKey)`
  - Upload reference via `writer.upload()`
- [ ] **5.3** Implement feed manifest creation
  - Call `bee.createFeedManifest()` on first publish
  - Store manifest hash for reuse
- [ ] **5.4** Create "My Site URL" display with permanent feed address
- [ ] **5.5** Implement site update flow (re-upload + feed update)
- [ ] **5.6** Add feed key management UI (view, backup, restore)

#### Deliverables:
- Persistent `bzz://` URL that survives updates
- Key management interface
- Seamless update experience

---

### Phase 6: Wallet Integration (Sprint 6)
**Goal:** Connect Ethereum wallet for identity and payments

#### Tasks:
- [ ] **6.1** Implement wallet detection for the decentralized browser
- [ ] **6.2** Display connected wallet address as user identity
- [ ] **6.3** Show BZZ balance information
- [ ] **6.4** Implement postage stamp purchase flow
  - Estimate cost via `bee.getStorageCost()`
  - Purchase via `bee.buyStorage()`
  - Wait for batch to become usable
- [ ] **6.5** Add transaction confirmation UI
- [ ] **6.6** Handle wallet connection errors gracefully

#### Deliverables:
- Wallet connection and identity display
- Self-service stamp purchasing
- Balance and cost transparency

---

### Phase 7: Polish & UX (Sprint 7)
**Goal:** Refine the user experience and visual design

#### Tasks:
- [ ] **7.1** Design and implement distinctive visual theme
  - Avoid generic "AI slop" aesthetics
  - Create cohesive color palette with sharp accents
  - Select unique typography
- [ ] **7.2** Add animations and micro-interactions
  - Page load transitions
  - Button hover states
  - Upload progress animations
- [ ] **7.3** Implement onboarding flow for new users
- [ ] **7.4** Add helpful tooltips and documentation
- [ ] **7.5** Create loading states and skeleton screens
- [ ] **7.6** Implement responsive design for various screen sizes
- [ ] **7.7** Add keyboard shortcuts for power users

#### Deliverables:
- Polished, distinctive UI
- Smooth user experience
- Clear user guidance

---

### Phase 8: Testing & Deployment (Sprint 8)
**Goal:** Test thoroughly and deploy to Swarm

#### Tasks:
- [ ] **8.1** Test on Swarm testnet
- [ ] **8.2** Verify upload/download cycle works correctly
- [ ] **8.3** Test feed updates maintain URL stability
- [ ] **8.4** Test with various file types and sizes
- [ ] **8.5** Optimize bundle size for fast loading from Swarm
- [ ] **8.6** Deploy Swarm Cities itself to Swarm
- [ ] **8.7** Create feed manifest for the app itself
- [ ] **8.8** Document the app's Swarm hash for distribution

#### Deliverables:
- Fully tested application
- Live deployment on Swarm network
- Distribution-ready Swarm hash

---

## Technical Stack

| Component | Technology |
|-----------|------------|
| Framework | Vite + React + TypeScript |
| Swarm SDK | `@ethersphere/bee-js` |
| Code Editor | Monaco Editor or CodeMirror |
| Styling | CSS Modules or Tailwind CSS |
| State Management | React Context or Zustand |
| Build Output | Static files (HTML/JS/CSS) |

---

## Key Technical Considerations

### Postage Stamps
- Required for all uploads
- Minimum ~4.9 GB capacity
- Has expiration (blocks-based)
- Users need BZZ tokens to purchase

### Feed Keys
- Separate from wallet key (security)
- Must be backed up by user
- Loss = loss of update ability
- Consider encryption at rest

### File Structure
- Preserve relative paths in manifest
- `index.html` as default entry
- `404.html` for error handling
- Support nested directories

### Network Considerations
- Use `deferred: false` for immediate availability
- Enable `pin: true` for local persistence
- Handle offline/connection issues gracefully

---

## Future Enhancements (Post-V1)

| Feature | Description |
|---------|-------------|
| ENS Integration | Human-readable domains for sites |
| Site Directory | Public index of Swarm Cities sites |
| Templates | Pre-built site templates |
| Drag-and-Drop Builder | Visual site construction |
| Markdown Support | Convert MD to HTML |
| Collaboration | Shared editing (requires key sharing) |
| Analytics | Decentralized view counting |
| Comments/Guestbook | Feed-based interaction features |

---

## Success Metrics

1. **Functional:** Users can create, edit, and publish static sites
2. **Persistent:** Sites remain accessible via stable URLs across updates
3. **Decentralized:** Zero backend dependencies
4. **Self-hosted:** The app itself runs from Swarm
5. **Intuitive:** New users can publish their first site in < 5 minutes

---

## Risk Mitigation

| Risk | Mitigation |
|------|------------|
| Bee node unavailable | Clear error messaging, connection guide |
| Postage stamp expired | Status monitoring, renewal reminders |
| Lost feed key | Prominent backup prompts, export feature |
| Large file uploads fail | Size limits, chunked upload consideration |
| Network latency | Progress indicators, optimistic UI |

---

## Getting Started (Development)

```bash
# Prerequisites
# - Node.js 18+
# - Local Bee node running at localhost:1633
# - Postage stamp (for testing uploads)

# Initialize project
npm init swarm-app@latest swarm-cities vite-tsx
cd swarm-cities
npm install

# Start development
npm run dev
```

---

*Document Version: 1.0*  
*Last Updated: December 2024*

