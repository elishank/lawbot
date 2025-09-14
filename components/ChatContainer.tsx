import React from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { MessageBubble } from './MessageBubble';
import { Colors } from '../constants/Colors';
import { Message } from '../types';

interface ChatContainerProps {
  messages: Message[];
}

export const ChatContainer: React.FC<ChatContainerProps> = ({ messages }) => {
  return (
    <ScrollView 
      style={styles.container}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      {messages.map((message) => (
        <MessageBubble
          key={message.id}
          message={message}
        />
      ))}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.chatBackground,
  },
  contentContainer: {
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
});
