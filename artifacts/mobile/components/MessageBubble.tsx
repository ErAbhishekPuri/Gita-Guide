import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, { FadeInDown } from "react-native-reanimated";

import Colors from "@/constants/colors";
import GitaCard from "@/components/GitaCard";
import { GitaMessage } from "@/context/ChatContext";

interface MessageBubbleProps {
  message: GitaMessage;
}

export default function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === "user";

  if (!isUser && message.gitaData) {
    return (
      <Animated.View
        entering={FadeInDown.duration(350).springify()}
        style={styles.assistantWrapper}
      >
        <GitaCard {...message.gitaData} />
      </Animated.View>
    );
  }

  if (!isUser && !message.gitaData) {
    return (
      <Animated.View
        entering={FadeInDown.duration(350).springify()}
        style={styles.assistantWrapper}
      >
        <View style={styles.errorBubble}>
          <Text style={styles.errorText}>{message.content}</Text>
        </View>
      </Animated.View>
    );
  }

  return (
    <Animated.View
      entering={FadeInDown.duration(250).springify()}
      style={styles.userWrapper}
    >
      <View style={styles.userBubble}>
        <Text style={styles.userText}>{message.content}</Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  userWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 4,
    alignItems: "flex-end",
  },
  assistantWrapper: {
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  userBubble: {
    backgroundColor: Colors.saffron,
    borderRadius: 20,
    borderBottomRightRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    maxWidth: "80%",
    shadowColor: Colors.saffron,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 3,
  },
  userText: {
    fontSize: 15,
    color: Colors.white,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  errorBubble: {
    backgroundColor: "rgba(239,68,68,0.08)",
    borderRadius: 16,
    borderBottomLeftRadius: 4,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: "rgba(239,68,68,0.2)",
  },
  errorText: {
    fontSize: 14,
    color: "#EF4444",
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
