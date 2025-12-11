/**
 * Type declarations for window.swarm API
 * Based on window-swarm-api-spec-v1.md
 */

interface StampInfo {
  batchId: string
  depth: number
  amount: string
  bucketDepth: number
  utilization: number
  usable: boolean
  ttl: number
}

interface UploadFilesOptions {
  indexDocument?: string
  errorDocument?: string
}

interface UploadResult {
  reference: string
  tagUid?: number
}

interface FileData {
  data: Uint8Array
  name: string
  contentType: string
}

interface Signer {
  sign(data: Uint8Array): Promise<Signature>
  address: string
}

interface Signature {
  signature: Uint8Array
  v: number
  r: Uint8Array
  s: Uint8Array
}

type FeedType = 'sequence' | 'epoch'

interface FeedWriter {
  upload(postageBatchId: string, reference: string): Promise<string>
}

interface FeedReader {
  download(): Promise<FeedUpdate>
}

interface FeedUpdate {
  reference: string
  timestamp: number
}

interface FeedManifestResult {
  reference: string
}

interface SwarmError extends Error {
  code: number
  data?: unknown
}

interface WindowSwarm {
  // Connection
  isConnected(): Promise<boolean>
  
  // Stamps
  getUsableStamp(): Promise<StampInfo>
  
  // Upload
  uploadFiles(
    postageBatchId: string,
    files: File[],
    options?: UploadFilesOptions
  ): Promise<UploadResult>
  
  uploadData(
    postageBatchId: string,
    data: Uint8Array
  ): Promise<UploadResult>
  
  // Download
  downloadFile(reference: string, path?: string): Promise<FileData>
  downloadData(reference: string): Promise<Uint8Array>
  
  // Signing
  getWalletSigner(): Promise<Signer>
  
  // Feeds
  makeFeedWriter(type: FeedType, topic: string, signer: Signer): FeedWriter
  makeFeedReader(type: FeedType, topic: string, owner: string): FeedReader
  createFeedManifest(
    postageBatchId: string,
    type: FeedType,
    topic: string,
    owner: string
  ): Promise<FeedManifestResult>
  
  // Browser identification
  isFreedomBrowser?: boolean
  version?: string
}

declare global {
  interface Window {
    swarm?: WindowSwarm
  }
}

export {}

