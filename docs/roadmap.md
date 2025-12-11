# Swarm Cities - Development Roadmap

> A decentralized website builder on the Swarm network

## Project Vision

Swarm Cities is a Neocities-inspired static website builder that runs entirely on the Swarm decentralized storage network. No backend servers, no centralized infrastructure—just peer-to-peer web hosting powered by Ethereum wallets and Swarm's incentivized storage.

**Target Browser:** Freedom Browser (Swarm-enabled browser with `window.swarm` API)

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                      Swarm Cities dApp                          │
│                (Static app hosted on Swarm)                     │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────┐  ┌──────────────┐  ┌────────────────────┐    │
│  │   File       │  │   Code       │  │   Publishing       │    │
│  │   Manager    │  │   Editor     │  │   Engine           │    │
│  └──────────────┘  └──────────────┘  └────────────────────┘    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               Swarm Service Abstraction                   │  │
│  │  Adapts to: window.swarm (prod) OR bee-js (local dev)    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │                   Freedom Browser                        │   │
│  │  ┌─────────────┐  ┌─────────────┐  ┌─────────────────┐  │   │
│  │  │ window.swarm│  │window.ether-│  │  Internal Bee   │  │   │
│  │  │   API       │  │   eum       │  │     Node        │  │   │
│  │  └─────────────┘  └─────────────┘  └─────────────────┘  │   │
│  └─────────────────────────────────────────────────────────┘   │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
                    ┌─────────────────┐
                    │  Swarm Network  │
                    │  (Distributed)  │
                    └─────────────────┘
```

### Key Integration Points

| API | Purpose | Provider |
|-----|---------|----------|
| `window.swarm` | Swarm uploads, downloads, feeds | Freedom Browser |
| `window.ethereum` | Wallet connection, signing | Freedom Browser |
| `bee-js` | Local development fallback | Direct to localhost |

---

## Development Phases

### Phase 1: Foundation & Setup ✅ COMPLETE
**Goal:** Establish project infrastructure and basic connectivity

#### Completed:
- [x] **1.1** Initialize project with Vite + React + TypeScript
- [x] **1.2** Install `@ethersphere/bee-js`, wagmi, viem, RainbowKit
- [x] **1.3** Create basic app shell with header and hero
- [x] **1.4** Implement Bee node connection detection (local dev)
- [x] **1.5** Set up wallet connection with RainbowKit
- [x] **1.6** Create initial styling system with CSS variables

#### Delivered:
- Working dev environment at `localhost:5173`
- Wallet connect button (RainbowKit)
- Bee connection status indicator
- Distinctive visual theme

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

### Phase 4: Swarm Service & Upload Engine (Sprint 4)
**Goal:** Implement abstracted content publishing to Swarm

#### Tasks:
- [ ] **4.1** Create Swarm service abstraction layer
  ```typescript
  // Detects environment and uses appropriate backend
  if (window.swarm) → use window.swarm API
  else → use bee-js with localhost:1633
  ```
- [ ] **4.2** Implement `uploadSite()` function
  - Convert in-memory files to `File[]` objects
  - Call `window.swarm.uploadFiles()` or `bee.uploadFiles()`
  - Set `indexDocument: 'index.html'`
- [ ] **4.3** Implement stamp handling
  - In Freedom Browser: `window.swarm.getUsableStamp()`
  - Local dev: manual batch ID configuration
- [ ] **4.4** Create upload progress indicator
- [ ] **4.5** Display resulting Swarm reference hash
- [ ] **4.6** Implement error handling with user-friendly messages
  - Handle error codes: 4001, 4900, 4901, 4902, -32000

#### Deliverables:
- One-click publish to Swarm
- Works in Freedom Browser AND local development
- Clear error handling for all failure modes

---

### Phase 5: Feed System for Persistent URLs (Sprint 5)
**Goal:** Enable updatable sites with stable addresses using wallet identity

#### Tasks:
- [ ] **5.1** Implement wallet-based feed signing
  - Use `window.swarm.getWalletSigner()` in Freedom Browser
  - Fallback to generated key for local dev
- [ ] **5.2** Build feed writer integration
  - Create topic from site name/identifier
  - Use `window.swarm.makeFeedWriter('sequence', topic, signer)`
  - Update feed via `writer.upload()`
- [ ] **5.3** Implement feed manifest creation
  - Call `window.swarm.createFeedManifest()` on first publish
  - Store manifest reference in localStorage
- [ ] **5.4** Create "My Site URL" display
  - Show permanent `bzz://<manifest>/` URL
  - Copy button for sharing
- [ ] **5.5** Implement site update flow
  - Re-upload files → get new reference
  - Update feed → same URL, new content
- [ ] **5.6** Handle first publish vs update scenarios

#### Deliverables:
- Persistent `bzz://` URL that survives updates
- Wallet address = site ownership
- Seamless update experience

---

### Phase 6: Polish & UX (Sprint 6)
**Goal:** Refine the user experience and visual design

#### Tasks:
- [ ] **6.1** Implement onboarding flow for new users
  - Detect first visit
  - Guide through wallet connection
  - Explain stamps and publishing
- [ ] **6.2** Add animations and micro-interactions
  - Page load transitions
  - File operation feedback
  - Upload progress animations
- [ ] **6.3** Create loading states and skeleton screens
- [ ] **6.4** Implement responsive design for various screen sizes
- [ ] **6.5** Add keyboard shortcuts for power users
- [ ] **6.6** Add helpful tooltips and error recovery guidance
- [ ] **6.7** Implement "no stamp" flow
  - Detect error 4901
  - Guide user to browser settings to acquire stamp

#### Deliverables:
- Polished, distinctive UI
- Smooth user experience
- Clear guidance for all scenarios

---

### Phase 7: Testing & Deployment (Sprint 7)
**Goal:** Test thoroughly and deploy to Swarm

#### Tasks:
- [ ] **7.1** Test in Freedom Browser with real `window.swarm`
- [ ] **7.2** Verify upload/download cycle works correctly
- [ ] **7.3** Test feed updates maintain URL stability
- [ ] **7.4** Test with various file types and sizes
- [ ] **7.5** Optimize bundle size for fast loading from Swarm
- [ ] **7.6** Deploy Swarm Cities itself to Swarm
- [ ] **7.7** Create feed manifest for the app itself
- [ ] **7.8** Document the app's Swarm hash for distribution

#### Deliverables:
- Fully tested application
- Live deployment on Swarm network
- Distribution-ready Swarm hash

---

## Technical Stack

| Component | Technology |
|-----------|------------|
| Framework | Vite + React + TypeScript |
| Swarm (Production) | `window.swarm` API (Freedom Browser) |
| Swarm (Dev) | `@ethersphere/bee-js` + local node |
| Wallet Connection | wagmi + viem + RainbowKit |
| Code Editor | Monaco Editor or CodeMirror |
| Styling | CSS with custom properties |
| State Management | React Context |
| Build Output | Static files (HTML/JS/CSS) |

---

## Swarm Service Abstraction

The app uses an abstraction layer to work in both environments:

```typescript
// src/services/swarm.ts

export async function uploadSite(files: File[]): Promise<UploadResult> {
  if (window.swarm) {
    // Production: Freedom Browser
    const stamp = await window.swarm.getUsableStamp()
    return window.swarm.uploadFiles(stamp.batchId, files, {
      indexDocument: 'index.html'
    })
  } else {
    // Development: Local Bee node
    const bee = new Bee('http://localhost:1633')
    const batchId = localStorage.getItem('dev-batch-id')
    return bee.uploadFiles(batchId, files, { indexDocument: 'index.html' })
  }
}

export async function publishToFeed(topic: string, ref: string): Promise<string> {
  if (window.swarm) {
    const stamp = await window.swarm.getUsableStamp()
    const signer = await window.swarm.getWalletSigner()
    const writer = window.swarm.makeFeedWriter('sequence', topic, signer)
    await writer.upload(stamp.batchId, ref)
    const manifest = await window.swarm.createFeedManifest(
      stamp.batchId, 'sequence', topic, signer.address
    )
    return manifest.reference
  } else {
    // Local dev implementation with bee-js...
  }
}
```

---

## Error Handling

The app handles `window.swarm` error codes gracefully:

| Code | Meaning | User Message |
|------|---------|--------------|
| `4001` | User rejected permission | "Permission required to publish" |
| `4100` | Unauthorized | "Please grant permission to continue" |
| `4900` | Bee not connected | "Connecting to Swarm network..." |
| `4901` | No postage stamp | "You need a postage stamp. Get one in browser settings." |
| `4902` | Stamp capacity full | "Your stamp is full. Please get a new one." |
| `4903` | Feed not found | *(Expected on first publish, handle silently)* |
| `-32000` | Network error | "Network error. Please try again." |

---

## Key Technical Decisions

### Wallet = Identity
- User's Ethereum wallet address owns their feeds
- No separate "feed keys" to manage or back up
- Signing happens via `window.ethereum` (wallet prompt)

### Browser Manages Stamps
- App calls `window.swarm.getUsableStamp()`
- Browser handles stamp selection, purchase UI
- App just needs to handle "no stamp" error gracefully

### File Paths via File.name
- Each `File` object's `name` property includes the path
- `new File([data], 'images/logo.png')` → served at `/images/logo.png`
- Browser/Swarm preserves directory structure in manifest

### Feed Manifest = Permanent URL
- Created once on first publish via `createFeedManifest()`
- Stored in localStorage
- Same URL serves latest content after updates

---

## Future Enhancements (Post-V1)

| Feature | Description |
|---------|-------------|
| ENS Integration | Human-readable domains for sites |
| Site Directory | Public index of Swarm Cities sites |
| Templates | Pre-built site templates |
| Drag-and-Drop Builder | Visual site construction |
| Markdown Support | Convert MD to HTML |
| Site Preview | Preview before publishing |
| Version History | Access previous versions via feed |
| Custom Domains | Point ENS names to feed manifests |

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
| `window.swarm` unavailable | Detect and show "Use Freedom Browser" message |
| No postage stamp (4901) | Guide user to browser settings |
| Wallet not connected | Clear prompt with RainbowKit |
| Large file uploads fail | Size limits, clear feedback |
| Network latency | Progress indicators, optimistic UI |

---

## Development Setup

```bash
# Prerequisites
# - Node.js 18+
# - For local testing: Bee node at localhost:1633 with valid postage stamp

# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

### Local Development (without Freedom Browser)

For testing without Freedom Browser, the app falls back to direct bee-js:

1. Run a local Bee node at `localhost:1633`
2. Get a postage stamp batch ID
3. Store it: `localStorage.setItem('dev-batch-id', 'your-batch-id')`
4. The app will use bee-js directly

### Production (Freedom Browser)

In Freedom Browser:
1. `window.swarm` is available
2. Stamps are managed by the browser
3. Wallet signing via `window.ethereum`

---

## Related Documentation

| Document | Description |
|----------|-------------|
| `window-swarm-api-spec-v1.md` | Finalized API specification |
| `freedom-browser-integration.md` | Initial integration requirements |
| `o5-swarm-website-builder.md` | Original design document |

---

*Document Version: 2.0*  
*Last Updated: December 2024*
