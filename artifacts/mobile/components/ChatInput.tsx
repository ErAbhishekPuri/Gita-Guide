import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useRef, useState } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  TextInput,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import Colors from "@/constants/colors";

interface ChatInputProps {
  onSend: (text: string) => void;
  disabled?: boolean;
}

const SUGGESTION_CHIPS = [
  "Anxiety at work",
  "Finding my purpose",
  "Dealing with loss",
  "Fear of failure",
];

export default function ChatInput({ onSend, disabled }: ChatInputProps) {
  const [text, setText] = useState("");
  const inputRef = useRef<TextInput>(null);
  const sendScale = useSharedValue(1);

  const sendAnimStyle = useAnimatedStyle(() => ({
    transform: [{ scale: sendScale.value }],
  }));

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    sendScale.value = withSpring(0.85, {}, () => {
      sendScale.value = withSpring(1);
    });
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setText("");
    onSend(trimmed);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleChip = (chip: string) => {
    Haptics.selectionAsync();
    onSend(chip);
  };

  const hasText = text.trim().length > 0;

  return (
    <View style={styles.container}>
      {!hasText && !disabled && (
        <View style={styles.chips}>
          {SUGGESTION_CHIPS.map((chip) => (
            <Pressable
              key={chip}
              onPress={() => handleChip(chip)}
              style={({ pressed }) => [
                styles.chip,
                pressed && styles.chipPressed,
              ]}
            >
              <Ionicons name="sparkles-outline" size={12} color={Colors.saffron} />
              <Animated.Text style={styles.chipText}>{chip}</Animated.Text>
            </Pressable>
          ))}
        </View>
      )}
      <View style={styles.inputRow}>
        <TextInput
          ref={inputRef}
          value={text}
          onChangeText={setText}
          placeholder="Ask for guidance..."
          placeholderTextColor={Colors.textMuted}
          multiline
          blurOnSubmit={false}
          onSubmitEditing={handleSend}
          editable={!disabled}
          style={[styles.input, disabled && styles.inputDisabled]}
          maxLength={500}
        />
        <Animated.View style={sendAnimStyle}>
          <Pressable
            onPress={handleSend}
            disabled={!hasText || !!disabled}
            style={[
              styles.sendBtn,
              (!hasText || disabled) && styles.sendBtnDisabled,
            ]}
          >
            {disabled ? (
              <Ionicons name="hourglass-outline" size={18} color={Colors.white} />
            ) : (
              <Ionicons name="arrow-up" size={18} color={Colors.white} />
            )}
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    paddingBottom: Platform.OS === "web" ? 8 : 4,
    paddingTop: 8,
    backgroundColor: Colors.cream,
    borderTopWidth: 1,
    borderTopColor: Colors.borderLight,
  },
  chips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.creamDark,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  chipPressed: {
    backgroundColor: Colors.shlokaBg,
    borderColor: Colors.saffron,
  },
  chipText: {
    fontSize: 12,
    color: Colors.textSecondary,
    fontFamily: "Inter_500Medium",
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    backgroundColor: Colors.inputBg,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: Colors.border,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 6,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: Colors.text,
    fontFamily: "Inter_400Regular",
    maxHeight: 100,
    paddingTop: 4,
    paddingBottom: 4,
  },
  inputDisabled: {
    opacity: 0.5,
  },
  sendBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: Colors.saffron,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: Colors.saffron,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.4,
    shadowRadius: 4,
    elevation: 3,
  },
  sendBtnDisabled: {
    backgroundColor: Colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
});
