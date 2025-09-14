import React, { useState } from 'react';
import { View, Image, StyleSheet, Platform, TouchableOpacity, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../constants/Colors';
import HeaderButton from './HeaderButton';

interface HeaderProps {
  onNavigateToDocumentEditor?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onNavigateToDocumentEditor }) => {
  const [activeButton, setActiveButton] = useState<string | null>(null);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [menuItemHovered, setMenuItemHovered] = useState(false);

  const handleMenuPress = () => {
    console.log('Menu button pressed!'); // Debug log
    setActiveButton(activeButton === 'menu' ? null : 'menu');
    setDropdownVisible(!dropdownVisible);
  };

  const handleProfilePress = () => {
    setActiveButton(activeButton === 'profile' ? null : 'profile');
    // TODO: Implement profile/settings
  };

  // DropDown data configuration
  const handleDropdownSelect = (item: { value: string; label: string }) => {
    console.log('Selected:', item);
    setDropdownVisible(false);
    setActiveButton(null);
    
    // Connect navigation to Document Editor
    if (item.value === 'document-editor') {
      onNavigateToDocumentEditor?.();
    }
  };

  return (
    <View style={styles.headerContainer}>
      {/* Glass background layer */}
      <LinearGradient
        colors={[
          'rgba(254, 160, 177, 0.9)', // Your pink color at 90% opacity
          'rgba(254, 160, 177, 0.8)', // Your pink color at 80% opacity
        ]} 
        style={styles.glassBackground}
      />
      
      {/* Subtle white overlay for frosted glass effect */}
      <View style={styles.frostedOverlay} />
      
      {/* Dropdown backdrop to close menu when clicking outside */}
      {dropdownVisible && (
        <TouchableOpacity 
          style={styles.dropdownBackdrop}
          onPress={() => {
            setDropdownVisible(false);
            setActiveButton(null);
          }}
          activeOpacity={1}
        />
      )}
      
      {/* Content with navigation buttons */}
      <View style={styles.contentContainer}>
        {/* Menu Button - Far Left */}
        <View style={styles.leftSection}>
          <HeaderButton
            iconName="menu-outline"
            onPress={handleMenuPress}
            isActive={activeButton === 'menu'}
          />
          {dropdownVisible && (
            <View style={styles.menuDropdown}>
              <TouchableOpacity 
                style={[
                  styles.menuItem,
                  menuItemHovered && styles.menuItemHover
                ]}
                onPress={() => handleDropdownSelect({ value: 'document-editor', label: 'Document Editor' })}
                onPressIn={() => setMenuItemHovered(true)}
                onPressOut={() => setMenuItemHovered(false)}
                {...(Platform.OS === 'web' ? {
                  onMouseEnter: () => setMenuItemHovered(true),
                  onMouseLeave: () => setMenuItemHovered(false)
                } : {})}
              >
                <Text style={styles.menuItemText}>Document Editor</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Center Logo */}
        <View style={styles.centerSection}>
          <Image 
            source={require('../assets/images/LawBot logo.png')}
            style={styles.headerImage}
            resizeMode="contain"
          />
        </View>

        {/* Profile Button - Far Right */}
        <View style={styles.rightSection}>
          <HeaderButton
            iconName="person-outline"
            onPress={handleProfilePress}
            isActive={activeButton === 'profile'}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 1000,
    paddingVertical: 3, // Reduced by 20% from 4 (4 * 0.8 = 3.2, rounded to 3)
    paddingHorizontal: 20,
    paddingTop: 14, // Reduced by 20% from 18 (18 * 0.8 = 14.4, rounded to 14)
    alignItems: 'center',
    justifyContent: 'center',
    // NO backgroundColor - this is crucial for glassmorphism
    elevation: 8,
    // Platform-specific shadow handling
    ...(Platform.OS === 'web' ? {
      boxShadow: '0 2px 8px rgba(0, 0, 0, 0.15)',
    } : {
      shadowColor: '#000',
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.15,
      shadowRadius: 3.84,
    }),
  },
  glassBackground: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    // This creates the translucent pink background
  },
  frostedOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.15)', // Subtle white overlay for frosted effect
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.4)', // Glass edge effect
  },
  dropdownBackdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // Changed from space-between to center for better alignment
    zIndex: 3,
    width: '100%',
    minHeight: 40, // Kept original size for buttons and image
  },
  leftSection: {
    position: 'absolute',
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5, // Higher than headerImage (zIndex: 4) to ensure clickability
  },
  centerSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    position: 'absolute',
    right: 0,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 5, // Higher than headerImage (zIndex: 4) to ensure clickability
  },
  headerImage: {
    width: '90%',
    height: 56, // Increased by 40% from 40 (40 * 1.4 = 56)
    zIndex: 4,
    alignSelf: 'center',
  },
  menuDropdown: {
    position: 'absolute',
    top: 45, // Position below the HeaderButton
    left: 0,
    backgroundColor: Colors.userBubble,
    borderWidth: 2,
    borderColor: Colors.chatBubbleBorder,
    borderRadius: 8,
    minWidth: 140, // Compact width for content
    zIndex: 10,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  menuItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
  },
  menuItemHover: {
    backgroundColor: Colors.chatBubbleBorder, // #FFADDE hover color
  },
  menuItemText: {
    color: Colors.userText,
    fontSize: 14,
    fontWeight: '500',
  },
});
