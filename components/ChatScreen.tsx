import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert, Text, TouchableOpacity } from 'react-native';
import { Header } from './Header';
import { ChatContainer } from './ChatContainer';
import { MessageInput } from './MessageInput';
import { DocumentEditor } from './DocumentEditor';
import { Colors } from '../constants/Colors';
import { Message } from '../types';
import { analyzeLegalCase, getContextualKenyanLegalAdvice, handleConversationRefinement, getFallbackResponse } from '../lib/gemini';
import { saveLegalAnalysis, createChatSession } from '../lib/supabase';

export const ChatScreen = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [showDocumentEditor, setShowDocumentEditor] = useState(false);

  useEffect(() => {
    initializeSession();
  }, []);

  const initializeSession = async () => {
    try {
      const newSessionId = await createChatSession();
      setSessionId(newSessionId);
      
      // Add welcome message
      const welcomeMessage: Message = {
        id: 'welcome',
        text: 'Hello! I\'m LawBot, your legal assistant. I can help you analyze legal cases,and provide guidance on legal matters. Please paste the citation of a legal case or its link to get started.',
        isUser: false,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    } catch (error) {
      console.error('Error initializing session:', error);
      Alert.alert('Error', 'Failed to initialize chat session');
    }
  };

  // If document editor is shown, render it instead of chat
  if (showDocumentEditor) {
    return (
      <View style={styles.container}>
        <Header />
        <View style={styles.editorHeader}>
          <TouchableOpacity 
            style={styles.backButton}
            onPress={() => setShowDocumentEditor(false)}
          >
            <Text style={styles.backButtonText}>← Back to Chat</Text>
          </TouchableOpacity>
        </View>
        <DocumentEditor />
      </View>
    );
  }

  const handleSendMessage = async (messageText: string) => {
    // Add user message
    const userMessage: Message = {
      id: `user_${Date.now()}`,
      text: messageText,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Get previous questions and answers for better context
      const previousQuestions = messages.filter(m => m.isUser).map(m => m.text).slice(-3);
      const previousAnswers = messages.filter(m => !m.isUser).map(m => m.text).slice(-3);
      
      let aiResponse: string;
      
      try {
        // Use enhanced conversation refinement for better human-like interaction
        aiResponse = await handleConversationRefinement(
          messageText,
          previousQuestions,
          previousAnswers
        );
      } catch (apiError) {
        // If API completely fails, use fallback response
        console.error('API Error, using fallback:', apiError);
        aiResponse = getFallbackResponse(messageText);
      }
      
      // Add bot response (now returns clean string directly)
      const botMessage: Message = {
        id: `bot_${Date.now()}`,
        text: aiResponse,
        isUser: false,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, botMessage]);

      // Save to database with simplified structure (only if not fallback)
      if (!aiResponse.includes('currently unable to analyze')) {
        try {
          await saveLegalAnalysis({
            case_name: 'Kenyan Legal Query',
            citation: '',
            court: '',
            case_date: null,
            user_query: messageText,
            analysis: { decision: aiResponse },
            session_id: sessionId,
          });
        } catch (dbError) {
          console.error('Error saving to database:', dbError);
          // Don't show error to user for database issues
        }
      }

    } catch (error) {
      console.error('Error sending message:', error);
      
      // Use fallback response for complete system failure
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        text: getFallbackResponse(messageText),
        isUser: false,
        timestamp: new Date(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.contentContainer}>
        <ChatContainer 
          messages={messages} 
        />
        <MessageInput onSendMessage={handleSendMessage} disabled={isLoading} />
      </View>
      <Header onNavigateToDocumentEditor={() => setShowDocumentEditor(true)} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.chatBackground,
  },
  contentContainer: {
    flex: 1,
    paddingTop: 73, // Reduced by 5% from 77px (77 * 0.95 = 73.15, rounded to 73)
  },
  editorHeader: {
    backgroundColor: Colors.inputBackground,
    paddingHorizontal: 16,
    paddingVertical: 12,
    paddingTop: 73, // Same top padding as contentContainer
  },
  backButton: {
    alignSelf: 'flex-start',
  },
  backButtonText: {
    color: Colors.sendButtonBorder,
    fontSize: 16,
    fontWeight: '600',
  },
});
