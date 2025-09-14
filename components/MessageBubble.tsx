import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors } from '../constants/Colors';
import { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  return (
    <View style={[
      styles.bubbleContainer,
      message.isUser ? styles.userContainer : styles.botContainer
    ]}>
      <View style={[
        styles.bubble,
        message.isUser ? styles.userBubble : styles.botBubble
      ]}>
        <Text style={styles.header}>
          {message.isUser ? 'You' : 'LawBot'}
        </Text>
        <Text style={styles.messageText}>
          {message.text}
        </Text>
        <Text style={styles.timestamp}>
          {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bubbleContainer: {
    width: '100%',
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  userContainer: {
    alignItems: 'flex-end',
  },
  botContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: Colors.chatBubbleBorder,
  },
  userBubble: {
    backgroundColor: Colors.userBubble,
  },
  botBubble: {
    backgroundColor: Colors.botBubble,
  },
  header: {
    fontSize: 14,
    fontWeight: 'bold',
    color: Colors.chatBubbleHeaders,
    marginBottom: 4,
  },
  messageText: {
    fontSize: 16,
    color: Colors.chatBubbleText,
    lineHeight: 22,
  },
  timestamp: {
    fontSize: 12,
    color: Colors.chatBubbleText,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'right',
  },
});
