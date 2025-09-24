// Email extraction core functionality

/**
 * Extract emails from the current page
 * @returns {string[]} Array of unique email addresses
 */
export function extractEmailsFromPage() {
  const emails = new Set()
  
  // 1. Extract from visible text content
  const visibleEmails = extractFromVisibleText()
  visibleEmails.forEach(email => emails.add(email))
  
  // 2. Extract from HTML attributes (href, data attributes, etc.)
  const attributeEmails = extractFromAttributes()
  attributeEmails.forEach(email => emails.add(email))
  
  // 3. Extract from hidden elements and comments
  const hiddenEmails = extractFromHiddenContent()
  hiddenEmails.forEach(email => emails.add(email))
  
  // 4. Apply filtering and validation
  const validEmails = Array.from(emails)
    .filter(isValidEmail)
    .filter(email => !isBlacklistedEmail(email))
    .sort()
  
  return validEmails
}

/**
 * Extract emails from visible text content
 */
function extractFromVisibleText() {
  const emails = []
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  
  // Get all text nodes
  const walker = document.createTreeWalker(
    document.body,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode: function(node) {
        // Skip invisible elements
        const element = node.parentElement
        if (!element) return NodeFilter.FILTER_REJECT
        
        const style = window.getComputedStyle(element)
        if (style.display === 'none' || style.visibility === 'hidden') {
          return NodeFilter.FILTER_REJECT
        }
        
        return NodeFilter.FILTER_ACCEPT
      }
    }
  )
  
  let node
  while (node = walker.nextNode()) {
    const matches = node.textContent.match(emailRegex)
    if (matches) {
      emails.push(...matches)
    }
  }
  
  return emails
}

/**
 * Extract emails from HTML attributes
 */
function extractFromAttributes() {
  const emails = []
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  
  // Check href attributes (mailto links)
  const mailtoLinks = document.querySelectorAll('a[href^="mailto:"]')
  mailtoLinks.forEach(link => {
    const href = link.getAttribute('href')
    const email = href.replace('mailto:', '').split('?')[0] // Remove query parameters
    if (email) emails.push(email)
  })
  
  // Check data attributes and other attributes that might contain emails
  const allElements = document.querySelectorAll('*')
  allElements.forEach(element => {
    // Check all attributes
    for (let attr of element.attributes) {
      const matches = attr.value.match(emailRegex)
      if (matches) {
        emails.push(...matches)
      }
    }
  })
  
  return emails
}

/**
 * Extract emails from hidden content and comments
 */
function extractFromHiddenContent() {
  const emails = []
  const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
  
  // Check HTML source including hidden elements
  const htmlContent = document.documentElement.innerHTML
  const matches = htmlContent.match(emailRegex)
  if (matches) {
    emails.push(...matches)
  }
  
  return emails
}

/**
 * Validate email format
 */
function isValidEmail(email) {
  const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/
  return emailRegex.test(email) && email.length <= 254 // RFC 5321 limit
}

/**
 * Check if email should be filtered out (blacklist)
 */
function isBlacklistedEmail(email) {
  const blacklistPatterns = [
    /^no-?reply@/i,
    /^do-?not-?reply@/i,
    /^noreply@/i,
    /^no_reply@/i,
    /^support@/i,
    /^help@/i,
    /^info@/i,
    /^admin@/i,
    /^webmaster@/i,
    /^postmaster@/i,
    /^example@/i,
    /test@/i,
    /demo@/i,
    /@example\./i,
    /@test\./i,
    /@localhost/i,
    /@127\.0\.0\.1/i
  ]
  
  return blacklistPatterns.some(pattern => pattern.test(email))
}

/**
 * Extract emails from specific website structures (LinkedIn, GitHub, etc.)
 * This can be extended with site-specific extractors
 */
export function extractFromSpecificSites() {
  const hostname = window.location.hostname.toLowerCase()
  
  if (hostname.includes('linkedin.com')) {
    return extractFromLinkedIn()
  } else if (hostname.includes('github.com')) {
    return extractFromGitHub()
  }
  
  return []
}

/**
 * LinkedIn-specific email extraction
 */
function extractFromLinkedIn() {
  const emails = []
  
  // Look for contact info sections
  const contactSections = document.querySelectorAll('[data-test-id*="contact"], .pv-contact-info')
  contactSections.forEach(section => {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
    const matches = section.textContent.match(emailRegex)
    if (matches) {
      emails.push(...matches)
    }
  })
  
  return emails
}

/**
 * GitHub-specific email extraction
 */
function extractFromGitHub() {
  const emails = []
  
  // Look for email in profile sections
  const profileSections = document.querySelectorAll('.vcard-detail, .user-profile-nav')
  profileSections.forEach(section => {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
    const matches = section.textContent.match(emailRegex)
    if (matches) {
      emails.push(...matches)
    }
  })
  
  return emails
}
