<template>
  <div class="email-extractor">
    <!-- Header -->
    <div class="header">
      <div class="header-content">
        <div class="logo">
          <img src="../assets/icons/icon32.png" alt="Email Extractor Light" />
        </div>
        <div class="title">
          <h1>Email Extractor Light</h1>
          <p>Lightweight Email Extraction Tool</p>
        </div>
        <div class="header-support" @click="openBuyMeACoffee" title="Support the developer ❤️">
          ❤️
        </div>
      </div>
    </div>

    <!-- Main Content -->
    <div class="main-content">
      <!-- Extract Button -->
      <div class="extract-section">
          <button 
            class="extract-btn" 
            @click="extractEmails"
            :disabled="isExtracting"
          >
            <span v-if="!isExtracting">🔍 Extract emails from current page</span>
            <span v-else>⏳ Extracting...</span>
          </button>
          
          <button 
            class="extract-btn secondary-btn" 
            @click="analyzeLinkedInProfiles"
            :disabled="isAnalyzing || !isLinkedInPage"
            v-if="isLinkedInPage"
          >
            <span v-if="!isAnalyzing">🔗 Analyze LinkedIn profile links</span>
            <span v-else>⏳ Analyzing...</span>
          </button>
      </div>


      <!-- Search Filter -->
      <div class="search-section" v-if="hasExtracted">
        <input 
          type="text" 
          v-model="searchQuery"
          placeholder="🔎 Search emails..."
          class="search-input"
        />
        
        <!-- Filter Options -->
        <div class="filter-options">
          <label class="filter-checkbox">
            <input 
              type="checkbox" 
              v-model="filterAutoEmails"
              @change="applyFilters"
            />
            <span>🚫 Filter automated emails (noreply, notifications, etc.)</span>
          </label>
        </div>
      </div>

      <!-- LinkedIn Profiles List -->
      <div class="profile-list" v-if="profileLinks && profileLinks.length > 0">
        <div class="list-header">
          <h3>Found LinkedIn Profiles ({{ profileLinks ? profileLinks.length : 0 }})</h3>
        </div>
        
        <div class="profile-items">
          <div 
            v-for="profile in profileLinks" 
            :key="profile.url"
            class="profile-item"
          >
            <div class="profile-info">
              <div class="profile-name">{{ profile.name }}</div>
              <div class="profile-title">{{ profile.title }}</div>
              <div class="profile-company">{{ profile.company }}</div>
              <a :href="profile.url" target="_blank" class="profile-link">
                🔗 View Profile
              </a>
              <button @click="generateEmailGuesses(profile)" class="guess-email-btn">
                💡 Generate Email Guesses
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Email List -->
      <div class="email-list" v-if="hasExtracted && emails && emails.length > 0">
        <div class="list-header">
          <label class="select-all">
            <input 
              type="checkbox" 
              v-model="selectAll"
            />
            <span>Select All ({{ selectedEmails ? selectedEmails.length : 0 }})</span>
          </label>
        </div>
        
        <div class="email-items">
          <!-- Grouped by domain -->
          <div 
            v-for="(emails, domain) in groupedEmails" 
            :key="domain"
            class="domain-group"
          >
            <div class="domain-header">
              <span class="domain-name">📧 {{ domain }}</span>
              <span class="domain-count">({{ emails ? emails.length : 0 }})</span>
            </div>
            
            <div class="domain-emails">
              <div 
                v-for="email in emails" 
                :key="email"
                class="email-item"
              >
                <label class="email-checkbox">
                  <input 
                    type="checkbox" 
                    v-model="selectedEmails"
                    :value="email"
                  />
                  <span class="email-text">{{ email }}</span>
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Actions -->
      <div class="actions" v-if="emails && emails.length > 0">
        <button 
          class="action-btn copy-btn"
          @click="copyEmails"
          :disabled="!selectedEmails || selectedEmails.length === 0"
        >
          📋 Copy Selected ({{ selectedEmails ? selectedEmails.length : 0 }})
        </button>
        
        <button 
          class="action-btn export-btn"
          @click="exportEmails"
          :disabled="!selectedEmails || selectedEmails.length === 0"
        >
          💾 Export TXT
        </button>
      </div>

      <!-- Empty State - No emails found -->
      <div class="empty-state" v-if="hasExtracted && (!allEmails || allEmails.length === 0) && (!emails || emails.length === 0)">
        <div class="empty-icon">📭</div>
        <h3>No email addresses found</h3>
        <p>No valid email addresses detected on the current page</p>
      </div>

      <!-- Filtered State - All emails filtered -->
      <div class="filtered-empty-state" v-if="hasExtracted && allEmails && allEmails.length > 0 && (!emails || emails.length === 0)">
        <div class="empty-icon">🔍</div>
        <h3>All emails have been filtered</h3>
        <p>Found {{ allEmails ? allEmails.length : 0 }} emails, but all were filtered by the automated email filter</p>
        <p class="hint-text">You can uncheck the filter option above to show all emails</p>
      </div>

      <!-- Initial State -->
      <div class="initial-state" v-if="!hasExtracted">
        <div class="feature-list">
          <div class="feature-item">
            <span class="feature-icon">🔍</span>
            <span>Intelligently extract emails from the page</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">🛡️</span>
            <span>Local processing, privacy protected</span>
          </div>
          <div class="feature-item">
            <span class="feature-icon">📋</span>
            <span>One-click copy or export</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Toast Message -->
    <div v-if="toast.show" :class="['toast', toast.type]">
      {{ toast.message }}
    </div>
    
  </div>
</template>

<script>
import { ref, computed, onMounted } from 'vue'

export default {
  name: 'EmailExtractor',
  setup() {
    // Reactive data
    const emails = ref([])
    const selectedEmails = ref([])
    const searchQuery = ref('')
    const isExtracting = ref(false)
    const isAnalyzing = ref(false)
    const hasExtracted = ref(false)
    const currentUrl = ref('')
    const profileLinks = ref([])
    const filterAutoEmails = ref(false)
    const allEmails = ref([]) // Store all unfiltered emails
    const toast = ref({ show: false, message: '', type: 'success' })
    
    // Computed
    const isLinkedInPage = computed(() => {
      return currentUrl.value.includes('linkedin.com')
    })
    
    const filteredEmails = computed(() => {
      if (!emails.value || emails.value.length === 0) return []
      if (!searchQuery.value) return emails.value
      return emails.value.filter(email => 
        email.toLowerCase().includes(searchQuery.value.toLowerCase())
      )
    })
    
    const groupedEmails = computed(() => {
      if (!filteredEmails.value || filteredEmails.value.length === 0) return {}
      
      const groups = {}
      filteredEmails.value.forEach(email => {
        const domain = email.split('@')[1] || 'unknown'
        if (!groups[domain]) {
          groups[domain] = []
        }
        groups[domain].push(email)
      })
      
      // Sort by domain, domains with more emails first
      const sortedGroups = Object.entries(groups)
        .sort((a, b) => b[1].length - a[1].length)
        .reduce((acc, [domain, emails]) => {
          acc[domain] = emails.sort() // Also sort emails within domain
          return acc
        }, {})
      
      return sortedGroups
    })
    
    const selectAll = computed({
      get: () => {
        const filtered = filteredEmails.value || []
        const selected = selectedEmails.value || []
        return selected.length === filtered.length && filtered.length > 0
      },
      set: (value) => {
        if (value) {
          selectedEmails.value = [...(filteredEmails.value || [])]
        } else {
          selectedEmails.value = []
        }
      }
    })
    
    // Methods
    const showToast = (message, type = 'success') => {
      toast.value = { show: true, message, type }
      setTimeout(() => {
        toast.value.show = false
      }, 3000)
    }
    
    const extractEmails = async () => {
      isExtracting.value = true
      hasExtracted.value = true
      
      try {
        // Get current tab
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        currentUrl.value = new URL(tab.url).hostname
        
        // Check if current page can be scripted
        if (tab.url.startsWith('chrome://')) {
          // throw new Error('Cannot script chrome:// pages')
          return;
        }
        
        if (tab.url.includes('chrome.google.com/webstore')) {
          // throw new Error('The extensions gallery cannot be scripted')
          return;
        }
        
        if (tab.url.startsWith('chrome-extension://')) {
          // throw new Error('Cannot script extension pages')
          return;
        }
        
        // Direct injection approach - inject the extraction code directly
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            // Inline email extraction function
            function extractEmailsFromPage() {
              const emails = new Set()
              const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g
              
              // 1. Extract from visible text
              const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                {
                  acceptNode: function(node) {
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
                  matches.forEach(email => emails.add(email))
                }
              }
              
              // 2. Extract from mailto links (enhanced)
              const mailtoLinks = document.querySelectorAll('a[href^="mailto:"], [href*="mailto:"]')
              mailtoLinks.forEach(link => {
                const href = link.getAttribute('href') || ''
                if (href.includes('mailto:')) {
                  const email = href.replace('mailto:', '').split('?')[0].split('&')[0]
                  if (email && email.includes('@')) {
                    emails.add(email)
                  }
                }
              })
              
              // Also check for mailto in all href attributes
              const allLinks = document.querySelectorAll('a[href]')
              allLinks.forEach(link => {
                const href = link.getAttribute('href') || ''
                const text = link.textContent || ''
                
                // Check href for mailto
                if (href.includes('mailto:')) {
                  const email = href.replace('mailto:', '').split('?')[0].split('&')[0]
                  if (email && email.includes('@')) {
                    emails.add(email)
                  }
                }
                
                // Check text content for email patterns
                const textMatches = text.match(emailRegex)
                if (textMatches) {
                  textMatches.forEach(email => emails.add(email))
                }
              })
              
              // 3. Enhanced search in specific areas
              // Check footer areas specifically
              const footerSelectors = [
                'footer', '.footer', '#footer',
                '.contact', '.contact-info', 
                '.support', '.help',
                '[class*="footer"]', '[id*="footer"]',
                '[class*="contact"]', '[id*="contact"]'
              ]
              
              footerSelectors.forEach(selector => {
                try {
                  const elements = document.querySelectorAll(selector)
                  elements.forEach(element => {
                    const text = element.textContent || ''
                    const innerHTML = element.innerHTML || ''
                    
                    // Check text content
                    const textMatches = text.match(emailRegex)
                    if (textMatches) {
                      textMatches.forEach(email => emails.add(email))
                    }
                    
                    // Check innerHTML for mailto links
                    const mailtoMatches = innerHTML.match(/mailto:([^"'\s>]+)/gi)
                    if (mailtoMatches) {
                      mailtoMatches.forEach(match => {
                        const email = match.replace('mailto:', '').split('?')[0]
                        if (email && email.includes('@')) {
                          emails.add(email)
                        }
                      })
                    }
                  })
                } catch (e) {
                  // Skip if selector fails
                }
              })
              
              // 4. Extract from HTML source (hidden emails)  
              const htmlContent = document.documentElement.innerHTML
              const hiddenMatches = htmlContent.match(emailRegex)
              if (hiddenMatches) {
                hiddenMatches.forEach(email => emails.add(email))
              }
              
              // Also search for mailto patterns in HTML source
              const mailtoInSource = htmlContent.match(/mailto:([^"'\s>]+)/gi)
              if (mailtoInSource) {
                mailtoInSource.forEach(match => {
                  const email = match.replace('mailto:', '').split('?')[0].split('&')[0]
                  if (email && email.includes('@')) {
                    emails.add(email)
                  }
                })
              }
              
              // 5. Site-specific extraction
              const hostname = window.location.hostname.toLowerCase()
              if (hostname.includes('linkedin.com')) {
                // LinkedIn-specific selectors
                const linkedinSelectors = [
                  '[data-test-id*="contact"]',
                  '.pv-contact-info',
                  '.pv-contact-info__contact-item',
                  '.ci-email',
                  '.pv-contact-info__contact-link',
                  '[data-control-name="contact_see_more"]',
                  '.contact-link',
                  '.contact-email',
                  '.profile-contact-links',
                  '.artdeco-button--primary[href^="mailto:"]',
                  'a[href^="mailto:"]'
                ]
                
                linkedinSelectors.forEach(selector => {
                  try {
                    const elements = document.querySelectorAll(selector)
                    elements.forEach(element => {
                      // Check element text
                      const text = element.textContent || ''
                      const textMatches = text.match(emailRegex)
                      if (textMatches) {
                        textMatches.forEach(email => emails.add(email))
                      }
                      
                      // Check href attributes specifically
                      if (element.href && element.href.startsWith('mailto:')) {
                        const email = element.href.replace('mailto:', '').split('?')[0]
                        if (email) emails.add(email)
                      }
                      
                      // Check data attributes
                      for (let attr of element.attributes) {
                        if (attr.value.includes('@')) {
                          const attrMatches = attr.value.match(emailRegex)
                          if (attrMatches) {
                            attrMatches.forEach(email => emails.add(email))
                          }
                        }
                      }
                    })
                  } catch (e) {
                    // Skip if selector fails
                  }
                })
                
                // Special handling for LinkedIn messaging/email buttons
                const messageButtons = document.querySelectorAll('[data-control-name*="message"], [data-control-name*="email"]')
                messageButtons.forEach(button => {
                  const onclick = button.getAttribute('onclick') || ''
                  const href = button.getAttribute('href') || ''
                  const dataValue = button.getAttribute('data-value') || ''
                  
                  [onclick, href, dataValue].forEach(attr => {
                    if (attr) {
                      const matches = attr.match(emailRegex)
                      if (matches) {
                        matches.forEach(email => emails.add(email))
                      }
                    }
                  })
                })
              }
              
              // 6. Filter and validate (only basic validation, no blacklist here)
              // Blacklist filtering is now handled in the frontend UI, not here
              
              const validEmails = Array.from(emails).filter(email => {
                // Validate format
                const isValid = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}$/.test(email) && email.length <= 254
                if (!isValid) return false
                
                // Filter out image/asset files that match email pattern
                const fileExtensions = /\.(png|jpg|jpeg|gif|svg|webp|ico|css|js|json|xml|pdf|doc|docx|zip|rar)$/i
                if (fileExtensions.test(email)) return false
                
                // Filter out obvious asset/resource patterns
                const assetPatterns = [
                  /@\d+x\./i,  // @2x.png, @3x.png etc.
                  /upsell-/i,  // LinkedIn upsell images
                  /applicant-list-/i,  // LinkedIn applicant images
                  /facepile@/i,  // LinkedIn facepile images
                  /-hair@/i,    // LinkedIn hair images
                  /icon@/i,     // icon images
                  /logo@/i,     // logo images
                  /avatar@/i,   // avatar images
                ]
                const isAsset = assetPatterns.some(pattern => pattern.test(email))
                if (isAsset) return false
                
                // Do not apply blacklist here, let frontend UI handle it
                return true
              }).sort()
              
              return {
                success: true,
                emails: validEmails,
                url: window.location.href,
                title: document.title
              }
            }
            
            // Execute extraction
            return extractEmailsFromPage()
          }
        })
        
        if (results && results[0] && results[0].result) {
          const result = results[0].result
          if (result.success && result.emails) {
            allEmails.value = result.emails // Save all emails
            applyFilters() // Apply filter
            showToast(`Successfully extracted ${allEmails.value.length} emails`)
          } else {
            emails.value = []
            allEmails.value = []
            showToast('No email addresses found', 'warning')
          }
        } else {
          emails.value = []
          allEmails.value = []
          showToast('An error occurred during extraction', 'error')
        }
        
      } catch (error) {
        console.error('Failed to extract emails:', error)
        
        // Handle specific error types
        if (error.message.includes('Cannot access')) {
          showToast('Cannot access this page, please use on a regular webpage', 'error')
        } else if (error.message.includes('extensions gallery')) {
          showToast('Cannot be used on the Chrome Web Store page, please use on a regular webpage', 'error')
        } else if (error.message.includes('chrome://')) {
          showToast('Cannot be used on Chrome internal pages, please use on a regular webpage', 'error')
        } else if (error.message.includes('scripted')) {
          showToast('This page does not allow script injection, please try another webpage', 'error')
        } else {
          showToast('Extraction failed, please try again', 'error')
        }
      } finally {
        isExtracting.value = false
      }
    }
    
    const toggleSelectAll = () => {
      if (selectAll.value) {
        selectedEmails.value = [...filteredEmails.value]
      } else {
        selectedEmails.value = []
      }
    }
    
    const copyEmails = async () => {
      try {
        const emailText = (selectedEmails.value || []).join('\n')
        await navigator.clipboard.writeText(emailText)
        showToast(`Copied ${selectedEmails.value ? selectedEmails.value.length : 0} emails to clipboard`)
      } catch (error) {
        console.error('Copy failed:', error)
        showToast('Copy failed', 'error')
      }
    }
    
    const exportEmails = () => {
      const emailText = (selectedEmails.value || []).join('\n')
      const blob = new Blob([emailText], { type: 'text/plain' })
      const url = URL.createObjectURL(blob)
      
      const a = document.createElement('a')
      a.href = url
      a.download = `emails_${currentUrl.value}_${new Date().toISOString().slice(0, 10)}.txt`
      a.click()
      
      URL.revokeObjectURL(url)
      showToast(`Exported ${selectedEmails.value ? selectedEmails.value.length : 0} emails`)
    }
    
    const generateEmailGuesses = (profile) => {
      try {
        const nameParts = profile.name.toLowerCase().split(' ').filter(part => part.length > 0)
        const firstName = nameParts[0] || ''
        const lastName = nameParts[nameParts.length - 1] || ''
        
        // Try to extract domain from company info
        const company = profile.company.toLowerCase()
        const commonDomains = ['.com', '.org', '.net', '.co', '.io']
        
        // Generate possible domains
        const possibleDomains = []
        
        // Clean company name
        const cleanCompany = company
          .replace(/inc\.|ltd\.|llc|corp\.|corporation|company|co\.|group|international|global|technologies|tech|software|solutions/gi, '')
          .replace(/[^a-z0-9]/g, '')
          .trim()
        
        if (cleanCompany) {
          commonDomains.forEach(domain => {
            possibleDomains.push(cleanCompany + domain)
          })
        }
        
        // If no company domain found, use generic domains
        if (possibleDomains.length === 0) {
          possibleDomains.push('company.com', 'email.com')
        }
        
        // Generate email formats
        const emailGuesses = []
        
        possibleDomains.forEach(domain => {
          if (firstName && lastName) {
            emailGuesses.push(`${firstName}.${lastName}@${domain}`)
            emailGuesses.push(`${firstName}${lastName}@${domain}`)
            emailGuesses.push(`${firstName.charAt(0)}${lastName}@${domain}`)
            emailGuesses.push(`${lastName}.${firstName}@${domain}`)
            emailGuesses.push(`${firstName}@${domain}`)
            emailGuesses.push(`${lastName}@${domain}`)
          }
        })
        
        // Remove duplicates and limit number
        const uniqueGuesses = [...new Set(emailGuesses)].slice(0, 8)
        
        // Add guessed emails to email list
        allEmails.value = [...allEmails.value, ...uniqueGuesses]
        applyFilters() // Re-apply filter
        
        showToast(`Generated ${uniqueGuesses.length} possible emails for ${profile.name}`, 'warning')
        
      } catch (error) {
        console.error('Failed to generate email guesses:', error)
        showToast('Generation failed, please try again', 'error')
      }
    }

    const analyzeLinkedInProfiles = async () => {
      isAnalyzing.value = true
      
      try {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
        
        const results = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: () => {
            // Analyze LinkedIn profile links
            const profileData = []
            
            // Find all profile links
            const profileSelectors = [
              'a[href*="/in/"]',
              '.search-result__result-link',
              '.actor-name',
              '.search-result-person',
              '.entity-result__title-text a'
            ]
            
            const profileLinks = new Set()
            
            profileSelectors.forEach(selector => {
              try {
                const elements = document.querySelectorAll(selector)
                elements.forEach(element => {
                  if (element.href && element.href.includes('/in/')) {
                    const profileUrl = element.href.split('?')[0] // Remove query params
                    profileLinks.add(profileUrl)
                    
                    // Try to extract related info
                    const card = element.closest('.search-result, .entity-result, .reusable-search__result')
                    if (card) {
                      const name = card.querySelector('.actor-name, .entity-result__title-text, h3')?.textContent?.trim()
                      const title = card.querySelector('.subline-level-1, .entity-result__primary-subtitle')?.textContent?.trim()
                      const company = card.querySelector('.subline-level-2, .entity-result__secondary-subtitle')?.textContent?.trim()
                      
                      profileData.push({
                        url: profileUrl,
                        name: name || 'Unknown',
                        title: title || '',
                        company: company || '',
                        hasContactInfo: false // Needs further checking
                      })
                    }
                  }
                })
              } catch (e) {
                // Skip failed selectors
              }
            })
            
            return {
              success: true,
              profileCount: profileLinks.size,
              profiles: profileData,
              message: `Found ${profileLinks.size} LinkedIn profiles`
            }
          }
        })
        
        if (results && results[0] && results[0].result) {
          const result = results[0].result
          profileLinks.value = result.profiles || []
          showToast(result.message || `Analysis complete, found ${result.profileCount} profiles`)
        }
        
      } catch (error) {
        console.error('Failed to analyze LinkedIn profiles:', error)
        showToast('Analysis failed, please try again', 'error')
      } finally {
        isAnalyzing.value = false
      }
    }
    
    const applyFilters = () => {
      let filteredEmails = [...(allEmails.value || [])]
      
      if (filterAutoEmails.value) {
        const blacklistPatterns = [
          // No-reply patterns (more comprehensive)
          /no-?reply/i,           // Matches any email containing noreply
          /do-?not-?reply/i,      // Matches do-not-reply, donotreply, etc.
          /noreply/i,             // Matches noreply
          /no-?reply/i,           // 匹配任何包含 noreply 的邮箱
          /do-?not-?reply/i,      // 匹配 do-not-reply, donotreply 等
          /noreply/i,             // 匹配 noreply
          /-noreply@/i,           // 匹配 xxx-noreply@
          /noreply-/i, 
          /no_reply/i,            // 匹配 noreply-xxx@
          
          // System/automated emails
          /^admin@/i,
          /^webmaster@/i,
          /^postmaster@/i,
          /^system@/i,
          /^daemon@/i,
          /^mailer@/i,
          /^bounce@/i,
          /notification/i,         // 匹配 notifications@, notification@
          /notice@/i,             // 匹配 notice@
          
          // Test/example patterns
          /^example@/i,
          /test@/i,
          /demo@/i,
          /@example\./i,
          /@test\./i,
          /@localhost/i,
          
          // Marketing/automated patterns
          /marketing@/i,
          /automated@/i,
          /auto@/i,
          /-auto@/i,
          /reports@/i,
          /welcome@/i
        ]
        
        const originalCount = filteredEmails?.length || 0
        filteredEmails = (filteredEmails || []).filter(email => {
          return !blacklistPatterns.some(pattern => pattern.test(email))
        })
        
        const filteredCount = originalCount - (filteredEmails?.length || 0)
        if (filteredCount > 0) {
          console.log(`Filtered out ${filteredCount} automated emails`)
        }
      }
      
      emails.value = filteredEmails || []
      selectedEmails.value = [...(filteredEmails || [])] // Reselect all filtered emails
    }
    
    // Open Buy Me a Coffee page
    const openBuyMeACoffee = () => {
      chrome.tabs.create({
        url: 'https://www.buymeacoffee.com/fgcui'
      })
    }
    
    // Lifecycle
    onMounted(() => {
      // You can check for cached extraction results on initialization
    })
    
    return {
      emails,
      selectedEmails,
      searchQuery,
      isExtracting,
      isAnalyzing,
      hasExtracted,
      currentUrl,
      profileLinks,
      toast,
      isLinkedInPage,
      filteredEmails,
      groupedEmails,
      selectAll,
      extractEmails,
      analyzeLinkedInProfiles,
      generateEmailGuesses,
      filterAutoEmails,
      applyFilters,
      openBuyMeACoffee,
      copyEmails,
      exportEmails
    }
  }
}
</script>

<style scoped>
.email-extractor {
  width: 380px;
  height: 520px; /* Reduced height for better fit */
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  position: relative;
  display: flex;
  flex-direction: column;
  overflow: hidden; /* Prevent overflow */
}

.header {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  padding: 15px 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.header-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.header-support {
  font-size: 18px;
  cursor: pointer;
  opacity: 0.8;
  transition: all 0.2s ease;
  padding: 4px;
  border-radius: 50%;
  user-select: none;
}

.header-support:hover {
  opacity: 1;
  transform: scale(1.2);
  background: rgba(255, 255, 255, 0.1);
}

.logo img {
  width: 32px;
  height: 32px;
}

.title h1 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
  color: white;
}

.title p {
  margin: 0;
  font-size: 12px;
  color: rgba(255, 255, 255, 0.8);
}

.main-content {
  padding: 20px;
  background: white;
  flex: 1;
  overflow-y: auto;
  height: calc(100% - 60px); /* Only reserve space for header */
}

.extract-section {
  margin-bottom: 20px;
}

.extract-btn {
  width: 100%;
  padding: 12px 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.extract-btn:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.3);
}

.extract-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.secondary-btn {
  background: #28a745 !important;
  margin-top: 8px;
}

.secondary-btn:hover:not(:disabled) {
  background: #218838 !important;
}

.stats {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px 16px;
  margin-bottom: 16px;
}

.stat-item {
  display: flex;
  justify-content: space-between;
  margin-bottom: 4px;
  font-size: 13px;
}

.stat-label {
  color: #666;
}

.stat-value {
  font-weight: 500;
  color: #333;
}

.search-section {
  margin-bottom: 16px;
}

.search-input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 14px;
  box-sizing: border-box;
}

.search-input:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.1);
}

.filter-options {
  margin-top: 8px;
}

.filter-checkbox {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #666;
  cursor: pointer;
  user-select: none;
}

.filter-checkbox input[type="checkbox"] {
  margin: 0;
}

.filter-checkbox span {
  line-height: 1.3;
}

.email-list {
  max-height: 350px; /* Increased to show more emails in larger container */
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 6px;
  margin-bottom: 16px;
}

.list-header {
  padding: 8px 12px;
  background: #f8f9fa;
  border-bottom: 1px solid #eee;
  font-size: 13px;
}

.select-all {
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
}

.email-items {
  max-height: 310px; /* Increased to show more emails in each domain group */
  overflow-y: auto;
}

.email-item {
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
}

.email-item:last-child {
  border-bottom: none;
}

.email-checkbox {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 13px;
}

.email-text {
  flex: 1;
  word-break: break-all;
}

.actions {
  display: flex;
  gap: 10px;
  margin-bottom: 20px; /* Add margin to separate from bottom content */
  position: relative;
  z-index: 5; /* Ensure actions are above other content */
}

.action-btn {
  flex: 1;
  padding: 10px 16px;
  border: none;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
}

.copy-btn {
  background: #28a745;
  color: white;
}

.copy-btn:hover:not(:disabled) {
  background: #218838;
}

.export-btn {
  background: #007bff;
  color: white;
}

.export-btn:hover:not(:disabled) {
  background: #0056b3;
}

.action-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.empty-state, .initial-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-state h3 {
  margin: 0 0 8px;
  font-size: 16px;
  color: #333;
}

.empty-state p {
  margin: 0;
  font-size: 14px;
}

.show-filtered-btn {
  margin-top: 10px;
  padding: 8px 16px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 12px;
  transition: all 0.2s ease;
}

.show-filtered-btn:hover {
  background: #5a6fd8;
  transform: translateY(-1px);
}

.filtered-empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}

.filtered-empty-state .empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.filtered-empty-state h3 {
  margin: 0 0 8px;
  color: #333;
  font-size: 16px;
}

.filtered-empty-state p {
  margin: 0 0 8px;
  font-size: 14px;
  line-height: 1.4;
}

.filtered-empty-state .hint-text {
  color: #888;
  font-size: 13px;
  font-style: italic;
}

.feature-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 10px;
  text-align: left;
  font-size: 14px;
}

.feature-icon {
  font-size: 18px;
}

.toast {
  position: absolute;
  bottom: 20px;
  left: 20px;
  right: 20px;
  padding: 12px 16px;
  border-radius: 6px;
  color: white;
  font-size: 13px;
  font-weight: 500;
  z-index: 1000;
  animation: slideUp 0.3s ease;
}

.toast.success {
  background: #28a745;
}

.toast.warning {
  background: #ffc107;
  color: #333;
}

.toast.error {
  background: #dc3545;
}

@keyframes slideUp {
  from {
    transform: translateY(100%);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

/* Scrollbar styling */
.email-items::-webkit-scrollbar {
  width: 6px;
}

.email-items::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.email-items::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.email-items::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}

/* Domain Group Styles */
.domain-group {
  margin-bottom: 8px;
}

.domain-group:last-child {
  margin-bottom: 0;
}

.domain-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
  border-left: 3px solid #667eea;
  font-weight: 600;
  font-size: 12px;
  color: #495057;
  border-radius: 4px 4px 0 0;
  margin-bottom: 2px;
}

.domain-name {
  display: flex;
  align-items: center;
  gap: 4px;
}

.domain-count {
  color: #667eea;
  font-weight: 500;
}

.domain-emails {
  margin-left: 8px;
  border-left: 2px solid #e9ecef;
  padding-left: 4px;
}

.domain-emails .email-item {
  padding: 6px 8px;
  border-bottom: 1px solid #f8f9fa;
  margin-bottom: 1px;
  border-radius: 3px;
}

.domain-emails .email-item:hover {
  background-color: #f8f9fa;
}

.domain-emails .email-item:last-child {
  border-bottom: none;
  margin-bottom: 0;
}

/* Profile List Styles */
.profile-list {
  max-height: 250px;
  overflow-y: auto;
  border: 1px solid #eee;
  border-radius: 6px;
  margin-bottom: 16px;
}

.profile-items {
  max-height: 200px;
  overflow-y: auto;
}

.profile-item {
  padding: 12px;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s ease;
}

.profile-item:hover {
  background-color: #f8f9fa;
}

.profile-item:last-child {
  border-bottom: none;
}

.profile-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-name {
  font-weight: 600;
  font-size: 14px;
  color: #333;
}

.profile-title {
  font-size: 12px;
  color: #666;
}

.profile-company {
  font-size: 11px;
  color: #888;
}

.profile-link {
  font-size: 11px;
  color: #0a66c2;
  text-decoration: none;
  margin-top: 4px;
  display: inline-block;
}

.profile-link:hover {
  text-decoration: underline;
}

.guess-email-btn {
  background: #ffc107;
  color: #333;
  border: none;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 10px;
  cursor: pointer;
  margin-top: 4px;
  transition: background-color 0.2s ease;
}

.guess-email-btn:hover {
  background: #e0a800;
}

</style>
