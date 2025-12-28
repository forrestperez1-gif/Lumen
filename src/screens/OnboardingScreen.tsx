import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  TextInput,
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
import useLumenStore, {
  RelationalStance,
  ExplorationStyle,
  LearningFeel,
  EXPLORATION_CONFIRMATIONS,
  LEARNING_FEEL_CONFIRMATIONS,
  STANCE_BEHAVIORS,
} from "../state/lumenStore";

const { height } = Dimensions.get("window");

// Total steps: 0=Welcome, 1=Q1, 2=Q2, 3=Q3, 4=Reframe, 5=FirstCuriosity
const TOTAL_STEPS = 6;

// Option structure with title, blurb, and expanded detail
interface OptionData {
  id: string;
  title: string;
  blurb: string;
  detail: string;
}

// Q1: Exploration Style options
const explorationOptions: Array<OptionData & { id: ExplorationStyle }> = [
  {
    id: "wandering",
    title: "Wandering",
    blurb: "Follow the spark",
    detail: "I like to let curiosity lead. One thing sparks another, and I enjoy seeing where the trail goes without a strict plan.",
  },
  {
    id: "building",
    title: "Building",
    blurb: "Layer by layer",
    detail: "I learn best when things stack logically. Start with the foundation, then add layers. I want to really understand each part before moving on.",
  },
  {
    id: "connecting",
    title: "Connecting",
    blurb: "Find the patterns",
    detail: "I love when things click together. Finding patterns between different subjects makes everything feel more meaningful and easier to remember.",
  },
  {
    id: "flexible",
    title: "Flexible",
    blurb: "Read the moment",
    detail: "Depends on my mood and the topic. Sometimes I want to wander, sometimes I need structure. I trust you to read the moment.",
  },
];

// Q2: Learning Feel options
const learningFeelOptions: Array<OptionData & { id: LearningFeel }> = [
  {
    id: "discovery",
    title: "Discovery",
    blurb: "Find hidden doors",
    detail: "Learning feels best when it reveals secrets — like finding a door I did not know existed. I want that spark of wonder.",
  },
  {
    id: "building_mine",
    title: "Creating",
    blurb: "Make something mine",
    detail: "I want to make something, not just absorb information. Learning should leave me with something I can use, shape, or call mine.",
  },
  {
    id: "real_life",
    title: "Grounded",
    blurb: "See how it lands",
    detail: "Abstract ideas are fine, but I need to see how they land in the real world. Show me how it matters beyond the page.",
  },
  {
    id: "open",
    title: "Open",
    blurb: "Let it unfold",
    detail: "I do not have strong expectations yet. I am curious to explore and figure out what resonates as we go.",
  },
];

// Q3: Relational Stance options
const relationshipOptions: Array<OptionData & { id: RelationalStance }> = [
  {
    id: "guide",
    title: "A Guide",
    blurb: "Lead the way",
    detail: "I want someone steady who breaks things down clearly and helps me reach the next question — even the ones I did not know to ask.",
  },
  {
    id: "co_explorer",
    title: "A Co-explorer",
    blurb: "Think together",
    detail: "I do not need a teacher above me. I want a thinking partner on my level — you propose, I push back, we figure it out together.",
  },
  {
    id: "favorite_student",
    title: "A Challenger",
    blurb: "Push my limits",
    detail: "Treat me like I am capable of more. Be warm, but do not go easy on me. I want to grow, even if it means being uncomfortable.",
  },
  {
    id: "just_real",
    title: "Just Real",
    blurb: "Keep it direct",
    detail: "Skip the fluff. I do not need hand-holding or extra warmth — just be straightforward and kind. Get to the point.",
  },
];

interface OptionCardProps {
  option: OptionData;
  isSelected: boolean;
  onSelect: () => void;
  index: number;
  isExpanded: boolean;
  onToggleExpand: () => void;
}

const OptionCard: React.FC<OptionCardProps> = ({
  option,
  isSelected,
  onSelect,
  index,
  isExpanded,
  onToggleExpand,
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

  const detailStyle = useAnimatedStyle(() => ({
    height: interpolate(expandProgress.value, [0, 1], [0, 72]),
    opacity: expandProgress.value,
    marginTop: interpolate(expandProgress.value, [0, 1], [0, 12]),
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [
      { rotate: `${interpolate(expandProgress.value, [0, 1], [0, 180])}deg` },
    ],
  }));

  const handlePress = () => {
    scale.value = withSpring(0.97, {}, () => {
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
      style={animatedStyle}
      className="mb-3"
    >
      <Pressable onPress={handlePress}>
        <View
          className={`rounded-2xl px-5 py-4 border-2 ${
            isSelected
              ? "border-amber-400 bg-amber-50"
              : "border-neutral-200 bg-white"
          }`}
        >
          {/* Title row with expand button */}
          <View className="flex-row items-center justify-between">
            <View className="flex-1 pr-3">
              <Text
                className={`text-base font-semibold ${
                  isSelected ? "text-amber-900" : "text-neutral-800"
                }`}
              >
                {option.title}
              </Text>
              <Text
                className={`text-sm mt-0.5 ${
                  isSelected ? "text-amber-700" : "text-neutral-500"
                }`}
              >
                {option.blurb}
              </Text>
            </View>

            {/* Expand chevron */}
            <Pressable
              onPress={handleExpandPress}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
            >
              <Animated.View
                style={chevronStyle}
                className={`w-7 h-7 rounded-full items-center justify-center ${
                  isSelected ? "bg-amber-100" : "bg-neutral-100"
                }`}
              >
                <Ionicons
                  name="chevron-down"
                  size={16}
                  color={isSelected ? "#B45309" : "#737373"}
                />
              </Animated.View>
            </Pressable>
          </View>

          {/* Expandable detail */}
          <Animated.View style={detailStyle} className="overflow-hidden">
            <View
              className={`pt-3 border-t ${
                isSelected ? "border-amber-200" : "border-neutral-100"
              }`}
            >
              <Text
                className={`text-sm leading-5 ${
                  isSelected ? "text-amber-800" : "text-neutral-600"
                }`}
              >
                {option.detail}
              </Text>
            </View>
          </Animated.View>
        </View>
      </Pressable>
    </Animated.View>
  );
};

// Micro-confirmation component
const MicroConfirmation: React.FC<{ text: string }> = ({ text }) => (
  <Animated.View
    entering={FadeIn.duration(400)}
    exiting={FadeOut.duration(200)}
    className="mt-4 px-4 py-3 bg-amber-50 rounded-xl border border-amber-100"
  >
    <Text className="text-sm text-amber-800 leading-5 italic">{text}</Text>
  </Animated.View>
);

// Text content constants to avoid apostrophe issues in JSX
const WELCOME_TEXT = {
  headline: "Hey.\nThis is something different.",
  body1: "Curiosity gets rewarded here — not with points or grades, but with real answers to questions you did not know how to ask.",
  body2: "That is where I come in.",
  body3: "You have the questions in you. I just help you hear them.",
  body4: "Let us see what one of them sounds like.",
};

const REFRAME_TEXT = {
  headline: "One last thing before we start.",
  body1: "This is not a search bar.",
  body2: "You do not have to get the words perfect. You can talk to me the way you would talk to someone thinking with you — out loud, half-finished, even confused.",
  body3: "That is how the best questions show up.",
  hint: "If you are unsure how to start, try:",
  example1: "I do not really know how to ask this...",
  example2: "This might sound weird, but...",
  example3: "I have been stuck on something.",
};

const CURIOSITY_TEXT = {
  question: "What is something you have always been curious about — even if you did not know how to ask it?",
  placeholder: "I have been wondering about...",
  hint: "You do not have to get the words perfect.\nTalk to me the way you would talk to someone thinking with you.",
};

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);

  // Selections
  const [explorationStyle, setExplorationStyle] = useState<ExplorationStyle | null>(null);
  const [learningFeel, setLearningFeel] = useState<LearningFeel | null>(null);
  const [relationalStance, setRelationalStance] = useState<RelationalStance | null>(null);
  const [firstCuriosity, setFirstCuriosity] = useState("");

  // Confirmation states
  const [showExplorationConfirm, setShowExplorationConfirm] = useState(false);
  const [showLearningConfirm, setShowLearningConfirm] = useState(false);
  const [showStanceConfirm, setShowStanceConfirm] = useState(false);

  // Expanded option state
  const [expandedOptionId, setExpandedOptionId] = useState<string | null>(null);

  const updateProfile = useLumenStore((s) => s.updateProfile);
  const completeOnboarding = useLumenStore((s) => s.completeOnboarding);
  const startNewConversation = useLumenStore((s) => s.startNewConversation);

  const progressWidth = useSharedValue(0);

  useEffect(() => {
    // Progress: steps 0-5 map to 0-100%
    progressWidth.value = withTiming(currentStep / (TOTAL_STEPS - 1), { duration: 300 });
  }, [currentStep]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  // Handle exploration style selection
  const handleExplorationSelect = (style: ExplorationStyle) => {
    setExplorationStyle(style);
    setShowExplorationConfirm(true);
  };

  // Handle learning feel selection
  const handleLearningFeelSelect = (feel: LearningFeel) => {
    setLearningFeel(feel);
    setShowLearningConfirm(true);
  };

  // Handle relational stance selection
  const handleStanceSelect = (stance: RelationalStance) => {
    setRelationalStance(stance);
    setShowStanceConfirm(true);
  };

  // Toggle expand for an option
  const handleToggleExpand = (id: string) => {
    setExpandedOptionId(expandedOptionId === id ? null : id);
  };

  // Derive companion profile from selections
  const deriveCompanionProfile = () => {
    let explorationDepth: "deep_trail" | "mixed" = "mixed";

    // Deep trail for builders and favorite students
    if (explorationStyle === "building" || relationalStance === "favorite_student") {
      explorationDepth = "deep_trail";
    }

    return { explorationDepth };
  };

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setExpandedOptionId(null); // Reset expanded state

    if (currentStep === 0) {
      // Welcome -> Q1
      setCurrentStep(1);
    } else if (currentStep === 1 && explorationStyle) {
      // Q1 -> Q2
      setShowExplorationConfirm(false);
      setCurrentStep(2);
    } else if (currentStep === 2 && learningFeel) {
      // Q2 -> Q3
      setShowLearningConfirm(false);
      setCurrentStep(3);
    } else if (currentStep === 3 && relationalStance) {
      // Q3 -> Reframe
      setShowStanceConfirm(false);
      setCurrentStep(4);
    } else if (currentStep === 4) {
      // Reframe -> First Curiosity
      setCurrentStep(5);
    } else if (currentStep === 5) {
      // Complete onboarding
      const derived = deriveCompanionProfile();
      updateProfile({
        explorationStyle: explorationStyle || undefined,
        learningFeel: learningFeel || undefined,
        relationalStance: relationalStance || undefined,
        explorationDepth: derived.explorationDepth,
        firstTrailStarted: true,
      });
      startNewConversation(firstCuriosity.trim() || undefined);
      completeOnboarding();
    }
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setExpandedOptionId(null); // Reset expanded state
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const canProceed =
    currentStep === 0 ||
    (currentStep === 1 && explorationStyle) ||
    (currentStep === 2 && learningFeel) ||
    (currentStep === 3 && relationalStance) ||
    currentStep === 4 ||
    currentStep === 5;

  const getButtonText = () => {
    if (currentStep === 0) return "Start";
    if (currentStep === 4) return "Okay, let us try it";
    if (currentStep === 5) return firstCuriosity.trim() ? "Let us explore this" : "Skip for now";
    return "Next";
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
            className="flex-1 justify-center"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-6 leading-8">
              {WELCOME_TEXT.headline}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-6">
              {WELCOME_TEXT.body1}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-6">
              {WELCOME_TEXT.body2}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-6">
              {WELCOME_TEXT.body3}
            </Text>
            <Text className="text-base text-neutral-700 leading-7 font-medium">
              {WELCOME_TEXT.body4}
            </Text>
          </Animated.View>
        );

      // Step 1: Q1 - Exploration Style
      case 1:
        return (
          <Animated.View
            key="q1"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-6">
              How do you like to explore ideas?
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {explorationOptions.map((option, index) => (
                <OptionCard
                  key={option.id}
                  option={option}
                  isSelected={explorationStyle === option.id}
                  onSelect={() => handleExplorationSelect(option.id)}
                  index={index}
                  isExpanded={expandedOptionId === option.id}
                  onToggleExpand={() => handleToggleExpand(option.id)}
                />
              ))}
              {showExplorationConfirm && explorationStyle && (
                <MicroConfirmation text={EXPLORATION_CONFIRMATIONS[explorationStyle]} />
              )}
            </ScrollView>
          </Animated.View>
        );

      // Step 2: Q2 - Learning Feel
      case 2:
        return (
          <Animated.View
            key="q2"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-6">
              What do you wish learning felt more like?
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {learningFeelOptions.map((option, index) => (
                <OptionCard
                  key={option.id}
                  option={option}
                  isSelected={learningFeel === option.id}
                  onSelect={() => handleLearningFeelSelect(option.id)}
                  index={index}
                  isExpanded={expandedOptionId === option.id}
                  onToggleExpand={() => handleToggleExpand(option.id)}
                />
              ))}
              {showLearningConfirm && learningFeel && (
                <MicroConfirmation text={LEARNING_FEEL_CONFIRMATIONS[learningFeel]} />
              )}
            </ScrollView>
          </Animated.View>
        );

      // Step 3: Q3 - Relational Stance
      case 3:
        return (
          <Animated.View
            key="q3"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-3">
              Let us adjust my frequency a little.
            </Text>
            <Text className="text-base text-neutral-600 mb-6">
              How do you want me to treat you?
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
              {relationshipOptions.map((option, index) => (
                <OptionCard
                  key={option.id}
                  option={option}
                  isSelected={relationalStance === option.id}
                  onSelect={() => handleStanceSelect(option.id)}
                  index={index}
                  isExpanded={expandedOptionId === option.id}
                  onToggleExpand={() => handleToggleExpand(option.id)}
                />
              ))}
              {showStanceConfirm && relationalStance && (
                <MicroConfirmation text={STANCE_BEHAVIORS[relationalStance].confirmationLine} />
              )}
            </ScrollView>
          </Animated.View>
        );

      // Step 4: Pre-conversation Reframe
      case 4:
        return (
          <Animated.View
            key="reframe"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1 justify-center"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-6">
              {REFRAME_TEXT.headline}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-5">
              {REFRAME_TEXT.body1}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-5">
              {REFRAME_TEXT.body2}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-5">
              {REFRAME_TEXT.body3}
            </Text>
            <View className="bg-neutral-100 rounded-xl p-4 mt-2">
              <Text className="text-sm text-neutral-500 mb-2">{REFRAME_TEXT.hint}</Text>
              <Text className="text-sm text-neutral-700 leading-6">{REFRAME_TEXT.example1}</Text>
              <Text className="text-sm text-neutral-700 leading-6">{REFRAME_TEXT.example2}</Text>
              <Text className="text-sm text-neutral-700 leading-6">{REFRAME_TEXT.example3}</Text>
            </View>
          </Animated.View>
        );

      // Step 5: First Curiosity Prompt
      case 5:
        return (
          <Animated.View
            key="curiosity"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-6">
              {CURIOSITY_TEXT.question}
            </Text>
            <View className="bg-white rounded-2xl border-2 border-neutral-200 p-4 flex-1 max-h-[200px]">
              <TextInput
                className="text-base text-neutral-800 flex-1"
                placeholder={CURIOSITY_TEXT.placeholder}
                placeholderTextColor="#9CA3AF"
                multiline
                value={firstCuriosity}
                onChangeText={setFirstCuriosity}
                style={{ minHeight: 140, textAlignVertical: "top" }}
              />
            </View>
            <Text className="text-sm text-neutral-400 mt-4 text-center leading-5">
              {CURIOSITY_TEXT.hint}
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
          height: height * 0.5,
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View
          style={{ paddingTop: insets.top + 16 }}
          className="flex-1 px-6"
        >
          {/* Progress bar - hide on welcome */}
          {currentStep > 0 && (
            <View className="h-1 bg-neutral-200 rounded-full mb-6 overflow-hidden">
              <Animated.View
                style={progressStyle}
                className="h-full bg-amber-400 rounded-full"
              />
            </View>
          )}

          {/* Header */}
          <Animated.View
            entering={FadeIn.duration(500)}
            className={currentStep === 0 ? "mb-4" : "mb-6"}
          >
            <Text className="text-3xl font-light text-amber-600 tracking-tight">
              Lumen
            </Text>
          </Animated.View>

          {/* Step content */}
          <View className="flex-1">{renderStep()}</View>

          {/* Buttons */}
          <View style={{ paddingBottom: insets.bottom + 16 }} className="pt-4">
            <Pressable
              onPress={handleNext}
              disabled={!canProceed}
              className={`rounded-full py-4 items-center ${
                canProceed ? "bg-amber-500" : "bg-neutral-200"
              }`}
            >
              <Text
                className={`text-base font-semibold ${
                  canProceed ? "text-white" : "text-neutral-400"
                }`}
              >
                {getButtonText()}
              </Text>
            </Pressable>

            {currentStep > 0 && currentStep < 5 && (
              <Pressable
                onPress={handleBack}
                className="py-3 items-center mt-2"
              >
                <Text className="text-neutral-500">Back</Text>
              </Pressable>
            )}
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
