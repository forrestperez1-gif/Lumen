import React, { useState } from "react";
import { View, Text, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, { FadeIn, FadeInDown } from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import * as Haptics from "expo-haptics";
import useLumenStore, { STANCE_BEHAVIORS } from "../state/lumenStore";
import useCompanionStore, {
  ExpressivenessLevel,
  WarmthLevel,
  DepthLevel,
  DirectnessLevel,
  ChallengeFrequency,
  EXPRESSIVENESS_EXAMPLES,
  WARMTH_EXAMPLES,
  DEPTH_EXAMPLES,
  DIRECTNESS_EXAMPLES,
  CHALLENGE_EXAMPLES,
} from "../state/companionStore";
import useThreadStore from "../state/threadStore";
import { format, formatDistanceToNow } from "date-fns";

const StatCard: React.FC<{
  label: string;
  value: string | number;
  icon: string;
  delay: number;
}> = ({ label, value, icon, delay }) => (
  <Animated.View
    entering={FadeInDown.delay(delay).duration(400).springify()}
    className="bg-white rounded-2xl p-4 flex-1 mx-1 border border-neutral-100"
  >
    <Text className="text-2xl mb-2">{icon}</Text>
    <Text className="text-2xl font-semibold text-neutral-800">{value}</Text>
    <Text className="text-sm text-neutral-500 mt-1">{label}</Text>
  </Animated.View>
);

const InsightCard: React.FC<{
  title: string;
  items: string[];
  emptyMessage: string;
  delay: number;
}> = ({ title, items, emptyMessage, delay }) => (
  <Animated.View
    entering={FadeInDown.delay(delay).duration(400).springify()}
    className="bg-white rounded-2xl p-5 mb-4 border border-neutral-100"
  >
    <Text className="text-base font-semibold text-neutral-800 mb-3">
      {title}
    </Text>
    {items.length > 0 ? (
      items.slice(0, 5).map((item, index) => (
        <View key={index} className="flex-row items-start mb-2">
          <View className="w-1.5 h-1.5 rounded-full bg-amber-400 mt-2 mr-3" />
          <Text className="text-sm text-neutral-600 flex-1">{item}</Text>
        </View>
      ))
    ) : (
      <Text className="text-sm text-neutral-400 italic">{emptyMessage}</Text>
    )}
  </Animated.View>
);

// Trait Slider Component for adjusting personality traits
interface TraitOption<T> {
  value: T;
  label: string;
  description: string;
}

interface TraitSliderProps<T> {
  title: string;
  options: TraitOption<T>[];
  currentValue: T;
  onSelect: (value: T) => void;
}

function TraitSlider<T extends string>({ title, options, currentValue, onSelect }: TraitSliderProps<T>) {
  const currentIndex = options.findIndex(o => o.value === currentValue);

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ fontSize: 14, fontWeight: "600", color: "#404040", marginBottom: 8 }}>
        {title}
      </Text>

      {/* Slider track */}
      <View style={{
        flexDirection: "row",
        backgroundColor: "#F5F5F5",
        borderRadius: 12,
        padding: 4,
        marginBottom: 8,
      }}>
        {options.map((option, idx) => {
          const isSelected = option.value === currentValue;
          return (
            <Pressable
              key={option.value}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onSelect(option.value);
              }}
              style={{
                flex: 1,
                paddingVertical: 10,
                paddingHorizontal: 8,
                borderRadius: 8,
                backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                shadowColor: isSelected ? "#000" : "transparent",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: isSelected ? 0.1 : 0,
                shadowRadius: 2,
                elevation: isSelected ? 2 : 0,
              }}
            >
              <Text style={{
                textAlign: "center",
                fontSize: 13,
                fontWeight: isSelected ? "600" : "400",
                color: isSelected ? "#B45309" : "#737373",
              }}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Description of current selection */}
      <Text style={{ fontSize: 12, color: "#A3A3A3", textAlign: "center" }}>
        {options[currentIndex]?.description || ""}
      </Text>
    </View>
  );
}

export default function IdentityScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation();
  const profile = useLumenStore((s) => s.profile);
  const resetLumenStore = useLumenStore((s) => s.resetStore);
  const resetCompanionStore = useCompanionStore((s) => s.resetStore);
  const resetThreadStore = useThreadStore((s) => s.resetThreads);

  // Companion profile state and setters
  const companionProfile = useCompanionStore((s) => s.profile);
  const setExpressiveness = useCompanionStore((s) => s.setExpressiveness);
  const setWarmth = useCompanionStore((s) => s.setWarmth);
  const setDepth = useCompanionStore((s) => s.setDepth);
  const setDirectness = useCompanionStore((s) => s.setDirectness);
  const setChallenge = useCompanionStore((s) => s.setChallenge);

  // Expanded state for personality section
  const [personalityExpanded, setPersonalityExpanded] = useState(false);

  const memberSince = profile.createdAt
    ? format(new Date(profile.createdAt), "MMMM yyyy")
    : "Recently";

  const lastActive = profile.lastActiveAt
    ? formatDistanceToNow(new Date(profile.lastActiveAt), { addSuffix: true })
    : "Just now";

  const handleReset = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
    resetThreadStore();
    resetCompanionStore();
    resetLumenStore();
  };

  // Trait options with descriptions
  const expressivenessOptions: TraitOption<ExpressivenessLevel>[] = [
    { value: "low", label: "Calm", description: EXPRESSIVENESS_EXAMPLES.options.low.blurb },
    { value: "medium", label: "Friendly", description: EXPRESSIVENESS_EXAMPLES.options.medium.blurb },
    { value: "high", label: "Energetic", description: EXPRESSIVENESS_EXAMPLES.options.high.blurb },
  ];

  const warmthOptions: TraitOption<WarmthLevel>[] = [
    { value: "cool", label: "Cool", description: WARMTH_EXAMPLES.options.cool.blurb },
    { value: "balanced", label: "Balanced", description: WARMTH_EXAMPLES.options.balanced.blurb },
    { value: "warm", label: "Warm", description: WARMTH_EXAMPLES.options.warm.blurb },
  ];

  const depthOptions: TraitOption<DepthLevel>[] = [
    { value: "light", label: "Light", description: DEPTH_EXAMPLES.options.light.blurb },
    { value: "medium", label: "Medium", description: DEPTH_EXAMPLES.options.medium.blurb },
    { value: "deep", label: "Deep", description: DEPTH_EXAMPLES.options.deep.blurb },
  ];

  const directnessOptions: TraitOption<DirectnessLevel>[] = [
    { value: "gentle", label: "Gentle", description: DIRECTNESS_EXAMPLES.options.gentle.blurb },
    { value: "balanced", label: "Balanced", description: DIRECTNESS_EXAMPLES.options.balanced.blurb },
    { value: "direct", label: "Direct", description: DIRECTNESS_EXAMPLES.options.direct.blurb },
  ];

  const challengeOptions: TraitOption<ChallengeFrequency>[] = [
    { value: "low", label: "Low", description: CHALLENGE_EXAMPLES.options.low.blurb },
    { value: "medium", label: "Medium", description: CHALLENGE_EXAMPLES.options.medium.blurb },
    { value: "high", label: "High", description: CHALLENGE_EXAMPLES.options.high.blurb },
  ];

  const getStanceLabel = () => {
    const labels: Record<string, string> = {
      guide: "Your Guide",
      co_explorer: "Co-Explorer",
      favorite_student: "Favorite Student",
      just_real: "Keeping It Real",
    };
    return labels[profile.relationalStance || "co_explorer"];
  };

  const getDepthLabel = () => {
    const labels: Record<string, string> = {
      deep_trail: "Deep Diver",
      mixed: "Balanced Explorer",
    };
    return labels[profile.explorationDepth] || "Explorer";
  };

  const getExplorationStyleLabel = () => {
    const labels: Record<string, string> = {
      wandering: "Wanderer",
      building: "Builder",
      connecting: "Connector",
      flexible: "Flexible",
    };
    return labels[profile.explorationStyle || "flexible"];
  };

  // Generate reflection based on question types
  const getReflectionLine = () => {
    const types = profile.questionTypes ?? [];
    if (types.length === 0) {
      return "Your curiosity patterns will emerge as you explore.";
    }
    if (types.includes("big picture")) {
      return "Lately, you have been drawn toward questions about how the world fits together.";
    }
    if (types.includes("personal")) {
      return "Lately, you have been drawn toward questions that connect different parts of your life.";
    }
    if (types.includes("about the future")) {
      return "Lately, you have been poking at what might come next.";
    }
    return "Your curiosity is taking shape. Keep exploring.";
  };

  return (
    <View className="flex-1 bg-stone-50">
      <LinearGradient
        colors={["#FEF3C7", "#FFFBEB", "#FAFAF9"]}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 300,
        }}
      />

      {/* Header */}
      <View style={{ paddingTop: insets.top + 10 }} className="px-4 pb-4">
        <View className="flex-row items-center justify-between">
          <Pressable
            onPress={() => navigation.goBack()}
            className="p-2 -ml-2"
          >
            <Ionicons name="close" size={28} color="#78716C" />
          </Pressable>
          <Text className="text-lg font-medium text-neutral-800">
            Who You Are Becoming
          </Text>
          <View className="w-10" />
        </View>
      </View>

      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Lumen's Personality - PROMINENT at top */}
        <Animated.View
          entering={FadeIn.duration(400)}
          className="mt-4 mb-6"
        >
          <Pressable
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              setPersonalityExpanded(!personalityExpanded);
            }}
            style={{
              backgroundColor: personalityExpanded ? "#FFFFFF" : "#FEF3C7",
              borderRadius: 20,
              borderWidth: personalityExpanded ? 1 : 2,
              borderColor: personalityExpanded ? "#E5E5E5" : "#F59E0B",
              overflow: "hidden",
            }}
          >
            {/* Header */}
            <View style={{
              padding: 20,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}>
              <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
                <View style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: personalityExpanded ? "#FEF3C7" : "#FDE68A",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 14,
                }}>
                  <Ionicons name="options" size={22} color="#B45309" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontWeight: "600", color: "#292524" }}>
                    {"Lumen's Voice"}
                  </Text>
                  <Text style={{ fontSize: 13, color: "#78716C", marginTop: 2 }}>
                    {personalityExpanded ? "Adjust how Lumen talks to you" : "Tap to customize personality"}
                  </Text>
                </View>
              </View>
              <View style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: personalityExpanded ? "#F5F5F5" : "#FDE68A",
                alignItems: "center",
                justifyContent: "center",
              }}>
                <Ionicons
                  name={personalityExpanded ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={personalityExpanded ? "#737373" : "#B45309"}
                />
              </View>
            </View>

            {/* Expandable content with sliders */}
            {personalityExpanded && (
              <Animated.View
                entering={FadeIn.duration(200)}
                style={{ paddingHorizontal: 20, paddingBottom: 24, borderTopWidth: 1, borderTopColor: "#F5F5F5" }}
              >
                <Text style={{ fontSize: 12, color: "#A3A3A3", marginTop: 16, marginBottom: 20, textAlign: "center" }}>
                  {"Changes take effect in your next conversation"}
                </Text>

                <TraitSlider
                  title="Expressiveness"
                  options={expressivenessOptions}
                  currentValue={companionProfile.expressiveness.level}
                  onSelect={(value) => setExpressiveness({
                    level: value,
                    allowEmojis: value === "high",
                    allowExclamation: value !== "low"
                  })}
                />

                <TraitSlider
                  title="Warmth"
                  options={warmthOptions}
                  currentValue={companionProfile.warmth.level}
                  onSelect={(value) => setWarmth({ level: value })}
                />

                <TraitSlider
                  title="Default Depth"
                  options={depthOptions}
                  currentValue={companionProfile.depth.default}
                  onSelect={(value) => setDepth({ default: value, max: "deep" })}
                />

                <TraitSlider
                  title="Directness"
                  options={directnessOptions}
                  currentValue={companionProfile.directness.level}
                  onSelect={(value) => setDirectness({ level: value })}
                />

                <TraitSlider
                  title="Challenge Level"
                  options={challengeOptions}
                  currentValue={companionProfile.challenge.frequency}
                  onSelect={(value) => setChallenge({ frequency: value })}
                />
              </Animated.View>
            )}
          </Pressable>
        </Animated.View>

        {/* Identity header - moved below personality */}
        <Animated.View
          entering={FadeInDown.delay(100).duration(400).springify()}
          className="items-center mb-6"
        >
          <View className="w-16 h-16 rounded-full bg-amber-100 items-center justify-center mb-3">
            <Text className="text-3xl">✨</Text>
          </View>
          <Text className="text-lg font-semibold text-neutral-800">
            {profile.username || "Explorer"}
          </Text>
          <Text className="text-sm text-neutral-500 mt-1">
            {getExplorationStyleLabel()} · {getStanceLabel()}
          </Text>
          <Text className="text-xs text-neutral-400 mt-1">
            Learning with Lumen since {memberSince}
          </Text>
        </Animated.View>

        {/* Reflection line */}
        <Animated.View
          entering={FadeInDown.delay(150).duration(400).springify()}
          className="bg-amber-50 rounded-2xl p-4 mb-5 border border-amber-100"
        >
          <Text className="text-sm text-amber-800 leading-5 italic text-center">
            {getReflectionLine()}
          </Text>
        </Animated.View>

        {/* Stats row */}
        <View className="flex-row mb-5">
          <StatCard
            label="Conversations"
            value={profile.totalConversations}
            icon="💬"
            delay={200}
          />
          <StatCard
            label="Topics"
            value={profile.topicsExplored.length}
            icon="🧭"
            delay={250}
          />
        </View>

        {/* Surprising questions */}
        <InsightCard
          title="Questions that surprised you"
          items={profile.surprisingQuestions.map((q) => q.question)}
          emptyMessage="Your most interesting questions will appear here as you explore."
          delay={300}
        />

        {/* Topics explored */}
        <InsightCard
          title="Topics you have explored"
          items={profile.topicsExplored}
          emptyMessage="The ideas you dig into will be tracked here."
          delay={350}
        />

        {/* Curiosity patterns */}
        <InsightCard
          title="Patterns in your curiosity"
          items={profile.curiosityPatterns}
          emptyMessage="Over time, Lumen will notice themes in what draws your attention."
          delay={400}
        />

        {/* Quick stats row */}
        <Animated.View
          entering={FadeInDown.delay(450).duration(400).springify()}
          className="bg-white rounded-2xl p-5 mb-4 border border-neutral-100"
        >
          <Text className="text-base font-semibold text-neutral-800 mb-3">
            Quick Info
          </Text>
          <View className="space-y-2">
            <View className="flex-row justify-between py-2 border-b border-neutral-50">
              <Text className="text-sm text-neutral-500">Relationship</Text>
              <Text className="text-sm text-neutral-800">{getStanceLabel()}</Text>
            </View>
            <View className="flex-row justify-between py-2 border-b border-neutral-50">
              <Text className="text-sm text-neutral-500">Exploration style</Text>
              <Text className="text-sm text-neutral-800">{getExplorationStyleLabel()}</Text>
            </View>
            <View className="flex-row justify-between py-2">
              <Text className="text-sm text-neutral-500">Last active</Text>
              <Text className="text-sm text-neutral-800">{lastActive}</Text>
            </View>
          </View>
        </Animated.View>

        {/* Reset option */}
        <Animated.View
          entering={FadeInDown.delay(500).duration(400)}
          className="mt-4"
        >
          <Pressable
            onPress={handleReset}
            className="py-4 items-center"
          >
            <Text className="text-sm text-red-500">Start Over</Text>
            <Text className="text-xs text-neutral-400 mt-1">
              Reset your companion and begin fresh
            </Text>
          </Pressable>
        </Animated.View>
      </ScrollView>
    </View>
  );
}
