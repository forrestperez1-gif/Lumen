import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import AsyncStorage from "@react-native-async-storage/async-storage";

// User preferences from onboarding
export type ExplorationStyle = "wandering" | "building" | "connecting" | "flexible";
export type LearningFeel = "discovery" | "building_mine" | "real_life" | "open";
export type RelationalStance = "guide" | "co_explorer" | "favorite_student" | "just_real";

// Exploration modes for conversation
export type ExplorationMode =
  | "thread_pull"      // Stay focused, go deeper on one line
  | "mirror_shift"     // Mirror then flip angle
  | "discovery_lens"   // Place in bigger context
  | "bridge_relate"    // Connect to their life
  | "bounce_expand"    // Add a little, toss question back
  | "contrast_mode";   // Present view to push against

// Tone settings derived from relational stance
export type ToneStyle = "steady" | "peer" | "challenging" | "direct" | "curious" | "warm";

// Focus bias - what topics resonate
export type FocusBias =
  | "people-behavior"     // Psychology, relationships, society
  | "systems-world"       // How things work, science, tech
  | "ideas-abstractions"; // Philosophy, concepts, creativity

// Exploration depth preference
export type ExplorationDepth = "deep_trail" | "mixed";

// Behavioral notes for relational stance
export interface StanceBehavior {
  tone: string;
  behavior: string;
  confirmationLine: string;
}

export const STANCE_BEHAVIORS: Record<RelationalStance, StanceBehavior> = {
  guide: {
    tone: "steady, reassuring, slightly structured",
    behavior: "breaks things down; introduces next questions gently",
    confirmationLine: "Supportive, steady, and focused on helping you reach the next question — even the ones you didn't know to ask.",
  },
  co_explorer: {
    tone: "peer-like, collaborative, 'we' language",
    behavior: "proposes possibilities, invites pushback",
    confirmationLine: "On the same level, curious together. You think, I think — we figure it out side by side.",
  },
  favorite_student: {
    tone: "warm but challenging",
    behavior: "pushes depth, assumes capability, asks you to stretch",
    confirmationLine: "Alright. Let's push what you're capable of.",
  },
  just_real: {
    tone: "straightforward, low-fluff, honest",
    behavior: "cuts to the point while staying kind",
    confirmationLine: "Real it is.",
  },
};

// Micro-confirmation lines for exploration style
export const EXPLORATION_CONFIRMATIONS: Record<ExplorationStyle, string> = {
  building: "One brick at a time, then. We'll work from the ground up.",
  wandering: "Got it. We'll follow the interesting tangents and see where they lead.",
  connecting: "Perfect. I'll keep an eye out for links between things.",
  flexible: "I'll adapt to you as we go.",
};

// Micro-confirmation lines for learning feel
export const LEARNING_FEEL_CONFIRMATIONS: Record<LearningFeel, string> = {
  discovery: "We'll treat questions like doors we haven't opened yet.",
  building_mine: "I'll hand you the tools. Let's build something you'll be proud of.",
  real_life: "Then we'll stay grounded, anchored in the real stuff.",
  open: "That works. We'll figure out what fits as we go.",
};

// Message in conversation
export interface LumenMessage {
  id: string;
  role: "user" | "lumen";
  content: string;
  timestamp: number;
  explorationMode?: ExplorationMode;
  isThinking?: boolean;
}

// A question that surprised them
export interface SurprisingQuestion {
  question: string;
  timestamp: number;
  topic?: string;
}

// Relationship evolution stage - tracks guide to co-explorer drift
export type RelationshipStage = "guide" | "guide_plus" | "co_explorer";

// Path identifier for personality combinations
export type PersonalityPath =
  | "path-crg" // Connecting / Real-Life / Guide (flagship)
  | "generic";  // Default for other combinations

// User profile - preferences and growth tracking
export interface LumenProfile {
  username?: string;

  // Onboarding responses (matches prompt spec)
  explorationStyle?: ExplorationStyle;
  learningFeel?: LearningFeel;
  relationalStance?: RelationalStance;

  // Derived companion profile
  tone?: string;
  focusBias?: FocusBias;
  responseStyle?: "guiding" | "mirroring" | "challenger";
  explorationDepth: ExplorationDepth;

  // Relationship evolution (for Guide stance paths)
  relationshipStage: RelationshipStage;
  depthSignals: number; // Counts pattern recognition, callbacks to earlier ideas, etc.

  // First trail tracking
  firstTrailStarted: boolean;

  // Growth tracking
  surprisingQuestions: SurprisingQuestion[];
  totalConversations: number;
  topicsExplored: string[];
  curiosityPatterns: string[];
  questionTypes: string[]; // e.g., "big picture", "personal", "about the future"

  // Session tracking for relationship evolution
  totalMessages: number;
  meaningfulExchanges: number; // Exchanges where student showed depth

  // Timestamps
  createdAt: number;
  lastActiveAt: number;
}

// Conversation session
export interface Conversation {
  id: string;
  messages: LumenMessage[];
  startedAt: number;
  lastMessageAt: number;
  topic?: string;
  initialCuriosity?: string; // First answer to Tier 1 prompt
  lastExplorationMode?: ExplorationMode;
}

interface LumenState {
  // Onboarding state (7 steps: 0=welcome, 1-3=personalization, 4=reframe, 5=first curiosity, 6+=chat)
  hasCompletedOnboarding: boolean;
  onboardingStep: number;

  // Profile
  profile: LumenProfile;

  // Current conversation
  currentConversation: Conversation | null;

  // Conversation history (lightweight - just metadata)
  conversationHistory: Array<{
    id: string;
    topic?: string;
    startedAt: number;
    messageCount: number;
  }>;

  // Actions
  setOnboardingStep: (step: number) => void;
  completeOnboarding: () => void;
  updateProfile: (updates: Partial<LumenProfile>) => void;

  // Conversation actions
  startNewConversation: (initialCuriosity?: string) => void;
  addMessage: (message: Omit<LumenMessage, "id" | "timestamp">) => void;
  updateLastMessage: (content: string, explorationMode?: ExplorationMode) => void;
  setConversationTopic: (topic: string) => void;
  setLastExplorationMode: (mode: ExplorationMode) => void;

  // Growth tracking
  addSurprisingQuestion: (question: string, topic?: string) => void;
  addTopicExplored: (topic: string) => void;
  addCuriosityPattern: (pattern: string) => void;
  addQuestionType: (type: string) => void;

  // Relationship evolution
  incrementDepthSignal: () => void;
  incrementTotalMessages: () => void;
  recordMeaningfulExchange: () => void;

  // Reset
  resetStore: () => void;
}

const generateId = () => Math.random().toString(36).substring(2, 15);

const initialProfile: LumenProfile = {
  explorationDepth: "mixed",
  relationshipStage: "guide",
  depthSignals: 0,
  firstTrailStarted: false,
  surprisingQuestions: [],
  totalConversations: 0,
  topicsExplored: [],
  curiosityPatterns: [],
  questionTypes: [],
  totalMessages: 0,
  meaningfulExchanges: 0,
  createdAt: Date.now(),
  lastActiveAt: Date.now(),
};

const useLumenStore = create<LumenState>()(
  persist(
    (set, get) => ({
      hasCompletedOnboarding: false,
      onboardingStep: 0,
      profile: initialProfile,
      currentConversation: null,
      conversationHistory: [],

      setOnboardingStep: (step) => set({ onboardingStep: step }),

      completeOnboarding: () => set({
        hasCompletedOnboarding: true,
        onboardingStep: 7,
      }),

      updateProfile: (updates) => set((state) => ({
        profile: {
          ...state.profile,
          ...updates,
          lastActiveAt: Date.now(),
        },
      })),

      startNewConversation: (initialCuriosity) => {
        const newConversation: Conversation = {
          id: generateId(),
          messages: [],
          startedAt: Date.now(),
          lastMessageAt: Date.now(),
          initialCuriosity,
        };
        set((state) => ({
          currentConversation: newConversation,
          profile: {
            ...state.profile,
            totalConversations: state.profile.totalConversations + 1,
            lastActiveAt: Date.now(),
            firstTrailStarted: initialCuriosity ? true : state.profile.firstTrailStarted,
          },
        }));
      },

      addMessage: (message) => set((state) => {
        if (!state.currentConversation) return state;

        const newMessage: LumenMessage = {
          ...message,
          id: generateId(),
          timestamp: Date.now(),
        };

        return {
          currentConversation: {
            ...state.currentConversation,
            messages: [...state.currentConversation.messages, newMessage],
            lastMessageAt: Date.now(),
          },
        };
      }),

      updateLastMessage: (content, explorationMode) => set((state) => {
        if (!state.currentConversation) return state;
        const messages = [...state.currentConversation.messages];
        if (messages.length > 0) {
          messages[messages.length - 1] = {
            ...messages[messages.length - 1],
            content,
            isThinking: false,
            explorationMode,
          };
        }
        return {
          currentConversation: {
            ...state.currentConversation,
            messages,
            lastExplorationMode: explorationMode || state.currentConversation.lastExplorationMode,
          },
        };
      }),

      setConversationTopic: (topic) => set((state) => {
        if (!state.currentConversation) return state;
        return {
          currentConversation: {
            ...state.currentConversation,
            topic,
          },
        };
      }),

      setLastExplorationMode: (mode) => set((state) => {
        if (!state.currentConversation) return state;
        return {
          currentConversation: {
            ...state.currentConversation,
            lastExplorationMode: mode,
          },
        };
      }),

      addSurprisingQuestion: (question, topic) => set((state) => ({
        profile: {
          ...state.profile,
          surprisingQuestions: [
            ...state.profile.surprisingQuestions.slice(-9),
            { question, timestamp: Date.now(), topic },
          ],
        },
      })),

      addTopicExplored: (topic) => set((state) => {
        if (state.profile.topicsExplored.includes(topic)) return state;
        return {
          profile: {
            ...state.profile,
            topicsExplored: [...state.profile.topicsExplored.slice(-19), topic],
          },
        };
      }),

      addCuriosityPattern: (pattern) => set((state) => {
        if (state.profile.curiosityPatterns.includes(pattern)) return state;
        return {
          profile: {
            ...state.profile,
            curiosityPatterns: [...state.profile.curiosityPatterns.slice(-9), pattern],
          },
        };
      }),

      addQuestionType: (type) => set((state) => {
        if ((state.profile.questionTypes ?? []).includes(type)) return state;
        return {
          profile: {
            ...state.profile,
            questionTypes: [...(state.profile.questionTypes ?? []).slice(-9), type],
          },
        };
      }),

      // Relationship evolution actions
      incrementDepthSignal: () => set((state) => {
        const newDepthSignals = (state.profile.depthSignals ?? 0) + 1;
        let newStage = state.profile.relationshipStage ?? "guide";

        // Evolve relationship stage based on depth signals
        // Stage 1 -> Stage 2 at 5 depth signals
        // Stage 2 -> Stage 3 at 15 depth signals
        if (newDepthSignals >= 15 && state.profile.relationalStance === "guide") {
          newStage = "co_explorer";
        } else if (newDepthSignals >= 5 && state.profile.relationalStance === "guide") {
          newStage = "guide_plus";
        }

        return {
          profile: {
            ...state.profile,
            depthSignals: newDepthSignals,
            relationshipStage: newStage,
          },
        };
      }),

      incrementTotalMessages: () => set((state) => ({
        profile: {
          ...state.profile,
          totalMessages: (state.profile.totalMessages ?? 0) + 1,
        },
      })),

      recordMeaningfulExchange: () => set((state) => ({
        profile: {
          ...state.profile,
          meaningfulExchanges: (state.profile.meaningfulExchanges ?? 0) + 1,
        },
      })),

      resetStore: () => set({
        hasCompletedOnboarding: false,
        onboardingStep: 0,
        profile: { ...initialProfile, createdAt: Date.now(), lastActiveAt: Date.now() },
        currentConversation: null,
        conversationHistory: [],
      }),
    }),
    {
      name: "lumen-storage",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        hasCompletedOnboarding: state.hasCompletedOnboarding,
        onboardingStep: state.onboardingStep,
        profile: state.profile,
        conversationHistory: state.conversationHistory,
      }),
    }
  )
);

export default useLumenStore;
