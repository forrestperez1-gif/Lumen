import React, { useState, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  Dimensions,
  TextInput,
  Keyboard,
  TouchableWithoutFeedback,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  FadeIn,
  FadeInDown,
  useAnimatedStyle,
  withSpring,
  useSharedValue,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import useCompanionStore, {
  getAgeCategory,
  AGE_VOCABULARY_SETTINGS,
  AgeCategory,
} from "../state/companionStore";

const { height } = Dimensions.get("window");

const AGE_DESCRIPTIONS: Record<AgeCategory, { emoji: string; label: string; description: string }> = {
  child: {
    emoji: "🌱",
    label: "Explorer",
    description: "Simple, fun explanations with everyday examples"
  },
  teen: {
    emoji: "🚀",
    label: "Discoverer",
    description: "Clear explanations with real-world connections"
  },
  young_adult: {
    emoji: "💡",
    label: "Thinker",
    description: "Nuanced discussions and deeper explorations"
  },
  adult: {
    emoji: "🎯",
    label: "Analyst",
    description: "Full complexity and technical depth"
  }
};

export default function AgeSelectionScreen() {
  const insets = useSafeAreaInsets();
  const [age, setAge] = useState("");
  const inputRef = useRef<TextInput>(null);

  const setAgeConfig = useCompanionStore((s) => s.setAge);
  const buttonScale = useSharedValue(1);

  const numericAge = parseInt(age, 10);
  const isValidAge = !isNaN(numericAge) && numericAge >= 5 && numericAge <= 100;
  const currentCategory = isValidAge ? getAgeCategory(numericAge) : null;

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleContinue = () => {
    if (!isValidAge) return;

    buttonScale.value = withSpring(0.95, {}, () => {
      buttonScale.value = withSpring(1);
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // Setting age will trigger navigation via state change
    setAgeConfig(numericAge);
  };

  const handleAgeChange = (text: string) => {
    // Only allow numbers
    const numericText = text.replace(/[^0-9]/g, "");
    if (numericText.length <= 3) {
      setAge(numericText);
    }
  };

  const dismissKeyboard = () => {
    Keyboard.dismiss();
  };

  return (
    <TouchableWithoutFeedback onPress={dismissKeyboard}>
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

        <View
          style={{ paddingTop: insets.top + 24 }}
          className="flex-1 px-6"
        >
          {/* Header */}
          <Animated.View entering={FadeIn.duration(500)}>
            <Text className="text-3xl font-light text-amber-600 tracking-tight mb-2">
              Lumen
            </Text>
          </Animated.View>

          {/* Main content */}
          <Animated.View
            entering={FadeInDown.delay(200).duration(500)}
            className="flex-1 justify-center"
            style={{ marginTop: -60 }}
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-3 leading-8">
              {"How old are you?"}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-8">
              {"This helps me adjust how I explain things — from simple and fun to deep and complex."}
            </Text>

            {/* Age input */}
            <View className="mb-6">
              <View className="bg-white rounded-2xl border-2 border-neutral-200 px-5 py-4 flex-row items-center">
                <TextInput
                  ref={inputRef}
                  value={age}
                  onChangeText={handleAgeChange}
                  placeholder="Enter your age"
                  placeholderTextColor="#A3A3A3"
                  keyboardType="number-pad"
                  maxLength={3}
                  className="flex-1 text-xl text-neutral-800"
                  returnKeyType="done"
                  onSubmitEditing={dismissKeyboard}
                />
                {age.length > 0 && (
                  <Pressable
                    onPress={() => setAge("")}
                    className="p-1"
                  >
                    <Ionicons name="close-circle" size={22} color="#A3A3A3" />
                  </Pressable>
                )}
              </View>
            </View>

            {/* Category preview */}
            {currentCategory && (
              <Animated.View
                entering={FadeIn.duration(300)}
                className="bg-white rounded-2xl border border-amber-200 p-5"
              >
                <View className="flex-row items-center mb-3">
                  <Text className="text-2xl mr-2">
                    {AGE_DESCRIPTIONS[currentCategory].emoji}
                  </Text>
                  <Text className="text-lg font-semibold text-amber-700">
                    {AGE_DESCRIPTIONS[currentCategory].label} Mode
                  </Text>
                </View>
                <Text className="text-base text-neutral-600 leading-6">
                  {AGE_DESCRIPTIONS[currentCategory].description}
                </Text>
                <View className="mt-4 pt-4 border-t border-neutral-100">
                  <Text className="text-sm text-neutral-500">
                    Vocabulary: {AGE_VOCABULARY_SETTINGS[currentCategory].vocabularyLevel}
                  </Text>
                  <Text className="text-sm text-neutral-500 mt-1">
                    Tone: {AGE_VOCABULARY_SETTINGS[currentCategory].toneDescription}
                  </Text>
                </View>
              </Animated.View>
            )}
          </Animated.View>

          {/* Continue button */}
          <View style={{ paddingBottom: insets.bottom + 16 }} className="pt-4">
            <Animated.View style={buttonAnimatedStyle}>
              <Pressable
                onPress={handleContinue}
                disabled={!isValidAge}
                className={`rounded-full py-4 items-center ${
                  isValidAge ? "bg-amber-500" : "bg-neutral-200"
                }`}
              >
                <Text
                  className={`text-base font-semibold ${
                    isValidAge ? "text-white" : "text-neutral-400"
                  }`}
                >
                  Continue
                </Text>
              </Pressable>
            </Animated.View>
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
}
