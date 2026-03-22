import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { fetch } from "expo/fetch";
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";

import Colors from "@/constants/colors";
import ChatInput from "@/components/ChatInput";
import MessageBubble from "@/components/MessageBubble";
import TypingIndicator from "@/components/TypingIndicator";
import Sidebar from "@/components/Sidebar";
import { generateId, GitaMessage, useChatContext } from "@/context/ChatContext";

let msgCounter = 0;
function genId(): string {
  msgCounter++;
  return `msg-${Date.now()}-${msgCounter}-${Math.random().toString(36).substr(2, 9)}`;
}

interface GitaApiResponse {
  chapter: number;
  verse: number;
  shloka: string;
  translation: string;
  insight: string;
  actions: string[];
  title: string;
}

export default function ChatScreen() {
  const insets = useSafeAreaInsets();
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    createConversation,
    addMessage,
    updateLastMessage,
    getConversation,
  } = useChatContext();

  const [messages, setMessages] = useState<GitaMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messageCount, setMessageCount] = useState(0);

  const initializedRef = useRef(false);
  const sidebarAnim = useSharedValue(0);

  const webTopPad = Platform.OS === "web" ? 67 : insets.top;
  const webBotPad = Platform.OS === "web" ? 34 : insets.bottom;

  useEffect(() => {
    if (!activeConversationId) {
      setMessages([]);
      initializedRef.current = false;
      return;
    }
    if (initializedRef.current) return;
    const conv = getConversation(activeConversationId);
    if (conv) {
      setMessages(conv.messages);
      initializedRef.current = true;
    }
  }, [activeConversationId, getConversation]);

  const openSidebar = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSidebarOpen(true);
    sidebarAnim.value = withSpring(1, { damping: 20, stiffness: 200 });
  };

  const closeSidebar = () => {
    sidebarAnim.value = withTiming(0, { duration: 250 }, () => {});
    setSidebarOpen(false);
  };

  const sidebarStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sidebarAnim.value * 280 - 280 }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: sidebarAnim.value * 0.5,
    pointerEvents: sidebarAnim.value > 0 ? ("auto" as const) : ("none" as const),
  }));

  const handleNewChat = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    closeSidebar();
    setMessages([]);
    initializedRef.current = false;
    setActiveConversationId(null);
    setMessageCount(0);
  }, [setActiveConversationId]);

  const handleSelectConversation = useCallback(
    (id: string) => {
      closeSidebar();
      initializedRef.current = false;
      setActiveConversationId(id);
      setMessages([]);
    },
    [setActiveConversationId]
  );

  const handleSend = useCallback(
    async (text: string) => {
      if (isLoading) return;

      const shouldShowInterstitial =
        messageCount > 0 && messageCount % 5 === 0;
      if (shouldShowInterstitial) {
        // AdMob interstitial placeholder
      }

      let convId = activeConversationId;
      if (!convId) {
        convId = createConversation();
        setActiveConversationId(convId);
        initializedRef.current = true;
      }

      const userMsg: GitaMessage = {
        id: genId(),
        role: "user",
        content: text,
        timestamp: Date.now(),
      };

      setMessages((prev) => [...prev, userMsg]);
      addMessage(convId, userMsg);
      setIsLoading(true);
      setShowTyping(true);
      setMessageCount((c) => c + 1);

      try {
        const baseUrl = process.env.EXPO_PUBLIC_DOMAIN
          ? `https://${process.env.EXPO_PUBLIC_DOMAIN}/`
          : "/";

        const resp = await fetch(`${baseUrl}api/ask`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ question: text }),
        });

        setShowTyping(false);

        if (!resp.ok) {
          const errData = await resp.json() as { error?: string };
          const errMsg: GitaMessage = {
            id: genId(),
            role: "assistant",
            content: errData.error ?? "The universe is quiet right now. Please try again.",
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, errMsg]);
          addMessage(convId!, errMsg);
          return;
        }

        const data = (await resp.json()) as GitaApiResponse;
        const assistantMsg: GitaMessage = {
          id: genId(),
          role: "assistant",
          content: data.title,
          timestamp: Date.now(),
          gitaData: data,
        };
        setMessages((prev) => [...prev, assistantMsg]);
        addMessage(convId!, assistantMsg);
      } catch {
        setShowTyping(false);
        const errMsg: GitaMessage = {
          id: genId(),
          role: "assistant",
          content:
            "The connection to divine wisdom was interrupted. Please check your network and try again.",
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errMsg]);
        addMessage(convId!, errMsg);
      } finally {
        setIsLoading(false);
        setShowTyping(false);
      }
    },
    [
      isLoading,
      messageCount,
      activeConversationId,
      createConversation,
      setActiveConversationId,
      addMessage,
    ]
  );

  const reversedMessages = [...messages].reverse();
  const isEmpty = messages.length === 0;

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior="padding"
        keyboardVerticalOffset={0}
      >
        <View style={[styles.header, { paddingTop: webTopPad + 8 }]}>
          <Pressable
            onPress={openSidebar}
            style={({ pressed }) => [
              styles.headerIconBtn,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Ionicons name="menu" size={24} color={Colors.text} />
          </Pressable>
          <View style={styles.headerCenter}>
            <Ionicons name="leaf" size={18} color={Colors.saffron} />
            <Text style={styles.headerTitle}>Gita Sahayak</Text>
          </View>
          <Pressable
            onPress={handleNewChat}
            style={({ pressed }) => [
              styles.headerIconBtn,
              pressed && { opacity: 0.6 },
            ]}
          >
            <Ionicons name="create-outline" size={22} color={Colors.text} />
          </Pressable>
        </View>

        {isEmpty ? (
          <Animated.View
            entering={FadeIn.duration(500)}
            style={styles.emptyContainer}
          >
            <View style={styles.lotusContainer}>
              <Ionicons
                name="leaf"
                size={56}
                color={Colors.saffron}
              />
            </View>
            <Text style={styles.emptyTitle}>Seek Wisdom</Text>
            <Text style={styles.emptySubtitle}>
              Ask anything — the Bhagavad Gita has guidance for every moment of life
            </Text>
            <View style={styles.emptyDivider}>
              <View style={styles.emptyLine} />
              <Text style={styles.emptyDividerText}>॥ श्रीमद्भगवद्गीता ॥</Text>
              <View style={styles.emptyLine} />
            </View>
          </Animated.View>
        ) : (
          <FlatList
            data={reversedMessages}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => <MessageBubble message={item} />}
            inverted={messages.length > 0}
            ListHeaderComponent={showTyping ? <TypingIndicator /> : null}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.messageList}
            showsVerticalScrollIndicator={false}
          />
        )}

        <View style={[styles.inputArea, { paddingBottom: Math.max(webBotPad, 8) }]}>
          <ChatInput onSend={handleSend} disabled={isLoading} />
          <View style={styles.adBanner}>
            <Text style={styles.adText}>Ad space</Text>
          </View>
        </View>
      </KeyboardAvoidingView>

      {sidebarOpen && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={closeSidebar}
        >
          <Animated.View
            style={[StyleSheet.absoluteFill, styles.overlay, overlayStyle]}
          />
        </Pressable>
      )}

      <Animated.View style={[styles.sidebarContainer, sidebarStyle]}>
        <Sidebar
          onSelectConversation={handleSelectConversation}
          onNewChat={handleNewChat}
          onClose={closeSidebar}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: Colors.cream,
  },
  keyboardView: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: Colors.cream,
    borderBottomWidth: 1,
    borderBottomColor: Colors.borderLight,
  },
  headerIconBtn: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
  },
  headerCenter: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  headerTitle: {
    fontSize: 17,
    color: Colors.text,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.2,
  },
  messageList: {
    paddingHorizontal: 4,
    paddingVertical: 12,
  },
  emptyContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 32,
    gap: 16,
  },
  lotusContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.shlokaBg,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: Colors.border,
    shadowColor: Colors.saffron,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 4,
  },
  emptyTitle: {
    fontSize: 28,
    color: Colors.text,
    fontFamily: "Inter_700Bold",
    textAlign: "center",
  },
  emptySubtitle: {
    fontSize: 15,
    color: Colors.textSecondary,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 22,
  },
  emptyDivider: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 8,
  },
  emptyLine: {
    flex: 1,
    height: 1,
    backgroundColor: Colors.border,
  },
  emptyDividerText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontFamily: "Inter_400Regular",
    letterSpacing: 1,
  },
  inputArea: {
    backgroundColor: Colors.cream,
  },
  adBanner: {
    height: 50,
    marginHorizontal: 12,
    marginTop: 4,
    borderRadius: 8,
    backgroundColor: Colors.borderLight,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: Colors.border,
    borderStyle: "dashed",
  },
  adText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.5,
  },
  overlay: {
    backgroundColor: Colors.text,
  },
  sidebarContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    bottom: 0,
    width: 280,
    shadowColor: "#000",
    shadowOffset: { width: 4, height: 0 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 20,
  },
});
