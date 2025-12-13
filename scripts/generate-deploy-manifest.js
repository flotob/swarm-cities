/**
 * Generate deploy-manifest.json after build
 * 
 * This manifest lists all files in the dist folder so the app
 * can self-deploy to Swarm.
 */

import { readdir, stat, writeFile } from 'fs/promises'
import { join, relative } from 'path'
import { fileURLToPath } from 'url'
import { dirname } from 'path'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const distDir = join(__dirname, '..', 'dist')

async function getAllFiles(dir, baseDir = dir) {
  const files = []
  const entries = await readdir(dir, { withFileTypes: true })
  
  for (const entry of entries) {
    const fullPath = join(dir, entry.name)
    
    if (entry.isDirectory()) {
      // Recursively get files from subdirectories
      const subFiles = await getAllFiles(fullPath, baseDir)
      files.push(...subFiles)
    } else {
      // Get relative path from dist folder
      const relativePath = relative(baseDir, fullPath)
      const stats = await stat(fullPath)
      
      files.push({
        path: relativePath,
        size: stats.size,
      })
    }
  }
  
  return files
}

async function generateManifest() {
  console.log('Generating deploy manifest...')
  
  try {
    const files = await getAllFiles(distDir)
    
    // Filter out the manifest itself if it exists from a previous build
    const filteredFiles = files.filter(f => f.path !== 'deploy-manifest.json')
    
    const manifest = {
      name: 'swarm-cities',
      version: process.env.npm_package_version || '0.1.0',
      buildTime: new Date().toISOString(),
      indexDocument: 'index.html',
      files: filteredFiles.map(f => f.path),
      totalSize: filteredFiles.reduce((sum, f) => sum + f.size, 0),
      fileCount: filteredFiles.length,
    }
    
    const manifestPath = join(distDir, 'deploy-manifest.json')
    await writeFile(manifestPath, JSON.stringify(manifest, null, 2))
    
    console.log(`✓ Generated deploy-manifest.json`)
    console.log(`  Files: ${manifest.fileCount}`)
    console.log(`  Total size: ${(manifest.totalSize / 1024).toFixed(1)} KB`)
    
  } catch (error) {
    if (error.code === 'ENOENT') {
      console.error('Error: dist folder not found. Run "npm run build" first.')
    } else {
      console.error('Error generating manifest:', error)
    }
    process.exit(1)
  }
}

generateManifest()

