import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  Pressable,
  Dimensions,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeIn,
  FadeOut,
  SlideInRight,
  SlideOutLeft,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useSharedValue,
  interpolate,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import useCompanionStore, {
  EXPRESSIVENESS_EXAMPLES,
  WARMTH_EXAMPLES,
  DEPTH_EXAMPLES,
  DIRECTNESS_EXAMPLES,
  CHALLENGE_EXAMPLES,
  ExpressivenessLevel,
  WarmthLevel,
  DepthLevel,
  DirectnessLevel,
  ChallengeFrequency,
  CompanionProfile,
} from "../state/companionStore";
import useLumenStore from "../state/lumenStore";
import { RootStackParamList } from "../navigation/RootNavigator";

const { height } = Dimensions.get("window");

// Total steps: 0=Welcome, 1=Expressiveness, 2=Warmth, 3=Depth, 4=Directness, 5=Challenge, 6=Summary, 7=Choice
const TOTAL_STEPS = 8;

interface ExampleOption {
  id: string;
  label: string;
  blurb: string;
  reply: string;
}

interface ExampleCardProps {
  option: ExampleOption;
  isSelected: boolean;
  onSelect: () => void;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
  icon: string;
  color: string;
}

const ExampleCard: React.FC<ExampleCardProps> = ({
  option,
  isSelected,
  onSelect,
  index,
  isExpanded,
  onToggleExpand,
  icon,
  color,
}) => {
  const scale = useSharedValue(1);
  const expandProgress = useSharedValue(0);

  useEffect(() => {
    expandProgress.value = withSpring(isExpanded ? 1 : 0, {
      damping: 18,
      stiffness: 180,
    });
  }, [isExpanded]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(expandProgress.value, [0, 1], [0, 180])}deg` },
    ],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.98, {}, () => {
      scale.value = withSpring(1);
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSelect();
  };

  const handleExpandPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onToggleExpand();
  };

  return (
    <Animated.View
      entering={FadeIn.delay(index * 80).duration(350)}
      style={[animatedStyle, { marginBottom: 12 }]}
    >
      <Pressable onPress={handlePress}>
        <View
          style={{
            backgroundColor: "#FFFFFF",
            borderRadius: 16,
            padding: 16,
            borderWidth: 2,
            borderColor: isSelected ? color : color + "30",
            flexDirection: "row",
            alignItems: "center",
            shadowColor: isSelected ? color : "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: isSelected ? 0.15 : 0.05,
            shadowRadius: isSelected ? 8 : 4,
            elevation: isSelected ? 4 : 2,
          }}
        >
          {/* Icon circle */}
          <View style={{
            width: 48,
            height: 48,
            borderRadius: 24,
            backgroundColor: isSelected ? color + "25" : color + "15",
            alignItems: "center",
            justifyContent: "center",
            marginRight: 14,
          }}>
            <Ionicons name={icon as any} size={24} color={color} />
          </View>

          {/* Label and blurb */}
          <View style={{ flex: 1 }}>
            <Text style={{
              fontSize: 18,
              fontWeight: "700",
              color: "#1C1917",
              marginBottom: 2,
            }}>
              {option.label}
            </Text>
            <Text style={{
              fontSize: 14,
              color: "#78716C",
              lineHeight: 20,
            }}>
              {option.blurb}
            </Text>
          </View>

          {/* Expand chevron + color bar */}
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Pressable
              onPress={handleExpandPress}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Animated.View
                style={[chevronStyle, {
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: isSelected ? color + "20" : "#F5F5F5",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 10,
                }]}
              >
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={isSelected ? color : "#A3A3A3"}
                />
              </Animated.View>
            </Pressable>

            {/* Colored accent bar */}
            <View style={{
              width: 4,
              height: 40,
              borderRadius: 2,
              backgroundColor: isSelected ? color : color + "40",
            }} />
          </View>
        </View>

        {/* Expandable reply preview */}
        {isExpanded && (
          <Animated.View
            entering={FadeIn.duration(200)}
            exiting={FadeOut.duration(150)}
            style={{
              backgroundColor: "#FAFAF9",
              marginTop: -8,
              marginHorizontal: 4,
              borderBottomLeftRadius: 14,
              borderBottomRightRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderTopWidth: 0,
              borderColor: color + "30",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
              <View style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                backgroundColor: color + "20",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 10,
                marginTop: 2,
              }}>
                <Ionicons name="chatbubble" size={12} color={color} />
              </View>
              <Text style={{
                flex: 1,
                fontSize: 15,
                lineHeight: 22,
                color: "#44403C",
              }}>
                {option.reply}
              </Text>
            </View>
          </Animated.View>
        )}
      </Pressable>
    </Animated.View>
  );
};

// Student prompt bubble - example scenario (visually prominent)
const StudentPrompt: React.FC<{ text: string }> = ({ text }) => (
  <View style={{
    marginBottom: 20,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: "#E7E5E4",
    shadowColor: "#78716C",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  }}>
    {/* Header with icon badge */}
    <View style={{
      flexDirection: "row",
      alignItems: "center",
      marginBottom: 12,
    }}>
      <View style={{
        backgroundColor: "#F5F5F4",
        borderRadius: 8,
        paddingHorizontal: 10,
        paddingVertical: 6,
        flexDirection: "row",
        alignItems: "center",
      }}>
        <View style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          backgroundColor: "#78716C",
          alignItems: "center",
          justifyContent: "center",
          marginRight: 8,
        }}>
          <Ionicons name="chatbubble-ellipses" size={12} color="#FFFFFF" />
        </View>
        <Text style={{
          fontSize: 12,
          fontWeight: "700",
          color: "#57534E",
          textTransform: "uppercase",
          letterSpacing: 0.8,
        }}>
          Example Prompt
        </Text>
      </View>
    </View>

    {/* The actual prompt text - large and readable */}
    <Text style={{
      fontSize: 17,
      fontWeight: "500",
      color: "#1C1917",
      lineHeight: 26,
    }}>
      {`"${text}"`}
    </Text>
  </View>
);

// Summary item
const SummaryItem: React.FC<{ label: string; value: string; index: number }> = ({
  label,
  value,
  index
}) => (
  <Animated.View
    entering={FadeIn.delay(index * 80).duration(300)}
    className="flex-row justify-between items-center py-3 border-b border-neutral-100"
  >
    <Text className="text-base text-neutral-500">{label}</Text>
    <Text className="text-base text-neutral-800 font-medium capitalize">{value}</Text>
  </Animated.View>
);

export default function VoiceOnboardingScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [currentStep, setCurrentStep] = useState(0);

  // Track if we're in the "intro" phase of each selection step
  const [showingIntro, setShowingIntro] = useState(true);

  // Selections
  const [expressiveness, setExpressiveness] = useState<ExpressivenessLevel | null>(null);
  const [warmth, setWarmth] = useState<WarmthLevel | null>(null);
  const [depth, setDepth] = useState<DepthLevel | null>(null);
  const [directness, setDirectness] = useState<DirectnessLevel | null>(null);
  const [challenge, setChallenge] = useState<ChallengeFrequency | null>(null);

  // Expanded option state
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);

  // Toggle expand for an option
  const handleToggleExpand = (id: string) => {
    setExpandedOptionId(expandedOptionId === id ? null : id);
  };

  // Store actions
  const setExpressivenessConfig = useCompanionStore((s) => s.setExpressiveness);
  const setWarmthConfig = useCompanionStore((s) => s.setWarmth);
  const setDepthConfig = useCompanionStore((s) => s.setDepth);
  const setDirectnessConfig = useCompanionStore((s) => s.setDirectness);
  const setChallengeConfig = useCompanionStore((s) => s.setChallenge);
  const completeVoiceSetup = useCompanionStore((s) => s.completeVoiceSetup);

  // Lumen store for starting conversation
  const completeOnboarding = useLumenStore((s) => s.completeOnboarding);
  const startNewConversation = useLumenStore((s) => s.startNewConversation);

  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(currentStep / (TOTAL_STEPS - 1), { duration: 300 });
  }, [currentStep]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExpandedOptionId(null); // Reset expanded state

    // Steps 1-5 have intro phases
    const isSelectionStep = currentStep >= 1 && currentStep <= 5;

    if (currentStep === 0) {
      setCurrentStep(1);
      setShowingIntro(true); // Start step 1 with intro
    } else if (isSelectionStep && showingIntro) {
      // Move from intro to selection
      setShowingIntro(false);
    } else if (currentStep === 1 && expressiveness) {
      setExpressivenessConfig({
        level: expressiveness,
        allowEmojis: expressiveness === "high",
        allowExclamation: expressiveness !== "low"
      });
      setCurrentStep(2);
      setShowingIntro(true); // Start next step with intro
    } else if (currentStep === 2 && warmth) {
      setWarmthConfig({ level: warmth });
      setCurrentStep(3);
      setShowingIntro(true);
    } else if (currentStep === 3 && depth) {
      setDepthConfig({ default: depth, max: "deep" });
      setCurrentStep(4);
      setShowingIntro(true);
    } else if (currentStep === 4 && directness) {
      setDirectnessConfig({ level: directness });
      setCurrentStep(5);
      setShowingIntro(true);
    } else if (currentStep === 5 && challenge) {
      setChallengeConfig({ frequency: challenge });
      setCurrentStep(6);
      setShowingIntro(false); // Summary doesn't have intro
    } else if (currentStep === 6) {
      completeVoiceSetup();
      setCurrentStep(7);
    } else if (currentStep === 7) {
      startNewConversation();
      completeOnboarding();
    }
  }, [currentStep, showingIntro, expressiveness, warmth, depth, directness, challenge]);

  // Handle taking the tour
  const handleTakeTour = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("TalkingToMe");
  }, [navigation]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedOptionId(null); // Reset expanded state

    // If we're in selection phase, go back to intro
    const isSelectionStep = currentStep >= 1 && currentStep <= 5;
    if (isSelectionStep && !showingIntro) {
      setShowingIntro(true);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      // If going back to a selection step, show the selection (not intro)
      if (currentStep - 1 >= 1 && currentStep - 1 <= 5) {
        setShowingIntro(false);
      }
    }
  };

  // Can always proceed on intro screens; need selection on selection screens
  const isSelectionStep = currentStep >= 1 && currentStep <= 5;
  const canProceed =
    currentStep === 0 ||
    (isSelectionStep && showingIntro) || // Always can proceed from intro
    (currentStep === 1 && !showingIntro && expressiveness) ||
    (currentStep === 2 && !showingIntro && warmth) ||
    (currentStep === 3 && !showingIntro && depth) ||
    (currentStep === 4 && !showingIntro && directness) ||
    (currentStep === 5 && !showingIntro && challenge) ||
    currentStep === 6 ||
    currentStep === 7;

  const getButtonText = () => {
    if (currentStep === 0) return "Build My Companion";
    if (isSelectionStep && showingIntro) return "Got it";
    if (currentStep === 6) return "Continue";
    if (currentStep === 7) return "Jump straight in";
    return "Next";
  };

  // Intro content for each step
  const stepIntros: Record<number, { title: string; blurb: string }> = {
    1: {
      title: "Messy is allowed,\ncontext is power",
      blurb: "The same question can sound casual, warm, or professional. Notice how the vibe changes — pick what feels right.",
    },
    2: {
      title: "Feelings matter\n(or maybe not)",
      blurb: "Some people want emotional acknowledgment. Others want to skip straight to the point. Neither is wrong.",
    },
    3: {
      title: "Quick hits or\ndeep dives?",
      blurb: "Do you want the short answer first, or do you like exploring all the layers right away?",
    },
    4: {
      title: "Sugar-coated\nor straight up?",
      blurb: "When something might be hard to hear, do you want me to ease into it or just tell you directly?",
    },
    5: {
      title: "Comfort zone\nor growth zone?",
      blurb: "Should I ask follow-up questions and push you to think deeper, or mostly just answer what you ask?",
    },
  };

  const renderStep = () => {
    switch (currentStep) {
      // Step 0: Welcome
      case 0:
        return (
          <Animated.View
            key="welcome"
            entering={FadeIn.duration(500)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1, justifyContent: "center" }}
          >
            <Text style={{
              fontSize: 32,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 32,
              lineHeight: 40,
            }}>
              {"Let's build your\ncompanion's voice."}
            </Text>

            {/* Key instruction cards - not fine print */}
            <View style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 18,
              marginBottom: 14,
              borderLeftWidth: 4,
              borderLeftColor: "#F59E0B",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
            }}>
              <Text style={{ fontSize: 17, color: "#292524", lineHeight: 26, fontWeight: "500" }}>
                {"Instead of describing what you want, you'll experience it."}
              </Text>
            </View>

            <View style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 18,
              marginBottom: 14,
              borderLeftWidth: 4,
              borderLeftColor: "#F59E0B",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
            }}>
              <Text style={{ fontSize: 17, color: "#292524", lineHeight: 26, fontWeight: "500" }}>
                {"I'll show you different ways I could respond. Pick the one that feels right."}
              </Text>
            </View>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 16,
              padding: 18,
              borderWidth: 2,
              borderColor: "#FCD34D",
            }}>
              <Text style={{ fontSize: 17, color: "#92400E", lineHeight: 26, fontWeight: "600" }}>
                {"Each choice shapes how I talk to you."}
              </Text>
            </View>
          </Animated.View>
        );

      // Step 1: Expressiveness
      case 1:
        if (showingIntro) {
          return (
            <Animated.View
              key="expressiveness-intro"
              entering={FadeIn.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
            >
              <Text style={{
                fontSize: 32,
                fontWeight: "800",
                color: "#1C1917",
                textAlign: "center",
                marginBottom: 40,
                lineHeight: 42,
              }}>
                {stepIntros[1].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {stepIntros[1].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="expressiveness"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            {/* Big question */}
            <Text style={{
              fontSize: 28,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 12,
              lineHeight: 36,
            }}>
              How expressive should I sound?
            </Text>

            {/* Subtitle as a visible callout */}
            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 20,
              alignSelf: "flex-start",
            }}>
              <Text style={{ fontSize: 15, color: "#92400E", fontWeight: "600" }}>
                Emojis, exclamation points, casual language
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <StudentPrompt text={EXPRESSIVENESS_EXAMPLES.prompt} />

              {Object.values(EXPRESSIVENESS_EXAMPLES.options).map((option, index) => {
                const optionConfig: Record<string, { icon: string; color: string }> = {
                  high: { icon: "sparkles", color: "#F59E0B" },
                  medium: { icon: "happy-outline", color: "#3B82F6" },
                  low: { icon: "water-outline", color: "#8B5CF6" },
                };
                const config = optionConfig[option.id] || { icon: "ellipse", color: "#737373" };
                return (
                  <ExampleCard
                    key={option.id}
                    option={option}
                    isSelected={expressiveness === option.id}
                    onSelect={() => setExpressiveness(option.id)}
                    index={index}
                    isExpanded={expandedOptionId === option.id}
                    onToggleExpand={() => handleToggleExpand(option.id)}
                    icon={config.icon}
                    color={config.color}
                  />
                );
              })}
            </ScrollView>
          </Animated.View>
        );

      // Step 2: Warmth
      case 2:
        if (showingIntro) {
          return (
            <Animated.View
              key="warmth-intro"
              entering={FadeIn.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
            >
              <Text style={{
                fontSize: 32,
                fontWeight: "800",
                color: "#1C1917",
                textAlign: "center",
                marginBottom: 40,
                lineHeight: 42,
              }}>
                {stepIntros[2].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {stepIntros[2].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="warmth"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <Text style={{
              fontSize: 28,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 12,
              lineHeight: 36,
            }}>
              How emotionally warm should I be?
            </Text>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 20,
              alignSelf: "flex-start",
            }}>
              <Text style={{ fontSize: 15, color: "#92400E", fontWeight: "600" }}>
                How much I acknowledge feelings vs. stay neutral
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <StudentPrompt text={WARMTH_EXAMPLES.prompt} />

              {Object.values(WARMTH_EXAMPLES.options).map((option, index) => {
                const optionConfig: Record<string, { icon: string; color: string }> = {
                  warm: { icon: "heart", color: "#EF4444" },
                  balanced: { icon: "hand-left-outline", color: "#3B82F6" },
                  cool: { icon: "snow-outline", color: "#8B5CF6" },
                };
                const config = optionConfig[option.id] || { icon: "ellipse", color: "#737373" };
                return (
                  <ExampleCard
                    key={option.id}
                    option={option}
                    isSelected={warmth === option.id}
                    onSelect={() => setWarmth(option.id)}
                    index={index}
                    isExpanded={expandedOptionId === option.id}
                    onToggleExpand={() => handleToggleExpand(option.id)}
                    icon={config.icon}
                    color={config.color}
                  />
                );
              })}
            </ScrollView>
          </Animated.View>
        );

      // Step 3: Depth
      case 3:
        if (showingIntro) {
          return (
            <Animated.View
              key="depth-intro"
              entering={FadeIn.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
            >
              <Text style={{
                fontSize: 32,
                fontWeight: "800",
                color: "#1C1917",
                textAlign: "center",
                marginBottom: 40,
                lineHeight: 42,
              }}>
                {stepIntros[3].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {stepIntros[3].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="depth"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <Text style={{
              fontSize: 28,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 12,
              lineHeight: 36,
            }}>
              How deep should I go by default?
            </Text>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 20,
              alignSelf: "flex-start",
            }}>
              <Text style={{ fontSize: 15, color: "#92400E", fontWeight: "600" }}>
                You can always ask for more — this is the starting point
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <StudentPrompt text={DEPTH_EXAMPLES.prompt} />

              {Object.values(DEPTH_EXAMPLES.options).map((option, index) => {
                const optionConfig: Record<string, { icon: string; color: string }> = {
                  deep: { icon: "layers", color: "#8B5CF6" },
                  medium: { icon: "git-compare-outline", color: "#3B82F6" },
                  light: { icon: "flash-outline", color: "#F59E0B" },
                };
                const config = optionConfig[option.id] || { icon: "ellipse", color: "#737373" };
                return (
                  <ExampleCard
                    key={option.id}
                    option={option}
                    isSelected={depth === option.id}
                    onSelect={() => setDepth(option.id)}
                    index={index}
                    isExpanded={expandedOptionId === option.id}
                    onToggleExpand={() => handleToggleExpand(option.id)}
                    icon={config.icon}
                    color={config.color}
                  />
                );
              })}
            </ScrollView>
          </Animated.View>
        );

      // Step 4: Directness
      case 4:
        if (showingIntro) {
          return (
            <Animated.View
              key="directness-intro"
              entering={FadeIn.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
            >
              <Text style={{
                fontSize: 32,
                fontWeight: "800",
                color: "#1C1917",
                textAlign: "center",
                marginBottom: 40,
                lineHeight: 42,
              }}>
                {stepIntros[4].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {stepIntros[4].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="directness"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <Text style={{
              fontSize: 28,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 12,
              lineHeight: 36,
            }}>
              How direct should I be?
            </Text>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 20,
              alignSelf: "flex-start",
            }}>
              <Text style={{ fontSize: 15, color: "#92400E", fontWeight: "600" }}>
                Especially when something might be hard to hear
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <StudentPrompt text={DIRECTNESS_EXAMPLES.prompt} />

              {Object.values(DIRECTNESS_EXAMPLES.options).map((option, index) => {
                const optionConfig: Record<string, { icon: string; color: string }> = {
                  direct: { icon: "arrow-forward", color: "#3B82F6" },
                  balanced: { icon: "swap-horizontal-outline", color: "#8B5CF6" },
                  gentle: { icon: "leaf-outline", color: "#10B981" },
                };
                const config = optionConfig[option.id] || { icon: "ellipse", color: "#737373" };
                return (
                  <ExampleCard
                    key={option.id}
                    option={option}
                    isSelected={directness === option.id}
                    onSelect={() => setDirectness(option.id)}
                    index={index}
                    isExpanded={expandedOptionId === option.id}
                    onToggleExpand={() => handleToggleExpand(option.id)}
                    icon={config.icon}
                    color={config.color}
                  />
                );
              })}
            </ScrollView>
          </Animated.View>
        );

      // Step 5: Challenge
      case 5:
        if (showingIntro) {
          return (
            <Animated.View
              key="challenge-intro"
              entering={FadeIn.duration(400)}
              exiting={SlideOutLeft.duration(300)}
              style={{ flex: 1, justifyContent: "center", alignItems: "center", paddingHorizontal: 20 }}
            >
              <Text style={{
                fontSize: 32,
                fontWeight: "800",
                color: "#1C1917",
                textAlign: "center",
                marginBottom: 40,
                lineHeight: 42,
              }}>
                {stepIntros[5].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {stepIntros[5].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="challenge"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1 }}
          >
            <Text style={{
              fontSize: 28,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 12,
              lineHeight: 36,
            }}>
              How much should I push you?
            </Text>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 12,
              paddingHorizontal: 14,
              paddingVertical: 10,
              marginBottom: 20,
              alignSelf: "flex-start",
            }}>
              <Text style={{ fontSize: 15, color: "#92400E", fontWeight: "600" }}>
                Questions, counterpoints, or nudges to go further
              </Text>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }}>
              <StudentPrompt text={CHALLENGE_EXAMPLES.prompt} />

              {Object.values(CHALLENGE_EXAMPLES.options).map((option, index) => {
                const optionConfig: Record<string, { icon: string; color: string }> = {
                  high: { icon: "flame", color: "#F97316" },
                  medium: { icon: "pulse-outline", color: "#3B82F6" },
                  low: { icon: "bed-outline", color: "#8B5CF6" },
                };
                const config = optionConfig[option.id] || { icon: "ellipse", color: "#737373" };
                return (
                  <ExampleCard
                    key={option.id}
                    option={option}
                    isSelected={challenge === option.id}
                    onSelect={() => setChallenge(option.id)}
                    index={index}
                    isExpanded={expandedOptionId === option.id}
                    onToggleExpand={() => handleToggleExpand(option.id)}
                    icon={config.icon}
                    color={config.color}
                  />
                );
              })}
            </ScrollView>
          </Animated.View>
        );

      // Step 6: Summary
      case 6:
        return (
          <Animated.View
            key="summary"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            {/* Main headline - big and clear */}
            <Text style={{ fontSize: 26, fontWeight: "700", color: "#1C1917", marginBottom: 8 }}>
              {"Here's your Lumen."}
            </Text>
            <Text style={{ fontSize: 16, color: "#57534E", marginBottom: 24, lineHeight: 24 }}>
              {"Built around how you like to think."}
            </Text>

            {/* Personality traits - bold visual tiles */}
            <ScrollView
              showsVerticalScrollIndicator={false}
              style={{ marginBottom: 20 }}
              contentContainerStyle={{ gap: 12 }}
            >
              {[
                { label: "Expressiveness", value: expressiveness || "medium", icon: "sparkles" as const, color: "#F59E0B" },
                { label: "Warmth", value: warmth || "balanced", icon: "heart" as const, color: "#EF4444" },
                { label: "Default Depth", value: depth || "medium", icon: "layers" as const, color: "#8B5CF6" },
                { label: "Directness", value: directness || "balanced", icon: "arrow-forward" as const, color: "#3B82F6" },
                { label: "Challenge", value: challenge || "medium", icon: "flame" as const, color: "#F97316" },
              ].map((trait, idx) => (
                <Animated.View
                  key={trait.label}
                  entering={FadeIn.delay(idx * 80).duration(400)}
                  style={{
                    backgroundColor: "#FFFFFF",
                    borderRadius: 16,
                    padding: 16,
                    borderWidth: 2,
                    borderColor: trait.color + "30",
                    flexDirection: "row",
                    alignItems: "center",
                    shadowColor: trait.color,
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 8,
                    elevation: 3,
                  }}
                >
                  {/* Icon circle */}
                  <View style={{
                    width: 44,
                    height: 44,
                    borderRadius: 22,
                    backgroundColor: trait.color + "20",
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 14,
                  }}>
                    <Ionicons name={trait.icon} size={22} color={trait.color} />
                  </View>

                  {/* Label and value */}
                  <View style={{ flex: 1 }}>
                    <Text style={{
                      fontSize: 13,
                      fontWeight: "500",
                      color: "#78716C",
                      textTransform: "uppercase",
                      letterSpacing: 0.5,
                      marginBottom: 2,
                    }}>
                      {trait.label}
                    </Text>
                    <Text style={{
                      fontSize: 20,
                      fontWeight: "700",
                      color: "#1C1917",
                      textTransform: "capitalize",
                    }}>
                      {trait.value}
                    </Text>
                  </View>

                  {/* Colored accent bar */}
                  <View style={{
                    width: 4,
                    height: 36,
                    borderRadius: 2,
                    backgroundColor: trait.color,
                  }} />
                </Animated.View>
              ))}
            </ScrollView>

            {/* BIG PROMINENT CHANGEABLE NOTICE */}
            <Animated.View
              entering={FadeIn.delay(350).duration(400)}
              style={{
                backgroundColor: "#F59E0B",
                borderRadius: 20,
                padding: 20,
                shadowColor: "#F59E0B",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
                elevation: 8,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: "rgba(255,255,255,0.25)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 14,
                }}>
                  <Ionicons name="settings-outline" size={24} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 17, fontWeight: "700", color: "#FFFFFF", marginBottom: 4 }}>
                    {"Not permanent"}
                  </Text>
                  <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.9)", lineHeight: 20 }}>
                    {"Change these anytime in your profile"}
                  </Text>
                </View>
              </View>
            </Animated.View>
          </Animated.View>
        );

      // Step 7: Choice - Tour or Jump In
      case 7:
        return (
          <Animated.View
            key="choice"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            style={{ flex: 1, justifyContent: "center" }}
          >
            <Text style={{
              fontSize: 32,
              fontWeight: "800",
              color: "#1C1917",
              marginBottom: 24,
            }}>
              {"One more thing."}
            </Text>

            {/* Key message cards */}
            <View style={{
              backgroundColor: "#FFFFFF",
              borderRadius: 16,
              padding: 18,
              marginBottom: 14,
              borderLeftWidth: 4,
              borderLeftColor: "#F59E0B",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
            }}>
              <Text style={{ fontSize: 17, color: "#292524", lineHeight: 26, fontWeight: "500" }}>
                {"Building Lumen is only half about how I talk to you."}
              </Text>
            </View>

            <View style={{
              backgroundColor: "#FEF3C7",
              borderRadius: 16,
              padding: 18,
              marginBottom: 24,
              borderWidth: 2,
              borderColor: "#FCD34D",
            }}>
              <Text style={{ fontSize: 17, color: "#92400E", lineHeight: 26, fontWeight: "600" }}>
                {"The other half is learning the different ways you can talk to me."}
              </Text>
            </View>

            {/* Tour option - prominent */}
            <Pressable
              onPress={handleTakeTour}
              style={{
                backgroundColor: "#F59E0B",
                borderRadius: 20,
                padding: 20,
                marginBottom: 16,
                shadowColor: "#F59E0B",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.3,
                shadowRadius: 12,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={{
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  backgroundColor: "rgba(255,255,255,0.25)",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 14,
                }}>
                  <Ionicons name="compass-outline" size={24} color="#FFFFFF" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 18, fontWeight: "700", color: "#FFFFFF", marginBottom: 2 }}>
                    Take the 2-minute tour
                  </Text>
                  <Text style={{ fontSize: 14, color: "rgba(255,255,255,0.9)" }}>
                    Learn conversation moves that unlock more
                  </Text>
                </View>
                <Ionicons name="chevron-forward" size={22} color="white" />
              </View>
            </Pressable>

            {/* Skip hint - still visible but clearly secondary */}
            <Text style={{ fontSize: 14, color: "#A8A29E", textAlign: "center" }}>
              {"Or jump straight in below — you can always learn as you go."}
            </Text>
          </Animated.View>
        );

      default:
        return null;
    }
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
          height: height * 0.4,
        }}
      />

      <View
        style={{ paddingTop: insets.top + 16 }}
        className="flex-1 px-5"
      >
        {/* Header - Lumen branding first */}
        <Animated.View
          entering={FadeIn.duration(500)}
          className="mb-3"
        >
          <Text className="text-2xl font-light text-amber-600 tracking-tight">
            Lumen
          </Text>
        </Animated.View>

        {/* Progress bar - hide on intro screens and choice step */}
        {currentStep > 0 && currentStep < 7 && !showingIntro && (
          <View className="h-1 bg-neutral-200 rounded-full mb-5 overflow-hidden">
            <Animated.View
              style={progressStyle}
              className="h-full bg-amber-400 rounded-full"
            />
          </View>
        )}

        {/* Step content */}
        <View className="flex-1">{renderStep()}</View>

        {/* Buttons */}
        <View style={{ paddingBottom: insets.bottom + 16 }} className="pt-4">
          {/* On choice step (7), show a secondary styled button */}
          <Pressable
            onPress={handleNext}
            disabled={!canProceed}
            className={`rounded-full py-4 items-center ${
              currentStep === 7
                ? "bg-white border-2 border-neutral-200"
                : canProceed
                ? "bg-amber-500"
                : "bg-neutral-200"
            }`}
          >
            <Text
              className={`text-base font-semibold ${
                currentStep === 7
                  ? "text-neutral-600"
                  : canProceed
                  ? "text-white"
                  : "text-neutral-400"
              }`}
            >
              {getButtonText()}
            </Text>
          </Pressable>

          {currentStep > 0 && currentStep < 6 && !showingIntro && (
            <Pressable
              onPress={handleBack}
              className="py-3 items-center mt-2"
            >
              <Text className="text-neutral-500">Back</Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}
