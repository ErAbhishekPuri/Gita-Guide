import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useMemo } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/constants/colors";
import { Conversation, useChatContext } from "@/context/ChatContext";

interface SidebarProps {
  onSelectConversation: (id: string) => void;
  onNewChat: () => void;
  onClose: () => void;
}

function groupByDate(conversations: Conversation[]) {
  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const today: Conversation[] = [];
  const yesterday: Conversation[] = [];
  const last30: Conversation[] = [];

  for (const conv of conversations) {
    const diff = now - conv.updatedAt;
    if (diff < oneDayMs) {
      today.push(conv);
    } else if (diff < 2 * oneDayMs) {
      yesterday.push(conv);
    } else if (diff < 30 * oneDayMs) {
      last30.push(conv);
    }
  }

  return { today, yesterday, last30 };
}

function ConversationItem({
  conv,
  isActive,
  onSelect,
  onDelete,
}: {
  conv: Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
}) {
  return (
    <Pressable
      onPress={onSelect}
      style={({ pressed }) => [
        styles.convItem,
        isActive && styles.convItemActive,
        pressed && styles.convItemPressed,
      ]}
    >
      <View style={styles.convItemContent}>
        <Ionicons
          name="leaf-outline"
          size={14}
          color={isActive ? Colors.saffron : Colors.textMuted}
          style={{ marginTop: 1 }}
        />
        <Text
          style={[styles.convTitle, isActive && styles.convTitleActive]}
          numberOfLines={1}
        >
          {conv.title}
        </Text>
      </View>
      <Pressable
        onPress={onDelete}
        style={({ pressed }) => [
          styles.deleteBtn,
          pressed && { opacity: 0.6 },
        ]}
        hitSlop={8}
      >
        <Ionicons name="trash-outline" size={14} color={Colors.textMuted} />
      </Pressable>
    </Pressable>
  );
}

function SectionHeader({ label }: { label: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionLabel}>{label}</Text>
    </View>
  );
}

export default function Sidebar({ onSelectConversation, onNewChat, onClose }: SidebarProps) {
  const { conversations, activeConversationId, deleteConversation } = useChatContext();
  const insets = useSafeAreaInsets();
  const sorted = useMemo(
    () => [...conversations].sort((a, b) => b.updatedAt - a.updatedAt),
    [conversations]
  );
  const { today, yesterday, last30 } = useMemo(() => groupByDate(sorted), [sorted]);

  const handleDelete = (id: string) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    deleteConversation(id);
  };

  return (
    <View style={[styles.sidebar, { paddingTop: Platform.OS === "web" ? 67 : insets.top }]}>
      <View style={styles.header}>
        <View style={styles.logoRow}>
          <Ionicons name="leaf" size={22} color={Colors.saffron} />
          <Text style={styles.logoText}>Gita Sahayak</Text>
        </View>
        <Pressable onPress={onClose} style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.6 }]}>
          <Ionicons name="close" size={22} color={Colors.textSecondary} />
        </Pressable>
      </View>

      <Pressable
        onPress={onNewChat}
        style={({ pressed }) => [styles.newChatBtn, pressed && styles.newChatBtnPressed]}
      >
        <Ionicons name="add-circle-outline" size={18} color={Colors.saffron} />
        <Text style={styles.newChatText}>New Conversation</Text>
      </Pressable>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 20 },
        ]}
      >
        {conversations.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="body-outline" size={36} color={Colors.border} />
            <Text style={styles.emptyText}>Your conversations{"\n"}will appear here</Text>
          </View>
        )}

        {today.length > 0 && (
          <>
            <SectionHeader label="Today" />
            {today.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={conv.id === activeConversationId}
                onSelect={() => onSelectConversation(conv.id)}
                onDelete={() => handleDelete(conv.id)}
              />
            ))}
          </>
        )}

        {yesterday.length > 0 && (
          <>
            <SectionHeader label="Yesterday" />
            {yesterday.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={conv.id === activeConversationId}
                onSelect={() => onSelectConversation(conv.id)}
                onDelete={() => handleDelete(conv.id)}
              />
            ))}
          </>
        )}

        {last30.length > 0 && (
          <>
            <SectionHeader label="Last 30 Days" />
            {last30.map((conv) => (
              <ConversationItem
                key={conv.id}
                conv={conv}
                isActive={conv.id === activeConversationId}
                onSelect={() => onSelectConversation(conv.id)}
                onDelete={() => handleDelete(conv.id)}
              />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  sidebar: {
    flex: 1,
    backgroundColor: Colors.sidebar,
    borderRightWidth: 1,
    borderRightColor: Colors.sidebarBorder,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.sidebarBorder,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  logoText: {
    fontSize: 18,
    color: Colors.text,
    fontFamily: "Inter_700Bold",
  },
  closeBtn: {
    padding: 4,
  },
  newChatBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    margin: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: Colors.saffron,
    backgroundColor: "rgba(255,153,51,0.06)",
  },
  newChatBtnPressed: {
    backgroundColor: "rgba(255,153,51,0.12)",
  },
  newChatText: {
    fontSize: 14,
    color: Colors.saffron,
    fontFamily: "Inter_600SemiBold",
  },
  listContent: {
    paddingHorizontal: 8,
    paddingTop: 4,
  },
  sectionHeader: {
    paddingHorizontal: 8,
    paddingTop: 16,
    paddingBottom: 4,
  },
  sectionLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  convItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 12,
    marginVertical: 1,
  },
  convItemActive: {
    backgroundColor: "rgba(255,153,51,0.1)",
    borderWidth: 1,
    borderColor: "rgba(255,153,51,0.2)",
  },
  convItemPressed: {
    backgroundColor: Colors.creamDark,
  },
  convItemContent: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    flex: 1,
  },
  convTitle: {
    flex: 1,
    fontSize: 13,
    color: Colors.textSecondary,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  convTitleActive: {
    color: Colors.brown,
    fontFamily: "Inter_500Medium",
  },
  deleteBtn: {
    padding: 4,
    marginLeft: 6,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 40,
    gap: 10,
  },
  emptyText: {
    fontSize: 13,
    color: Colors.textMuted,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
});
