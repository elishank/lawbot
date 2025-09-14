import React from 'react';
import { TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/Colors';

interface HeaderButtonProps {
  iconName: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
  isActive?: boolean;
}

const HeaderButton: React.FC<HeaderButtonProps> = ({ 
  iconName, 
  onPress, 
  isActive = false 
}) => {
  return (
    <TouchableOpacity
      style={[
        styles.headerButton,
        isActive && styles.headerButtonActive
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons
        name={iconName}
        size={20}
        color={isActive ? Colors.headerButtonActiveIcon : Colors.headerButtonIcon}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  headerButton: {
    padding: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Colors.sendButtonBorder, // #ff64cb
    backgroundColor: 'transparent',
    // Web-specific cursor styling
    ...Platform.select({
      web: {
        cursor: 'pointer',
      },
    }),
  },
  headerButtonActive: {
    backgroundColor: Colors.sendButtonFill, // #FFADDE with opacity
  },
});

export default HeaderButton;
