import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.EXPO_PUBLIC_GEMINI_API_KEY!);

export const analyzeLegalCase = async (userQuery: string) => {
  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
  
  const prompt = `
You are a legal AI assistant specializing in legal case analysis. 
Analyze the following legal question or case information and provide a structured response:

Query: ${userQuery}

Please provide your analysis in the following format:

  Case Name: "Relevant case name if applicable",
  Citation: "Legal citation if applicable", 
  Court: "Court name if applicable",
  Date: "Date if applicable",
  Parties: "Parties involved",
  Facts: "Key facts summary",
  Issues: "Legal issues involved",
  Decision: "Court decision or legal conclusion",
  Reasoning: "Legal reasoning and analysis",
  Rule of Law: "Applicable rule of law",
  Significance: "Legal significance",
  Citations: "Related legal authorities


If this is a general legal question rather than a specific case, adapt the format accordingly and provide helpful legal guidance.
`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();
    
    // Remove all asterisks from the response
    text = text.replace(/\*/g, '');
    
    // Try to parse JSON response, fallback to plain text if needed
    try {
      return JSON.parse(text);
    } catch {
      return {
        caseName: "General Legal Query",
        citation: "",
        court: "",
        date: new Date().toISOString().split('T')[0],
        parties: "",
        facts: "",
        issues: [],
        decision: text,
        reasoning: "",
        ruleOfLaw: "",
        significance: "",
        citations: []
      };
    }
  } catch (error) {
    console.error('Error analyzing legal case:', error);
    throw error;
  }
};
