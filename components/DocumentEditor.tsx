import React from "react";
import { Text, Platform, KeyboardAvoidingView, SafeAreaView, ScrollView, StyleSheet} 
    from "react-native";
import { actions, RichEditor, RichToolbar } 
    from "react-native-pell-rich-editor";
import { Colors } from '../constants/Colors';

// Custom component for heading1 action
const handleHead = ({ tintColor }: { tintColor: string }) => (
    <Text style={{ color: tintColor }}>H1</Text>
);

export const DocumentEditor: React.FC = () => {
    // Create a reference to the RichEditor component with proper typing
    const richText = React.useRef<RichEditor>(null);
    
    return (
        <SafeAreaView style={styles.container}>
            <ScrollView style={styles.scrollView}>
                {/* KeyboardAvoidingView to handle keyboard behavior */}
                <KeyboardAvoidingView
                    behavior={Platform.OS === "ios" ? "padding" : "height"}
                    style={styles.keyboardView}>

                    {/* Text component for the app title */}
                    <Text style={styles.title}>
                        Document Editor
                    </Text>

                    {/* RichToolbar component for text formatting actions */}
                    <RichToolbar 
                        style={styles.toolbar}
                        editor={richText}
                        // Connect the RichToolbar to the RichEditor
                        actions={[ 
                            actions.setBold,
                            actions.insertBulletsList,
                            actions.insertOrderedList,
                            actions.insertLink,
                            actions.setStrikethrough,
                            actions.setItalic,
                            actions.setUnderline,
                            actions.heading1,
                        ]}
                        // Define available text formatting actions
                        iconMap={{[actions.heading1]: handleHead}} 
                    />

                    {/* Text component for description */}
                    <Text style={styles.descriptionLabel}>
                        Description:
                    </Text>

                    {/* RichEditor component for text editing */}
                    <RichEditor 
                        ref={richText}
                        style={styles.editor}
                        onChange={(descriptionText) => {
                            // Handle the change in the editor's content
                            console.log("descriptionText:", descriptionText);
                        }} 
                    />
                </KeyboardAvoidingView>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: Colors.chatBackground,
    },
    scrollView: {
        flex: 1,
    },
    keyboardView: {
        flex: 1,
        padding: 16,
    },
    title: {
        color: Colors.chatBubbleHeaders,
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 20,
        marginBottom: 20,
        backgroundColor: Colors.inputBackground,
        borderRadius: 10,
        textAlign: "center",
        paddingVertical: 12,
    },
    toolbar: {
        marginTop: 10,
        backgroundColor: Colors.inputBackground,
        borderRadius: 8,
    },
    descriptionLabel: {
        fontFamily: "monospace",
        fontWeight: '900',
        fontSize: 15,
        padding: 10,
        color: Colors.chatBubbleText,
    },
    editor: {
        backgroundColor: Colors.inputBackground,
        borderRadius: 8,
        minHeight: 200,
    },
});
