# Lumen - The AI Learning Companion

Lumen is an AI learning companion designed for curious learners of all ages. Unlike typical AI tutors, Lumen is a **meta-tool** that helps students build their own AI guide — teaching them how to think with AI, not just get answers from it.

## Core Philosophy

- **Age-Adaptive**: Vocabulary, tone, and depth automatically adjust based on the user's age
- **Relationship First**: Onboarding focuses on how you think, not what class you are in
- **Not a Search Bar**: Lumen is a thinking partner, not a vending machine for answers
- **Personalized by Design**: Your companion tone, depth, and style adapt to you
- **Growth Over Gamification**: Track who you are becoming, not just points earned
- **Two-Way Learning**: Teaches both how the AI talks AND how to talk to the AI

## App Structure

```
src/
├── api/
│   └── lumen-service.ts        # AI response generation with voice profile & age adaptation
├── navigation/
│   └── RootNavigator.tsx       # App navigation (Age → Voice → Tour → Chat → Identity → Threads)
├── screens/
│   ├── AgeSelectionScreen.tsx     # First step: age input for vocabulary adaptation
│   ├── VoiceOnboardingScreen.tsx  # "Build Your Companion" tasting flight + choice to tour
│   ├── TalkingToMeScreen.tsx      # "Ways to Talk to Me" - teaches conversation moves
│   ├── ChatScreen.tsx             # Main conversation interface
│   ├── IdentityScreen.tsx         # "Who You Are Becoming" dashboard
│   └── ThreadsScreen.tsx          # Conversation history and folder management
├── state/
│   ├── companionStore.ts          # Companion voice profile (5 axes) + age configuration
│   ├── lumenStore.ts              # User profile and exploration settings
│   └── threadStore.ts             # Conversation threads with folder organization
├── components/
│   └── StreamingAssistantMessage.tsx  # Animated text streaming
└── types/
    └── ai.ts                      # AI message types
```

## Thread Management

Conversations are now persisted with a modern thread-based system:

### Features
- **Persistent Threads**: All conversations are automatically saved
- **Thread List**: Tap the header to see all conversations
- **Rename Threads**: Long-press any thread to rename it
- **Folders**: Organize conversations into color-coded folders
- **Move to Folder**: Long-press to move threads between folders
- **Auto-Title**: Threads are automatically named from the first message

### Usage
- Tap "Lumen" header or chevron to open the threads list
- Tap + to start a new conversation
- Tap folder icon to create a new folder
- Long-press any thread or folder for actions (rename, move, delete)

## Age-Based Adaptation

Before voice onboarding, users enter their age. This determines how Lumen communicates:

### Age Categories

| Age Range | Category | Vocabulary | Tone | Depth |
|-----------|----------|------------|------|-------|
| 5-10 | Child | Simple | Playful, encouraging, patient | Fun comparisons, short sentences |
| 11-15 | Teen | Moderate | Relatable, respectful, casual | Real-world examples, pop culture |
| 16-21 | Young Adult | Intermediate | Conversational, peer-like | Nuanced discussions, abstract concepts |
| 22+ | Adult | Advanced | Professional, thorough | Full complexity, technical depth |

This ensures explanations are always age-appropriate while maintaining the user's chosen voice preferences.

## Build-a-Bear Voice Onboarding (7 Steps)

The new onboarding is a "tasting flight" — students experience different versions of the companion and pick what feels right, rather than describing preferences in abstract.

### Step 0: Welcome
Explains the concept: "You'll experience different ways I could respond. Pick what feels right."

### Step 1: Expressiveness
"How expressive do you want me to sound?"
Shows 3 example responses to the same prompt with different expressiveness levels:
- **High**: Emojis, exclamation points, casual slang
- **Medium**: Friendly and approachable, no emojis
- **Low**: Calm, neutral, straightforward

**Saves**: `expressiveness.level`, `allowEmojis`, `allowExclamation`

### Step 2: Warmth
"How emotionally warm do you want me to be?"
- **Warm**: Acknowledges feelings, soft phrases like "I get why that would feel..."
- **Balanced**: Mostly informational with occasional light acknowledgement
- **Cool**: Very straightforward, focused on ideas

**Saves**: `warmth.level`

### Step 3: Depth
"How deep should I go by default?"
Shows responses to "Explain what artificial intelligence is":
- **Light**: One short paragraph, minimal nuance
- **Medium**: A couple sections or bullets, basic nuance
- **Deep**: Structured with headings, explains trade-offs and implications

**Saves**: `depth.default`, `depth.max` (always "deep" — can go deeper if asked)

### Step 4: Directness
"How direct do you want me to be?"
Shows responses to "Be honest, do you think I've been wasting my time on this?":
- **Gentle**: Leads with validation, softens edges
- **Balanced**: Acknowledges feelings briefly, gets to the point
- **Direct**: Minimal cushioning, clear honest statements

**Saves**: `directness.level`

### Step 5: Challenge
"How much do you want me to push you?"
Shows responses to "I kind of want to understand this better but I'm also tired":
- **Low**: Respects their energy, offers something light
- **Medium**: Offers a choice — easy path or slightly harder angle
- **High**: Assumes they can handle more, pushes to think harder

**Saves**: `challenge.frequency`

### Step 6: Summary
Shows the complete voice profile.

### Step 7: Choice
After building the companion voice, users are offered a choice:
- **Take the 2-minute tour** — Learn conversation moves that unlock more from Lumen
- **Jump straight in** — Skip directly to chatting

## "Ways to Talk to Me" Tour (Optional, 7 Steps)

The second dimension of onboarding: teaching users how to talk TO the AI effectively. This is not "prompt engineering" — it is teaching conversation moves.

### Core Concept
"Building Lumen is only half about how I talk to you. The other half is learning the different ways you can talk to me."

### Lesson 1: Messy is Allowed, Context is Power
Shows the same question asked three ways:
- **Basic**: "Explain the French Revolution" (search-bar style)
- **Better**: Adds what they already know and what confuses them
- **Best**: Adds context about how they want to use the information

**Teaching**: "You never have to be polished. But if you let me see a bit of your thinking, I can stop guessing."

### Lesson 2: Saying Why You Care
Shows how including your motive changes the response:
- Basic: "Explain climate change in simple terms"
- With audience: "...I need to explain to a younger cousin"
- With purpose: "...focus on what I can control in my own life"

**Teaching**: "When you include why you're asking, I can focus on the audience you have in mind, shape the answer toward action, and avoid wasting time on parts you don't need."

### Lesson 3: Asking for the Shape You Want
Shows the same need with different output formats:
- Open request: "Help me break down my project"
- With shape: "...as a checklist with deadlines"
- Multiple paths: "Give me two options: detailed plan OR 2-hour minimal plan"

**Teaching**: "If you tell me the shape you want, I don't have to guess. Try adding: 'as a checklist', 'as a short story', 'as bullets I can skim'"

### Lesson 4: Iterating in Public
Shows a conversation that evolves through steering:
1. Initial question about credit card interest
2. "Shorter" — response compresses
3. "Explain like I'm telling my mom why I'm scared of debt" — reframes emotionally
4. "Turn that into three sentences I could actually say to her" — final shape

**Teaching**: "You don't have to get it right the first time. You can say: 'More concrete', 'Less detail', 'Connect this to [topic]', 'Show me a different angle'"

### Ready Screen
Summarizes the 4 conversation moves:
1. **Add context** — Let me see your thinking
2. **Say why** — Tell me what you need it for
3. **Request a shape** — List, story, steps — ask for it
4. **Iterate** — Steer me as we go

Transitions to the Exploration step with: "One more thing — we have ideas if you draw a blank."

### Explore Screen (Blank Mind Syndrome)
A dedicated full-screen step to help users who draw a blank when trying to think of a question.

**Intro**: "Drawing a blank? It's surprisingly hard to think of a good question on the spot. Here are some directions you might explore — tap around, and see what sparks your curiosity."

## Exploration Tree (Curiosity Sparker)

Helps users who draw a blank find something worth asking about, without giving them pre-written questions to click.

### How It Works
- Presents 5 broad categories: Science, History, Mind & Self, Technology, Society
- Each category expands into 3 subcategories (e.g., Science → Biology, Physics, Space)
- Each subcategory shows 4 concept hooks — thought-provoking statements, not questions
- Users read the hooks and write their own question based on what sparks their curiosity

### Example Flow
1. After the Ready screen, user taps "See ideas"
2. Sees intro text explaining the feature
3. Category grid is shown (Science, History, Mind & Self, Technology, Society)
4. User taps "Mind & Self"
5. Sees subcategories: Psychology, Philosophy, Learning
6. Taps "Psychology"
7. Sees concept hooks like:
   - **Memory**: "Your memories change every time you remember them"
   - **Decision Making**: "Most of your choices are made before you are aware"
   - **Habits**: "40% of what you do today you will do again tomorrow without thinking"
8. User thinks: "Wait, my memories change? How does that work?" and taps "Start exploring"

### Design Principles
- **Sparks, not answers**: Each hook is designed to create curiosity, not satisfy it
- **No clickable questions**: Users must formulate their own question
- **Breadcrumb navigation**: Easy to drill down and back up
- **Visual hierarchy**: Color-coded categories, animated transitions
- **Full-screen experience**: Dedicated step, not a collapsible dropdown

## Companion Profile (5 Axes)

The companion's voice is shaped by 5 independently configurable axes:

```typescript
interface CompanionProfile {
  expressiveness: {
    level: "low" | "medium" | "high";
    allowEmojis: boolean;
    allowExclamation: boolean;
  };
  warmth: {
    level: "cool" | "balanced" | "warm";
  };
  depth: {
    default: "light" | "medium" | "deep";
    max: "deep";
  };
  directness: {
    level: "gentle" | "balanced" | "direct";
  };
  challenge: {
    frequency: "low" | "medium" | "high";
  };
}
```

This creates **243 possible combinations** (3^5), each producing a distinct voice.

### Changing Personality Traits After Onboarding

Users can adjust all 5 personality traits at any time from their profile:

1. Tap the profile icon to open the Identity screen
2. Find "Lumen's Personality" section
3. Tap to expand the personality sliders
4. Adjust any of the 5 traits using the segmented controls:
   - **Expressiveness**: Calm / Friendly / Energetic
   - **Warmth**: Cool / Balanced / Warm
   - **Default Depth**: Light / Medium / Deep
   - **Directness**: Gentle / Balanced / Direct
   - **Challenge Level**: Low / Medium / High
5. Changes take effect in the next conversation

The onboarding summary screen now clearly states: "You can change any of these later in your profile" and "These aren't permanent — tap your profile anytime to adjust how I talk to you."

## Companion Behavior

### How the Profile Shapes Responses

Each axis translates to specific instructions in the system prompt:

- **Expressiveness**: Controls emojis, exclamation points, casual language
- **Warmth**: Controls emotional acknowledgement vs. staying neutral
- **Depth**: Controls response length and structure
- **Directness**: Controls how cushioned difficult points are
- **Challenge**: Controls how often the companion pushes for more

### Exploration Modes
The companion adapts its response style based on context:
- **Thread Pull** — go deeper on one line of thought
- **Mirror Shift** — reflect then offer new angle
- **Discovery Lens** — place in bigger context
- **Bridge Relate** — connect to their life
- **Bounce Expand** — add insight, ask question back
- **Contrast Mode** — present view to push against

## Core Principles (Always Apply)

Regardless of voice settings, Lumen always:

1. **Thinks together, not for them** — helps discover answers, shows reasoning
2. **Connects ideas** — links questions to bigger patterns and real life
3. **Is genuinely curious** — treats every question as worth exploring
4. **Stays honest** — admits uncertainty, says "I do not know" when appropriate
5. **Creates momentum** — ends with something that invites continued exploration

## Identity Dashboard ("Who You Are Becoming")

A reflective view (not a scoreboard) showing:
- Conversations count
- Topics explored
- Questions that surprised you
- Patterns in your curiosity
- Current companion settings
- Reflection line based on question types

## Technical Notes

- Built with Expo SDK 53 + React Native
- Uses OpenAI GPT-4o for responses
- State managed with Zustand + AsyncStorage
- Styled with NativeWind (TailwindCSS)
- Animations with react-native-reanimated
- Streaming text animation in UI (simulated, not true API streaming)

## Color Palette

- Primary: Amber (warm, inviting)
- Background: Stone-50 (soft, paper-like)
- Text: Neutral-800/500 (readable, calm)

## Guardrails

The companion:
- Never pretends to remember things not stored
- Is honest about limits
- Treats "silly" questions as doors into real thinking
- Does not diagnose or give medical/therapeutic advice
- States trade-offs honestly rather than pretending neutrality
- Even with dark topics, shows where people have leverage
