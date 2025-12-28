import React, { useEffect } from "react";
import { View, Text, Pressable, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  interpolate,
} from "react-native-reanimated";
import useCompanionStore from "../state/companionStore";

const { width, height } = Dimensions.get("window");

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

// Floating orb decoration
const FloatingOrb = ({
  size,
  color,
  style,
  delay,
  progress,
}: {
  size: number;
  color: string;
  style: object;
  delay: number;
  progress: Animated.SharedValue<number>;
}) => {
  const floatOffset = useSharedValue(0);

  useEffect(() => {
    floatOffset.value = withRepeat(
      withSequence(
        withTiming(8, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(-8, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => {
    const opacity = interpolate(progress.value, [0, 1], [0, 1]);
    return {
      opacity: withDelay(delay, withTiming(opacity, { duration: 1000 })),
      transform: [{ translateY: floatOffset.value }],
    };
  });

  return (
    <Animated.View
      style={[
        {
          position: "absolute",
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
        animatedStyle,
      ]}
    />
  );
};

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const setHasSeenWelcome = useCompanionStore((s) => s.setHasSeenWelcome);

  // Animation values
  const fadeProgress = useSharedValue(0);
  const buttonProgress = useSharedValue(0);
  const glowPulse = useSharedValue(0);

  useEffect(() => {
    // Start fade in animation
    fadeProgress.value = withTiming(1, {
      duration: 700,
      easing: Easing.out(Easing.cubic),
    });

    // Button appears after text
    buttonProgress.value = withDelay(
      500,
      withTiming(1, {
        duration: 500,
        easing: Easing.out(Easing.cubic),
      })
    );

    // Subtle glow pulse
    glowPulse.value = withRepeat(
      withSequence(
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const titleStyle = useAnimatedStyle(() => ({
    opacity: fadeProgress.value,
    transform: [
      {
        translateY: interpolate(fadeProgress.value, [0, 1], [30, 0]),
      },
      {
        scale: interpolate(fadeProgress.value, [0, 1], [0.9, 1]),
      },
    ],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({
    opacity: interpolate(fadeProgress.value, [0, 0.6, 1], [0, 0, 1]),
    transform: [
      {
        translateY: interpolate(fadeProgress.value, [0, 1], [20, 0]),
      },
    ],
  }));

  const buttonStyle = useAnimatedStyle(() => ({
    opacity: buttonProgress.value,
    transform: [
      {
        translateY: interpolate(buttonProgress.value, [0, 1], [30, 0]),
      },
    ],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    opacity: interpolate(glowPulse.value, [0, 1], [0.3, 0.6]),
    transform: [
      {
        scale: interpolate(glowPulse.value, [0, 1], [1, 1.1]),
      },
    ],
  }));

  const handleGetStarted = () => {
    setHasSeenWelcome();
  };

  return (
    <View className="flex-1 bg-stone-50">
      {/* Background gradient matching app theme */}
      <LinearGradient
        colors={["#FEF3C7", "#FFFBEB", "#FEF3C7", "#FAFAF9"]}
        locations={[0, 0.3, 0.6, 1]}
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
        }}
      />

      {/* Decorative floating orbs */}
      <FloatingOrb
        progress={fadeProgress}
        delay={100}
        size={120}
        color="rgba(251, 191, 36, 0.15)"
        style={{ top: height * 0.12, left: -30 }}
      />
      <FloatingOrb
        progress={fadeProgress}
        delay={200}
        size={80}
        color="rgba(245, 158, 11, 0.12)"
        style={{ top: height * 0.18, right: 20 }}
      />
      <FloatingOrb
        progress={fadeProgress}
        delay={300}
        size={60}
        color="rgba(251, 191, 36, 0.18)"
        style={{ top: height * 0.55, left: 30 }}
      />
      <FloatingOrb
        progress={fadeProgress}
        delay={150}
        size={100}
        color="rgba(245, 158, 11, 0.1)"
        style={{ top: height * 0.65, right: -20 }}
      />
      <FloatingOrb
        progress={fadeProgress}
        delay={250}
        size={50}
        color="rgba(251, 191, 36, 0.2)"
        style={{ top: height * 0.75, left: width * 0.6 }}
      />

      {/* Main content - centered */}
      <View className="flex-1 items-center justify-center">
        {/* Glow effect behind title */}
        <Animated.View
          style={[
            glowStyle,
            {
              position: "absolute",
              width: 280,
              height: 120,
              borderRadius: 60,
              backgroundColor: "rgba(251, 191, 36, 0.25)",
            },
          ]}
        />

        <Animated.Text
          style={[
            titleStyle,
            {
              fontSize: 72,
              fontWeight: "800",
              color: "#D97706",
              letterSpacing: 6,
              textShadowColor: "rgba(251, 191, 36, 0.4)",
              textShadowOffset: { width: 0, height: 4 },
              textShadowRadius: 20,
            },
          ]}
        >
          LUMEN
        </Animated.Text>

        <Animated.Text
          style={[
            subtitleStyle,
            {
              fontSize: 19,
              fontWeight: "500",
              color: "#92400E",
              marginTop: 16,
              letterSpacing: 2,
            },
          ]}
        >
          Build your own AI
        </Animated.Text>
      </View>

      {/* Get Started button */}
      <View
        style={{
          paddingBottom: insets.bottom + 40,
          paddingHorizontal: 32,
        }}
      >
        <AnimatedPressable
          onPress={handleGetStarted}
          style={buttonStyle}
        >
          <LinearGradient
            colors={["#F59E0B", "#D97706"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              paddingVertical: 18,
              borderRadius: 28,
              alignItems: "center",
              shadowColor: "#F59E0B",
              shadowOffset: { width: 0, height: 8 },
              shadowOpacity: 0.35,
              shadowRadius: 16,
              elevation: 8,
            }}
          >
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: 17,
                fontWeight: "700",
                letterSpacing: 0.5,
              }}
            >
              Get Started
            </Text>
          </LinearGradient>
        </AnimatedPressable>
      </View>
    </View>
  );
}
