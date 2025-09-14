/**
 * Serper.dev API Integration for Kenyan Legal Document Access
 * 
 * This module provides intelligent web search and content scraping specifically
 * optimized for Kenyan court documents and legal research.
 * 
 * Features:
 * - Smart detection of legal research queries
 * - Dual API approach: Search + Content Scraping
 * - Kenya-specific geo-targeting
 * - Full court document content extraction
 * - Silent failure support (graceful degradation)
 */

import Constants from 'expo-constants';

// Serper.dev API Configuration
const SERPER_API_KEY = Constants.expoConfig?.extra?.EXPO_PUBLIC_SERPER_API_KEY || 
                      process.env.EXPO_PUBLIC_SERPER_API_KEY;

const SERPER_SEARCH_URL = 'https://google.serper.dev/search';
const SERPER_SCRAPE_URL = 'https://scrape.serper.dev';

// Kenya-specific search configuration
const KENYA_SEARCH_CONFIG = {
  gl: 'ke',  // Kenya geo-location
  hl: 'en',  // English language
  num: 5,    // Limit results for efficiency
};

/**
 * Detects if a query requires legal document research
 * @param query - User's input query
 * @returns boolean indicating if web search should be triggered
 */
export function detectLegalResearchQuery(query: string): boolean {
  const legalIndicators = [
    // Case name patterns
    /\b\w+\s+v\.?\s+\w+/i, // "Bell v Moi", "Republic v Smith"
    
    // Citation patterns  
    /\[\d{4}\]/i, // "[2013]"
    /\b\d{4}\s+\w+\s+\d+/i, // "2013 KESC 23"
    
    // Legal website URLs
    /kenyalaw\.org|judiciary\.go\.ke/i,
    
    // Legal research terms
    /case\s+law|court\s+decision|judgment|ruling|precedent|legal\s+analysis/i,
    
    // Specific legal requests
    /analyze\s+case|case\s+summary|legal\s+brief|court\s+held|supreme\s+court|high\s+court|court\s+of\s+appeal/i,
    
    // Kenyan legal institutions
    /chief\s+justice|attorney\s+general|director\s+of\s+public\s+prosecutions/i
  ];
  
  return legalIndicators.some(pattern => pattern.test(query));
}

/**
 * Searches for Kenyan legal documents using Serper.dev
 * @param query - Search query (case name, citation, etc.)
 * @returns Promise<string> - Formatted search results for legal context
 */
async function searchKenyaLegalDocuments(query: string): Promise<string> {
  if (!SERPER_API_KEY || SERPER_API_KEY === 'your_serper_api_key_here') {
    console.log('⚠️ Serper API key not configured - skipping web search');
    return '';
  }

  try {
    // Optimize search query for Kenyan legal documents
    const legalQuery = `${query} site:kenyalaw.org OR site:judiciary.go.ke`;
    
    const response = await fetch(SERPER_SEARCH_URL, {
      method: 'POST',
      headers: {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: legalQuery,
        ...KENYA_SEARCH_CONFIG,
      }),
    });

    if (!response.ok) {
      console.log(`⚠️ Serper search failed: ${response.status}`);
      return '';
    }

    const data = await response.json();
    
    // Extract relevant legal document URLs
    const legalUrls = data.organic?.filter((result: any) => 
      result.link?.includes('kenyalaw.org') || 
      result.link?.includes('judiciary.go.ke')
    ).slice(0, 3); // Limit to top 3 most relevant results

    if (!legalUrls || legalUrls.length === 0) {
      console.log('📄 No Kenyan legal documents found for query');
      return '';
    }

    // Format search results for legal context
    let searchContext = 'KENYAN LEGAL DOCUMENT SEARCH RESULTS:\n\n';
    
    legalUrls.forEach((result: any, index: number) => {
      searchContext += `${index + 1}. ${result.title}\n`;
      searchContext += `   Source: ${result.link}\n`;
      searchContext += `   Summary: ${result.snippet}\n\n`;
    });

    return searchContext;

  } catch (error) {
    console.log('⚠️ Serper search error (silent failure):', error);
    return '';
  }
}

/**
 * Scrapes full content from a Kenyan legal document URL
 * @param url - URL of the legal document to scrape
 * @returns Promise<string> - Full document content
 */
async function scrapeKenyaLegalDocument(url: string): Promise<string> {
  if (!SERPER_API_KEY || SERPER_API_KEY === 'your_serper_api_key_here') {
    return '';
  }

  try {
    const response = await fetch(SERPER_SCRAPE_URL, {
      method: 'POST',
      headers: {
        'X-API-KEY': SERPER_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        url: url,
      }),
    });

    if (!response.ok) {
      console.log(`⚠️ Serper scrape failed for ${url}: ${response.status}`);
      return '';
    }

    const data = await response.json();
    
    // Extract and clean the document content
    const content = data.text || '';
    
    // Basic content cleaning for legal documents
    return content
      .replace(/\s+/g, ' ') // Normalize whitespace
      .replace(/[\r\n]+/g, '\n') // Normalize line breaks
      .trim()
      .substring(0, 8000); // Limit content to prevent token overflow

  } catch (error) {
    console.log(`⚠️ Serper scrape error for ${url}:`, error);
    return '';
  }
}

/**
 * Main function: Intelligent Kenya legal document search and content extraction
 * @param query - User's legal research query
 * @returns Promise<string> - Enhanced legal context or empty string on failure
 */
export async function serperKenyaLawSearch(query: string): Promise<string> {
  try {
    // Step 1: Search for relevant Kenyan legal documents
    const searchResults = await searchKenyaLegalDocuments(query);
    
    if (!searchResults) {
      return '';
    }

    // Step 2: Extract URLs from search results for full content scraping
    const urlMatches = searchResults.match(/Source: (https?:\/\/[^\s]+)/g);
    
    if (!urlMatches || urlMatches.length === 0) {
      // Return search results if no scrapeable URLs found
      return searchResults;
    }

    // Step 3: Scrape full content from the most relevant document
    const primaryUrl = urlMatches[0].replace('Source: ', '');
    const fullContent = await scrapeKenyaLegalDocument(primaryUrl);

    if (fullContent && fullContent.length > 500) {
      // Return full document content if successfully scraped
      return `FULL KENYAN COURT DOCUMENT CONTENT FROM: ${primaryUrl}\n\n${fullContent}`;
    }

    // Fallback to search results if scraping fails
    return searchResults;

  } catch (error) {
    console.log('⚠️ Complete Serper process failed (silent failure):', error);
    return '';
  }
}

/**
 * Quick validation function to check if Serper.dev API is properly configured
 * @returns boolean indicating if API is ready to use
 */
export function isSerperConfigured(): boolean {
  return !!(SERPER_API_KEY && SERPER_API_KEY !== 'your_serper_api_key_here');
}

/**
 * Get usage statistics (for monitoring free tier limits)
 * Note: This is a simple client-side counter, not connected to Serper's actual usage
 */
export class SerperUsageTracker {
  private static dailyCount = 0;
  private static lastResetDate = new Date().toDateString();

  static incrementUsage(): void {
    const today = new Date().toDateString();
    
    if (today !== this.lastResetDate) {
      this.dailyCount = 0;
      this.lastResetDate = today;
    }
    
    this.dailyCount++;
  }

  static getDailyUsage(): number {
    const today = new Date().toDateString();
    
    if (today !== this.lastResetDate) {
      return 0;
    }
    
    return this.dailyCount;
  }

  static isNearLimit(): boolean {
    return this.getDailyUsage() > 80; // ~2400/month = 80/day
  }
}
