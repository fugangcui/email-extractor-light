import fs from 'fs-extra'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const sourceDir = path.join(__dirname, 'src')
const distDir = path.join(__dirname, 'dist')

async function buildExtension() {
  try {
    console.log('🚀 Building Email Extractor Light extension...')
    
    // First run vite build
    const { exec } = await import('child_process')
    const util = await import('util')
    const execPromise = util.promisify(exec)
    
    await execPromise('npm run build')
    
    // Copy static files
    console.log('📁 Copying static files...')
    
    // Copy manifest.json
    await fs.copy(
      path.join(sourceDir, 'manifest.json'),
      path.join(distDir, 'manifest.json')
    )
    
    // Copy icons
    if (await fs.pathExists(path.join(sourceDir, 'assets', 'icons'))) {
      await fs.copy(
        path.join(sourceDir, 'assets', 'icons'),
        path.join(distDir, 'assets', 'icons')
      )
    }
    
    // Copy popup.html from Vite build output
    const popupIndexPath = path.join(distDir, 'src', 'popup', 'index.html')
    const popupTargetPath = path.join(distDir, 'popup.html')
    
    if (await fs.pathExists(popupIndexPath)) {
      await fs.copy(popupIndexPath, popupTargetPath)
      console.log('📄 Copied popup.html to root directory')
    } else {
      console.log('⚠️ Warning: popup/index.html not found in dist directory')
    }
    
    console.log('✅ Extension built successfully!')
    console.log('📦 Files ready in dist/ directory')
    
  } catch (error) {
    console.error('❌ Build failed:', error)
    process.exit(1)
  }
}

buildExtension()
