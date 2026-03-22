import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Alert,
  Clipboard,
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
} from "react-native-reanimated";

import Colors from "@/constants/colors";

interface GitaCardProps {
  chapter: number;
  verse: number;
  shloka: string;
  translation: string;
  insight: string;
  actions: string[];
  title: string;
}

function ShareButton({ onPress }: { onPress: () => void }) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.9, {}, () => {
      scale.value = withSpring(1);
    });
    onPress();
  };

  return (
    <Animated.View style={animStyle}>
      <Pressable onPress={handlePress} style={styles.shareBtn}>
        <Ionicons name="share-outline" size={16} color={Colors.saffron} />
        <Text style={styles.shareBtnText}>Share</Text>
      </Pressable>
    </Animated.View>
  );
}

function KarmaStep({ step, index }: { step: string; index: number }) {
  return (
    <View style={styles.karmaStep}>
      <View style={styles.karmaNumber}>
        <Text style={styles.karmaNumberText}>{index + 1}</Text>
      </View>
      <Text style={styles.karmaStepText}>{step}</Text>
    </View>
  );
}

export default function GitaCard({
  chapter,
  verse,
  shloka,
  translation,
  insight,
  actions,
  title,
}: GitaCardProps) {
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const shareText = `Gita Sahayak — ${title}\n\nBhagavad Gita Chapter ${chapter}, Verse ${verse}\n\n${shloka}\n\n${translation}\n\n${insight}\n\n— Shared via Gita Sahayak`;
    Clipboard.setString(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    if (Platform.OS !== "web") {
      Alert.alert("Copied!", "Wisdom copied — ready to share on WhatsApp");
    }
  };

  return (
    <Animated.View entering={FadeIn.duration(400)} style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={styles.verseTag}>
          <MaterialCommunityIcons name="book-open-variant" size={12} color={Colors.saffron} />
          <Text style={styles.verseTagText}>
            Chapter {chapter} · Verse {verse}
          </Text>
        </View>
        <ShareButton onPress={handleShare} />
      </View>

      {copied && (
        <View style={styles.copiedBanner}>
          <Ionicons name="checkmark-circle" size={14} color={Colors.online} />
          <Text style={styles.copiedText}>Copied to clipboard!</Text>
        </View>
      )}

      <Text style={styles.cardTitle}>{title}</Text>

      <View style={styles.shlokaBox}>
        <View style={styles.shlokaDecor} />
        <Text style={styles.shlokaText}>{shloka}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionDot} />
          <Text style={styles.sectionLabel}>Translation</Text>
        </View>
        <Text style={styles.translationText}>{translation}</Text>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={[styles.sectionDot, { backgroundColor: Colors.gold }]} />
          <Text style={styles.sectionLabel}>Modern Insight</Text>
        </View>
        <Text style={styles.insightText}>{insight}</Text>
      </View>

      <View style={styles.karmaSection}>
        <View style={styles.karmaTitleRow}>
          <MaterialCommunityIcons name="yoga" size={16} color={Colors.saffron} />
          <Text style={styles.karmaTitle}>Karma Steps</Text>
        </View>
        {actions.map((step, i) => (
          <KarmaStep key={i} step={step} index={i} />
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.cardBg,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: Colors.border,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 1,
    shadowRadius: 12,
    elevation: 4,
    marginVertical: 4,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  verseTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: Colors.shlokaBg,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  verseTagText: {
    fontSize: 11,
    color: Colors.brownLight,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.3,
  },
  shareBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.saffron,
    backgroundColor: "rgba(255,153,51,0.06)",
  },
  shareBtnText: {
    fontSize: 12,
    color: Colors.saffron,
    fontFamily: "Inter_600SemiBold",
  },
  copiedBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(34,197,94,0.1)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "rgba(34,197,94,0.2)",
  },
  copiedText: {
    fontSize: 12,
    color: Colors.online,
    fontFamily: "Inter_500Medium",
  },
  cardTitle: {
    fontSize: 18,
    color: Colors.text,
    fontFamily: "Inter_700Bold",
    marginBottom: 16,
    lineHeight: 24,
  },
  shlokaBox: {
    backgroundColor: Colors.shlokaBg,
    borderRadius: 14,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    flexDirection: "row",
  },
  shlokaDecor: {
    width: 3,
    borderRadius: 2,
    backgroundColor: Colors.saffron,
    marginRight: 12,
    alignSelf: "stretch",
  },
  shlokaText: {
    flex: 1,
    fontSize: 15,
    color: Colors.brown,
    fontFamily: "Inter_500Medium",
    lineHeight: 26,
    fontStyle: "italic",
    letterSpacing: 0.2,
  },
  section: {
    marginBottom: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  sectionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: Colors.saffron,
  },
  sectionLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  translationText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  insightText: {
    fontSize: 14,
    color: Colors.text,
    fontFamily: "Inter_400Regular",
    lineHeight: 22,
  },
  karmaSection: {
    backgroundColor: "rgba(255,153,51,0.05)",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "rgba(255,153,51,0.15)",
    marginTop: 4,
  },
  karmaTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 12,
  },
  karmaTitle: {
    fontSize: 13,
    color: Colors.saffron,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.3,
  },
  karmaStep: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    marginBottom: 10,
  },
  karmaNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.saffron,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
    flexShrink: 0,
  },
  karmaNumberText: {
    fontSize: 11,
    color: Colors.white,
    fontFamily: "Inter_700Bold",
  },
  karmaStepText: {
    flex: 1,
    fontSize: 14,
    color: Colors.text,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
});
