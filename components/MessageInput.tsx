import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
}

export const MessageInput: React.FC<MessageInputProps> = ({ onSendMessage, disabled = false }) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.textInput}
          value={message}
          onChangeText={setMessage}
          placeholder="Ask LawBot a legal question..."
          placeholderTextColor={Colors.placeholderText}
          multiline
          maxLength={1000}
          editable={!disabled}
          onSubmitEditing={handleSend}
          selectionColor={Colors.sendButtonBorder}
          underlineColorAndroid="transparent"
        />
        <TouchableOpacity 
          style={[
            styles.sendButton, 
            disabled && styles.sendButtonDisabled
          ]}
          onPress={handleSend}
          disabled={disabled || !message.trim()}
        >
          <Ionicons 
            name="send" 
            size={24} 
            color={disabled || !message.trim() ? Colors.chatBubbleText : Colors.sendButtonBorder} 
          />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.chatBackground,
    paddingHorizontal: 16,
    paddingVertical: 12,
    // NO BORDER - completely removed as requested
    alignItems: 'center', // Center the input container
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: Colors.inputBackground,
    borderRadius: 25,
    paddingHorizontal: 16,
    paddingVertical: 8,
    width: '80%', // Reduced width by 20% (from 100% to 80%)
    borderWidth: 0,
    borderColor: 'transparent',
    shadowOpacity: 0,
    elevation: 0,
    // NO BORDER - clean input container
  } as any,
  textInput: {
    flex: 1,
    fontSize: 16,
    color: Colors.chatBubbleText,
    maxHeight: 100,
    minHeight: 40,
    textAlignVertical: 'center',
    borderWidth: 0,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
    outline: 'none',
  } as any,
  sendButton: {
    marginLeft: 8,
    padding: 8,
    borderRadius: 20,
    backgroundColor: Colors.sendButtonFill,
    // NO BORDER - clean send button as requested
  },
  sendButtonDisabled: {
    opacity: 0.3,
  },
});
