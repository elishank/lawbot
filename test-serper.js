/**
 * Test script for Serper.dev integration
 * Run this to verify the legal document search functionality
 */

import { detectLegalResearchQuery, serperKenyaLawSearch, isSerperConfigured } from './lib/serper';

// Test cases for legal research query detection
const testQueries = [
  'Bell v Moi', // Should trigger
  '[2013] KESC 23', // Should trigger  
  'What is constitutional law?', // Should NOT trigger
  'Republic v Kuria court decision', // Should trigger
  'kenyalaw.org case analysis', // Should trigger
  'Hello how are you?', // Should NOT trigger
  'Supreme Court ruling on land rights', // Should trigger
];

console.log('🧪 Testing Serper.dev Integration for LawBot\n');

// Test 1: Query Detection
console.log('📋 Testing Legal Research Query Detection:');
testQueries.forEach(query => {
  const shouldSearch = detectLegalResearchQuery(query);
  console.log(`  "${query}" → ${shouldSearch ? '✅ SEARCH' : '❌ NO SEARCH'}`);
});

// Test 2: API Configuration
console.log('\n🔧 Testing API Configuration:');
console.log(`  Serper API Configured: ${isSerperConfigured() ? '✅ YES' : '❌ NO (add EXPO_PUBLIC_SERPER_API_KEY to .env)'}`);

// Test 3: Sample Search (only if API is configured)
const testSearch = async () => {
  if (isSerperConfigured()) {
    console.log('\n🔍 Testing Sample Legal Document Search:');
    try {
      const result = await serperKenyaLawSearch('Bell v Moi Supreme Court');
      console.log(`  Search Result Length: ${result.length} characters`);
      console.log(`  Contains Court Content: ${result.includes('KENYAN') ? '✅ YES' : '❌ NO'}`);
      if (result.length > 0) {
        console.log(`  Preview: ${result.substring(0, 200)}...`);
      }
    } catch (error) {
      console.log(`  ❌ Search Error: ${error}`);
    }
  } else {
    console.log('\n⚠️ Skipping live search test - API key not configured');
    console.log('  To test live search: Add your Serper API key to .env file');
  }
};

// Run the async test
testSearch().then(() => {
  console.log('\n✅ Serper Integration Test Complete!');
  console.log('\n📝 Next Steps:');
  console.log('  1. Get free API key from: https://serper.dev/dashboard');
  console.log('  2. Add to .env: EXPO_PUBLIC_SERPER_API_KEY=your_key_here');
  console.log('  3. Test with legal queries in the app');
});
