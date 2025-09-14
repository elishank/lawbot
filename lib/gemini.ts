import { GoogleGenerativeAI } from '@google/generative-ai';
import { detectLegalResearchQuery, serperKenyaLawSearch } from './serper';

const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY!);

// Enhanced model configuration for legal analysis
const model = genAI.getGenerativeModel({ 
  model: "gemini-1.5-flash",
  generationConfig: {
    temperature: 0.15,
    topP: 0.85,
    topK: 40,
    maxOutputTokens: 1200,
  },
});

// Enhanced cleaning function for natural language output
function cleanAndOptimizeResponse(text: string): string {
  let cleaned = text;
  
  // Remove formatting marks
  cleaned = cleaned.replace(/\*/g, '');
  cleaned = cleaned.replace(/#{1,6}\s*/g, '');
  cleaned = cleaned.replace(/^\s*[-•]\s*/gm, '');
  cleaned = cleaned.replace(/\*\*/g, '');
  cleaned = cleaned.replace(/`{1,3}/g, '');
  cleaned = cleaned.replace(/\[|\]/g, '');
  cleaned = cleaned.replace(/_{2,}/g, '');
  
  // Improve paragraph breaks for better readability - enhanced for structured output
  cleaned = cleaned.replace(/([.!?])\s*([A-Z][A-Z\s]{3,})/g, '$1\n\n$2');
  cleaned = cleaned.replace(/(\w)([A-Z][A-Z\s]+:)/g, '$1\n\n$2');
  
  // Add line breaks before key legal analysis sections
  cleaned = cleaned.replace(/(Case Name:|Citation:|Court:|Date:|Parties:|Facts:|Issues:|Decision:|Reasoning:|Rule of Law:|Significance:)/g, '\n\n$1');
  
  // Add line breaks before follow-up sections
  cleaned = cleaned.replace(/(RELATED KENYAN CASES|PRACTICAL APPLICATION|STUDY GUIDANCE)/g, '\n\n$1');
  
  // Clean whitespace but preserve intentional paragraph breaks
  cleaned = cleaned.replace(/[ \t]+/g, ' '); // Only collapse spaces and tabs, not newlines
  cleaned = cleaned.replace(/\n{4,}/g, '\n\n\n'); // Max 3 newlines
  cleaned = cleaned.trim();
  
  return cleaned;
}

// Enhanced retry function with better 503 handling
const retryApiCall = async (fn: () => Promise<any>, maxRetries: number = 5) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (error: any) {
      const errorMessage = error.message?.toLowerCase() || '';
      const is503Error = errorMessage.includes('503') || errorMessage.includes('overloaded');
      
      if (i === maxRetries - 1) {
        // On final attempt, don't throw - return a fallback
        if (is503Error) {
          throw new Error('SERVICE_OVERLOADED');
        }
        throw error;
      }
      
      // Only retry on 503/overload errors
      if (is503Error) {
        const delay = Math.min(1000 * Math.pow(2, i), 10000) + Math.random() * 1000;
        console.log(`API overloaded, retrying in ${delay}ms (attempt ${i + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw error; // Don't retry non-503 errors
      }
    }
  }
};

// Enhanced error message mapping
const getErrorMessage = (error: any): string => {
  const errorMsg = error.message?.toLowerCase() || '';
  
  if (errorMsg.includes('service_overloaded')) {
    return 'The AI service is experiencing high demand. Please try again in a few minutes.';
  }
  if (errorMsg.includes('503') || errorMsg.includes('overload')) {
    return 'The AI service is currently busy. Please try again in a moment.';
  }
  if (errorMsg.includes('quota') || errorMsg.includes('limit')) {
    return 'Daily usage limit reached. Please try again tomorrow.';
  }
  if (errorMsg.includes('network') || errorMsg.includes('connection')) {
    return 'Please check your internet connection and try again.';
  }
  return 'Unable to process your request. Please try again.';
};

// Enhanced function with Kenyan law focus and structured format
export const analyzeLegalCase = async (query: string): Promise<string> => {
  try {
    // NEW: Intelligent detection of legal research needs
    const needsWebSearch = detectLegalResearchQuery(query);
    let courtDocumentContent = '';
    
    if (needsWebSearch) {
      console.log('🔍 Legal research query detected - searching for court documents...');
      // Get full court document content from kenyalaw.org
      courtDocumentContent = await serperKenyaLawSearch(query);
      if (courtDocumentContent) {
        console.log('📄 Court document content retrieved successfully');
      }
    }
    
    // EXISTING: All current prompt logic remains unchanged
    const kenyanLegalPrompt = `
You are a knowledgeable Kenyan legal expert helping law students understand Kenyan jurisprudence and case law. Focus specifically on the Kenyan legal system, the 2010 Constitution, and established precedents from Kenyan courts.

${courtDocumentContent ? `
ACTUAL KENYAN COURT DOCUMENT CONTENT:
${courtDocumentContent}

You now have access to the real court document. Use this authentic content to provide detailed, accurate analysis based on the actual case facts, judicial reasoning, and legal holdings found in the document. Extract specific quotes and references from the judgment where relevant.
` : ''}

STUDENT QUERY: "${query}"

Please provide a structured analysis in this exact format:

Case Name: "Relevant Kenyan case name if applicable"

Citation: "Legal citation if applicable"

Court: "Kenyan court name if applicable (Magistrate Court, High Court, Court of Appeal, Supreme Court)"

Date: "Date if applicable"

Parties: "Parties involved"

Facts: "Key facts summary - keep concise and focused on essential details"

Issues: "Main legal issues involved - focus on the core legal questions"

Decision: "Court decision or legal conclusion - what was decided"

Reasoning: "Brief legal reasoning and analysis - how the court reached its decision"

Rule of Law: "Applicable rule of law from Kenyan jurisprudence, Constitution 2010, or relevant statutes"

Significance: "Legal significance in Kenyan legal system - why this case matters"

If this is a general legal question rather than a specific case, adapt the format accordingly and provide helpful legal guidance focusing on Kenyan law.

IMPORTANT GUIDELINES:
- Focus exclusively on Kenyan law and legal system
- Reference the Constitution of Kenya 2010 where applicable
- Use clear, conversational language without asterisks or formatting symbols
- Each section should be on its own line with clear separation
- Keep each section concise but informative
- Consider the hierarchy of Kenyan courts
- Include practical insights for legal practice in Kenya

After providing the structured analysis, end with this exact question:

Do you want information on the related Kenyan cases, practical information and study guidance?`;

    const result = await retryApiCall(async () => {
      return await model.generateContent(kenyanLegalPrompt);
    });
    
    const response = result.response;
    let text = response.text();

    text = cleanAndOptimizeResponse(text);
    
    return text;
  } catch (error: any) {
    console.error('Error analyzing legal case:', error);
    
    // If service is completely overloaded, return fallback response
    if (error.message === 'SERVICE_OVERLOADED') {
      return getFallbackResponse(query);
    }
    
    const userFriendlyMessage = getErrorMessage(error);
    throw new Error(userFriendlyMessage);
  }
};

// New contextual analysis function with enhanced conversation flow
export async function getContextualKenyanLegalAdvice(
  query: string,
  previousQuestions: string[] = []
): Promise<string> {
  try {
    // Check if this is a follow-up request for additional information
    const isFollowUpRequest = checkIfFollowUpRequest(query);
    
    if (isFollowUpRequest && previousQuestions.length > 0) {
      return await handleFollowUpRequest(query, previousQuestions);
    }
    
    // Build context from previous conversation
    const context = previousQuestions.length > 0 
      ? `\n\nCONVERSATION CONTEXT: The student has previously asked about: ${previousQuestions.slice(-3).join('; ')}`
      : '';
    
    const contextualQuery = query + context;
    
    return await analyzeLegalCase(contextualQuery);
  } catch (error) {
    console.error('Error getting contextual advice:', error);
    const userFriendlyMessage = getErrorMessage(error);
    return userFriendlyMessage;
  }
}

// Function to check if the query is a follow-up request for additional information
function checkIfFollowUpRequest(query: string): boolean {
  const followUpKeywords = [
    'yes', 'yeah', 'sure', 'please', 'tell me more', 'continue', 'go ahead',
    'related cases', 'practical information', 'study guidance', 'more details',
    'additional information', 'explain more', 'elaborate', 'examples'
  ];
  
  const queryLower = query.toLowerCase().trim();
  
  // Check for simple affirmative responses
  if (queryLower === 'yes' || queryLower === 'yeah' || queryLower === 'sure' || queryLower === 'please') {
    return true;
  }
  
  // Check for follow-up keywords
  return followUpKeywords.some(keyword => queryLower.includes(keyword));
}

// Function to handle follow-up requests for additional information
async function handleFollowUpRequest(query: string, previousQuestions: string[]): Promise<string> {
  try {
    const lastMainQuery = previousQuestions[previousQuestions.length - 1];
    
    const followUpPrompt = `
You are a knowledgeable Kenyan legal expert. The student previously asked: "${lastMainQuery}"

Now they want additional information. Please provide:

RELATED KENYAN CASES

List 3-5 similar cases from Kenyan courts with brief explanations of their relevance. Include case names, citations where possible, and how they relate to the main case or legal principle.

PRACTICAL APPLICATION

Explain how this applies to current legal practice in Kenya:
- Real-world implications for lawyers and clients
- How this affects legal advice and strategy
- Current status and enforcement in Kenya
- Impact on different areas of law practice

STUDY GUIDANCE

Provide specific study tips for Kenyan law students:
- Key points to remember for exams
- How this case fits into broader legal principles
- Common exam questions related to this topic
- Recommended further reading from Kenyan legal sources
- Memory aids or mnemonics for important concepts

IMPORTANT GUIDELINES:
- Focus exclusively on Kenyan law and legal system
- Reference the Constitution of Kenya 2010 where applicable
- Use clear, conversational language without asterisks or formatting symbols
- Each section should be on its own line with clear separation
- Provide practical, actionable information for students
- Include specific Kenyan legal context and examples`;

    const result = await retryApiCall(async () => {
      return await model.generateContent(followUpPrompt);
    });
    
    const response = result.response;
    let text = response.text();

    text = cleanAndOptimizeResponse(text);
    
    return text;
  } catch (error: any) {
    console.error('Error handling follow-up request:', error);
    
    // If service is completely overloaded, return fallback response
    if (error.message === 'SERVICE_OVERLOADED') {
      return getFallbackResponse(query);
    }
    
    const userFriendlyMessage = getErrorMessage(error);
    throw new Error(userFriendlyMessage);
  }
}

// Enhanced function to detect conversation refinement requests
export async function handleConversationRefinement(
  query: string,
  previousQuestions: string[],
  previousAnswers: string[]
): Promise<string> {
  try {
    const refinementKeywords = [
      'clarify', 'explain better', 'simplify', 'more detail', 'elaborate',
      'what do you mean', 'can you explain', 'i don\'t understand',
      'make it clearer', 'break it down', 'give an example'
    ];
    
    const queryLower = query.toLowerCase();
    const isRefinementRequest = refinementKeywords.some(keyword => queryLower.includes(keyword));
    
    if (isRefinementRequest && previousAnswers.length > 0) {
      const lastAnswer = previousAnswers[previousAnswers.length - 1];
      const lastQuestion = previousQuestions[previousQuestions.length - 1];
      
      const refinementPrompt = `
The student previously asked: "${lastQuestion}"

Your previous response was: "${lastAnswer.substring(0, 500)}..."

The student now asks: "${query}"

Please provide a clearer, more refined explanation focusing on:
- Simplifying complex legal concepts
- Adding practical examples from Kenyan law
- Breaking down the information into easier steps
- Using more conversational language
- Addressing the specific confusion or request for clarification

Keep the same structured format but make it more accessible and understandable for a law student.

Focus exclusively on Kenyan law and legal system. Use clear, conversational language without asterisks or formatting symbols.`;

      const result = await retryApiCall(async () => {
        return await model.generateContent(refinementPrompt);
      });
      
      const response = result.response;
      let text = response.text();

      return cleanAndOptimizeResponse(text);
    }
    
    // If not a refinement request, treat as new contextual query
    return await getContextualKenyanLegalAdvice(query, previousQuestions);
    
  } catch (error: any) {
    console.error('Error handling conversation refinement:', error);
    
    // If service is completely overloaded, return fallback response
    if (error.message === 'SERVICE_OVERLOADED') {
      return getFallbackResponse(query);
    }
    
    const userFriendlyMessage = getErrorMessage(error);
    return userFriendlyMessage;
  }
}

// Fallback response system for when API is completely unavailable
export function getFallbackResponse(userMessage: string): string {
  return `I'm currently unable to analyze your legal question: "${userMessage}". 

Please try again in a few moments. If the issue persists, consider:
- Rephrasing your question
- Breaking complex questions into smaller parts
- Checking your internet connection

This is a temporary issue and should resolve shortly. Thank you for your patience.`;
}
