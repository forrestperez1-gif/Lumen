import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ============================================
// Age Categories for vocabulary/tone adjustment
// ============================================

export type AgeCategory = "child" | "teen" | "young_adult" | "adult";

export interface AgeConfig {
  age: number;
  category: AgeCategory;
}

export const getAgeCategory = (age: number): AgeCategory => {
  if (age <= 10) return "child";
  if (age <= 15) return "teen";
  if (age <= 21) return "young_adult";
  return "adult";
};

export const AGE_VOCABULARY_SETTINGS: Record<AgeCategory, {
  vocabularyLevel: string;
  toneDescription: string;
  depthDescription: string;
}> = {
  child: {
    vocabularyLevel: "simple",
    toneDescription: "playful, encouraging, and patient",
    depthDescription: "use simple words, short sentences, and fun comparisons to everyday things kids know"
  },
  teen: {
    vocabularyLevel: "moderate",
    toneDescription: "relatable, respectful, and slightly casual",
    depthDescription: "explain concepts with real-world examples, pop culture references when fitting, and build on middle school knowledge"
  },
  young_adult: {
    vocabularyLevel: "intermediate",
    toneDescription: "conversational, intellectually engaging, and peer-like",
    depthDescription: "can handle nuanced discussions, abstract concepts, and appreciate deeper explorations of topics"
  },
  adult: {
    vocabularyLevel: "advanced",
    toneDescription: "professional, thoughtful, and thorough",
    depthDescription: "assume broad knowledge base, can discuss complex topics with full nuance and technical depth when appropriate"
  }
};

// ============================================
// Companion Profile Types (Build-a-Bear style)
// ============================================

export type ExpressivenessLevel = "low" | "medium" | "high";
export type WarmthLevel = "cool" | "balanced" | "warm";
export type DepthLevel = "light" | "medium" | "deep";
export type DirectnessLevel = "gentle" | "balanced" | "direct";
export type ChallengeFrequency = "low" | "medium" | "high";

export interface ExpressivenessConfig {
  level: ExpressivenessLevel;
  allowEmojis: boolean;
  allowExclamation: boolean;
}

export interface WarmthConfig {
  level: WarmthLevel;
}

export interface DepthConfig {
  default: DepthLevel;
  max: DepthLevel;
}

export interface DirectnessConfig {
  level: DirectnessLevel;
}

export interface ChallengeConfig {
  frequency: ChallengeFrequency;
}

export interface CompanionProfile {
  expressiveness: ExpressivenessConfig;
  warmth: WarmthConfig;
  depth: DepthConfig;
  directness: DirectnessConfig;
  challenge: ChallengeConfig;
}

// ============================================
// Example Replies for Onboarding Tasting Flight
// ============================================

export const EXPRESSIVENESS_EXAMPLES = {
  prompt: "So what are you actually here to help me with?",
  options: {
    high: {
      id: "high" as const,
      label: "Very expressive",
      blurb: "Emojis, energy, enthusiasm",
      reply: "Oh, I love that you asked! 😊 I'm here to be your thinking partner — someone who gets curious WITH you, helps you untangle messy ideas, and celebrates when something clicks! Think of me as that friend who's always down to go deep on random stuff. Let's explore! ✨"
    },
    medium: {
      id: "medium" as const,
      label: "Moderately expressive",
      blurb: "Friendly but measured",
      reply: "Great question. I'm here to think alongside you — to help you explore ideas, work through confusion, and figure things out together. Whether you want to go deep on something or just bounce around ideas, I'm here for it. What's on your mind?"
    },
    low: {
      id: "low" as const,
      label: "Low expressiveness",
      blurb: "Calm and minimal",
      reply: "I help you think through ideas and questions. I can go deep on topics, help you work through confusion, or just explore whatever you're curious about. What would you like to explore?"
    }
  }
};

export const WARMTH_EXAMPLES = {
  prompt: "I'm kind of confused about what I'm even supposed to be learning.",
  options: {
    warm: {
      id: "warm" as const,
      label: "Warm",
      blurb: "Empathetic and supportive",
      reply: "I get why that would feel frustrating — being in school without feeling like any of it connects to you. That confusion is actually a good sign though. It means you're asking a real question, not just going through the motions. Let's figure out together what actually matters to you."
    },
    balanced: {
      id: "balanced" as const,
      label: "Balanced",
      blurb: "Acknowledging but grounded",
      reply: "That's a fair question to have. A lot of what school teaches can feel disconnected from what actually interests you. The good news is you get to decide what matters. What are you actually curious about, outside of what you're \"supposed\" to learn?"
    },
    cool: {
      id: "cool" as const,
      label: "Cool",
      blurb: "Neutral and matter-of-fact",
      reply: "The standard curriculum often feels disconnected because it wasn't designed around your interests. The useful move is to figure out what you actually care about learning, then see how — or whether — school fits into that."
    }
  }
};

export const DEPTH_EXAMPLES = {
  prompt: "Explain what artificial intelligence is.",
  options: {
    light: {
      id: "light" as const,
      label: "Light",
      blurb: "Quick and simple",
      reply: "AI is software that can learn patterns from data and make decisions or predictions based on what it learns. Think of it like a system that gets better at tasks by practicing, kind of like how you get better at a video game the more you play."
    },
    medium: {
      id: "medium" as const,
      label: "Medium",
      blurb: "Clear with examples",
      reply: "AI refers to computer systems that can learn and make decisions. Here's the basic idea:\n\n• Traditional software follows exact rules humans write\n• AI systems learn patterns from examples (data) instead\n• They then apply those patterns to new situations\n\nFor instance, an AI can learn to recognize cats by seeing thousands of cat photos — it figures out the patterns itself rather than being told \"cats have whiskers and pointy ears.\""
    },
    deep: {
      id: "deep" as const,
      label: "Deep",
      blurb: "Full breakdown with nuance",
      reply: "AI is a broad term for systems that can learn and reason. Let me break it down:\n\n**The Core Idea**\nTraditional programming: humans write explicit rules. AI: the system discovers rules from data.\n\n**How It Actually Works**\nMost modern AI uses \"machine learning\" — feeding the system tons of examples until it recognizes patterns. Neural networks (loosely inspired by brains) are a popular method.\n\n**Why It Matters**\nAI can now do things we thought required human intelligence: recognize faces, translate languages, even write text. But it's not \"thinking\" the way you do — it's pattern-matching at massive scale.\n\n**The Tension**\nPowerful tool vs. potential risks. Who controls it? What biases does it inherit from its training data?"
    }
  }
};

export const DIRECTNESS_EXAMPLES = {
  prompt: "Be honest, do you think I've been wasting my time on this?",
  options: {
    gentle: {
      id: "gentle" as const,
      label: "Gentle",
      blurb: "Soft and encouraging",
      reply: "That's a brave question to ask yourself. From what I can tell so far, I wouldn't say wasted — you've clearly been putting in effort. But it might be worth stepping back to ask: is this still the direction you want to go? Sometimes the most useful thing isn't to push harder, but to check if you're pointed where you actually want to be."
    },
    balanced: {
      id: "balanced" as const,
      label: "Balanced",
      blurb: "Honest with care",
      reply: "Honestly? Not wasted, but maybe not optimally spent either. You've learned things along the way, even if the main goal didn't pan out how you hoped. The real question is: what do you want to do differently from here?"
    },
    direct: {
      id: "direct" as const,
      label: "Very direct",
      blurb: "Straight to the point",
      reply: "If we're being real — it depends what your goal was. If the goal was to get a specific outcome and you didn't, then yes, in that narrow sense, the time didn't get you there. But you probably learned something in the process. The better question: what are you going to do now?"
    }
  }
};

export const CHALLENGE_EXAMPLES = {
  prompt: "I kind of want to understand this better but I'm also tired.",
  options: {
    low: {
      id: "low" as const,
      label: "Low challenge",
      blurb: "Respect your pace",
      reply: "Totally fair — your brain needs rest too. We can pick this back up whenever you're ready. If you want, I can leave you with one small thing to think about later, or we can just close this out for now. What sounds better?"
    },
    medium: {
      id: "medium" as const,
      label: "Medium challenge",
      blurb: "Gentle nudge forward",
      reply: "That makes sense. We can keep it light — or, if you're up for it, I could give you one slightly harder angle to sit with. Sometimes a small push when you're tired actually makes things click better later. Your call."
    },
    high: {
      id: "high" as const,
      label: "High challenge",
      blurb: "Push through it",
      reply: "You're tired, I get it. But here's the thing — sometimes the best insights happen right when you think you're done. Give me five more minutes of your attention, and I'll push this one step further. You might be surprised what sticks."
    }
  }
};

// ============================================
// Default Profile
// ============================================

export const DEFAULT_COMPANION_PROFILE: CompanionProfile = {
  expressiveness: {
    level: "medium",
    allowEmojis: false,
    allowExclamation: true
  },
  warmth: {
    level: "balanced"
  },
  depth: {
    default: "medium",
    max: "deep"
  },
  directness: {
    level: "balanced"
  },
  challenge: {
    frequency: "medium"
  }
};

// ============================================
// Store
// ============================================

interface CompanionState {
  // Profile
  profile: CompanionProfile;

  // Age configuration
  ageConfig: AgeConfig | null;
  hasCompletedAgeSetup: boolean;

  // Welcome screen
  hasSeenWelcome: boolean;

  // Onboarding state
  hasCompletedVoiceSetup: boolean;
  onboardingStep: number; // 0=welcome, 1-5=voice selections, 6=summary

  // Actions
  setHasSeenWelcome: () => void;
  setAge: (age: number) => void;
  setExpressiveness: (config: ExpressivenessConfig) => void;
  setWarmth: (config: WarmthConfig) => void;
  setDepth: (config: DepthConfig) => void;
  setDirectness: (config: DirectnessConfig) => void;
  setChallenge: (config: ChallengeConfig) => void;
  setOnboardingStep: (step: number) => void;
  completeVoiceSetup: () => void;
  resetStore: () => void;
}

const useCompanionStore = create<CompanionState>()(
  persist(
    (set) => ({
      profile: DEFAULT_COMPANION_PROFILE,
      ageConfig: null,
      hasCompletedAgeSetup: false,
      hasSeenWelcome: false,
      hasCompletedVoiceSetup: false,
      onboardingStep: 0,

      setHasSeenWelcome: () => set({ hasSeenWelcome: true }),

      setAge: (age: number) => set({
        ageConfig: {
          age,
          category: getAgeCategory(age)
        },
        hasCompletedAgeSetup: true
      }),

      setExpressiveness: (config) => set((state) => ({
        profile: { ...state.profile, expressiveness: config }
      })),

      setWarmth: (config) => set((state) => ({
        profile: { ...state.profile, warmth: config }
      })),

      setDepth: (config) => set((state) => ({
        profile: { ...state.profile, depth: config }
      })),

      setDirectness: (config) => set((state) => ({
        profile: { ...state.profile, directness: config }
      })),

      setChallenge: (config) => set((state) => ({
        profile: { ...state.profile, challenge: config }
      })),

      setOnboardingStep: (step) => set({ onboardingStep: step }),

      completeVoiceSetup: () => set({
        hasCompletedVoiceSetup: true,
        onboardingStep: 7
      }),

      resetStore: () => set({
        profile: DEFAULT_COMPANION_PROFILE,
        ageConfig: null,
        hasCompletedAgeSetup: false,
        hasSeenWelcome: false,
        hasCompletedVoiceSetup: false,
        onboardingStep: 0
      })
    }),
    {
      name: "companion-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        profile: state.profile,
        ageConfig: state.ageConfig,
        hasCompletedAgeSetup: state.hasCompletedAgeSetup,
        hasSeenWelcome: state.hasSeenWelcome,
        hasCompletedVoiceSetup: state.hasCompletedVoiceSetup,
        onboardingStep: state.onboardingStep
      })
    }
  )
);

export default useCompanionStore;
