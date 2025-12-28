import React, { useState, useEffect, useRef, useCallback } from "react";
import { View, Text, Pressable } from "react-native";
import Animated, { FadeIn } from "react-native-reanimated";

interface StreamingAssistantMessageProps {
  text: string;
  onStreamComplete?: () => void;
}

export const StreamingAssistantMessage: React.FC<StreamingAssistantMessageProps> = ({
  text,
  onStreamComplete,
}) => {
  const [displayedText, setDisplayedText] = useState("");
  const [isComplete, setIsComplete] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const indexRef = useRef(0);
  const textRef = useRef(text);

  // Calculate streaming speed based on text length
  const getStreamingSpeed = useCallback((length: number) => {
    if (length <= 100) return { charsPerTick: 2, interval: 30 };
    if (length <= 300) return { charsPerTick: 3, interval: 25 };
    if (length <= 500) return { charsPerTick: 4, interval: 20 };
    return { charsPerTick: 5, interval: 15 };
  }, []);

  useEffect(() => {
    // Reset if text changes
    if (textRef.current !== text) {
      textRef.current = text;
      indexRef.current = 0;
      setDisplayedText("");
      setIsComplete(false);
    }

    if (!text || isComplete) return;

    const { charsPerTick, interval } = getStreamingSpeed(text.length);

    // Clear any existing timer
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    timerRef.current = setInterval(() => {
      indexRef.current += charsPerTick;

      if (indexRef.current >= text.length) {
        // Done streaming
        setDisplayedText(text);
        setIsComplete(true);
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        onStreamComplete?.();
      } else {
        // Find next word boundary to avoid cutting words
        let endIndex = indexRef.current;
        while (endIndex < text.length && text[endIndex] !== " " && text[endIndex] !== "\n") {
          endIndex++;
        }
        indexRef.current = endIndex;
        setDisplayedText(text.slice(0, endIndex));
      }
    }, interval);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [text, isComplete, getStreamingSpeed, onStreamComplete]);

  const handleSkip = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setDisplayedText(text);
    setIsComplete(true);
    onStreamComplete?.();
  }, [text, onStreamComplete]);

  if (!text) return null;

  return (
    <Pressable onPress={!isComplete ? handleSkip : undefined} disabled={isComplete}>
      <View className="px-4 py-3 rounded-2xl rounded-bl-sm bg-amber-50 border border-amber-100 max-w-[85%]">
        <Text className="text-base leading-6 text-neutral-800">
          {displayedText}
          {!isComplete && <Text className="text-amber-400">|</Text>}
        </Text>

        {!isComplete && displayedText.length > 0 && (
          <Animated.View entering={FadeIn.delay(500).duration(300)} className="mt-2">
            <Text className="text-xs text-neutral-400 italic">tap to skip</Text>
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
};

export default StreamingAssistantMessage;
