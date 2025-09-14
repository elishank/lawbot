// Load environment variables
require('dotenv').config();

// Import our Serper integration
const { detectLegalResearchQuery, serperKenyaLawSearch } = require('./lib/serper.ts');

// Test the complete legal research flow
const testLegalResearch = async () => {
  const testQueries = [
    "Bell v Moi case analysis",
    "Republic v John Smith 2013",
    "What is constitutional law?", // Should NOT trigger web search
    "kenyalaw.org case citation [2013] KESC 23"
  ];
  
  console.log('🔍 Testing Smart Legal Research Detection:\n');
  
  for (const query of testQueries) {
    console.log(`Query: "${query}"`);
    
    try {
      // Test detection
      const needsWebSearch = detectLegalResearchQuery(query);
      console.log(`Detection: ${needsWebSearch ? '✅ Legal research needed' : '❌ Regular chat query'}`);
      
      if (needsWebSearch) {
        console.log('🌐 Searching Kenyan legal documents...');
        const content = await serperKenyaLawSearch(query);
        console.log(`Content found: ${content.length > 0 ? '✅ Yes' : '❌ None'}`);
        if (content.length > 100) {
          console.log(`Preview: ${content.substring(0, 100)}...`);
        }
      }
      
      console.log('---\n');
    } catch (error) {
      console.log(`❌ Error: ${error.message}\n---\n`);
    }
  }
  
  console.log('🎉 Legal research enhancement test complete!');
};

testLegalResearch();
