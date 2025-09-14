// Load environment variables from .env file
require('dotenv').config();

// Quick test to verify Serper API key is working
const testSerperConnection = async () => {
  const apiKey = process.env.EXPO_PUBLIC_SERPER_API_KEY;
  
  if (!apiKey || apiKey === 'your_serper_api_key_here') {
    console.log('❌ Please add your Serper.dev API key to .env file');
    return;
  }
  
  try {
    const response = await fetch('https://google.serper.dev/search', {
      method: 'POST',
      headers: {
        'X-API-KEY': apiKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        q: 'kenyalaw.org Bell v Moi',
        gl: 'ke',
        num: 1
      })
    });
    
    if (response.ok) {
      console.log('✅ Serper.dev API connection successful!');
      console.log('🚀 Your LawBot is ready for enhanced legal research!');
    } else {
      console.log('❌ API connection failed. Please check your API key.');
    }
  } catch (error) {
    console.log('❌ Network error. Please check your internet connection.');
  }
};

testSerperConnection();
