// Background script for Email Extractor Light
// Handles extension lifecycle and communication between components

chrome.runtime.onInstalled.addListener(() => {
  console.log('Email Extractor Light installed successfully!')
})

// Listen for messages from content scripts and popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'extractEmails') {
    // This is handled by content script, just pass through
    return true
  }
  
  // Handle other background tasks here if needed
  return true
})
