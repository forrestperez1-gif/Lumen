import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  Dimensions,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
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
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { Ionicons } from "@expo/vector-icons";
import useLumenStore from "../state/lumenStore";

const { height } = Dimensions.get("window");

// Total steps: 0=Intro, 1=Lesson1, 2=Lesson2, 3=Lesson3, 4=Lesson4, 5=Ready, 6=Explore
const TOTAL_STEPS = 7;

// Example conversation types
interface ExampleMessage {
  role: "student" | "lumen";
  content: string;
  label?: string;
}

interface ExampleSet {
  versionA: ExampleMessage[];
  versionB: ExampleMessage[];
  versionC?: ExampleMessage[];
}

// Lesson 1: Context is power - same question, increasing specificity
const LESSON_1_EXAMPLES: ExampleSet = {
  versionA: [
    { role: "student", content: "Why did the French Revolution happen?", label: "Basic" },
    { role: "lumen", content: "The French Revolution happened due to social inequality, financial crisis, and Enlightenment ideas. The monarchy was bankrupt, common people were heavily taxed while nobles paid little, and ideas about rights and freedom were spreading. These tensions erupted in 1789." },
  ],
  versionB: [
    { role: "student", content: "Why did the French Revolution happen? I get that people were poor and mad, but lots of places had that. What actually made France explode when it did?", label: "More specific" },
    { role: "lumen", content: "Good question — poverty alone rarely causes revolutions. France exploded because of a perfect storm hitting all at once:\n\nA brutal winter destroyed crops, so bread prices doubled right when families spent 90% of income on food. The king was bankrupt from funding America's revolution and tried to tax the nobles, who refused. And crucially, the printing press had spread Enlightenment ideas — suddenly ordinary people had language for why their suffering was unjust, not just inevitable.\n\nIt wasn't just that things were bad. It's that people suddenly had a way to say: this doesn't have to be this way." },
  ],
  versionC: [
    { role: "student", content: "Why did the French Revolution happen? I get that people were poor and mad, but lots of places had that. What actually made France explode when it did — and are there warning signs I could look for to see similar patterns today?", label: "Most specific" },
    { role: "lumen", content: "The explosion required three things hitting simultaneously — and yes, these are patterns worth knowing:\n\n1. Economic shock on top of existing struggle\nBread prices doubled when families already spent 90% on food. It's not poverty alone — it's when things that were barely manageable suddenly aren't.\n\n2. Elites blocking reform\nThe nobles refused to be taxed even as the state collapsed. When people see those at the top protecting themselves while demanding sacrifice from everyone else, legitimacy cracks.\n\n3. New communication spreading shared language\nThe printing press let Enlightenment ideas go viral. Suddenly strangers across France were thinking the same thoughts, using the same words. Isolated frustration became collective anger.\n\nWhat to watch for today: inflation spiking while wages stagnate, reforms blocked by those they'd affect, frustration finding viral vocabulary. The revolution didn't start with a plan — it started when enough people felt the same thing at the same time and realized they weren't alone.\n\nThe pattern isn't \"things get bad.\" It's \"things get bad, elites don't adapt, and people find each other.\"" },
  ],
};

// Lesson 2: Same question, adding why you care
const LESSON_2_EXAMPLES: ExampleSet = {
  versionA: [
    { role: "student", content: "How does anxiety actually work in your brain?", label: "Basic" },
    { role: "lumen", content: "Anxiety involves your amygdala triggering a stress response. When it perceives danger, it releases cortisol and adrenaline, causing rapid heartbeat and shallow breathing. This \"fight or flight\" response evolved to protect us but can misfire in modern situations." },
  ],
  versionB: [
    { role: "student", content: "How does anxiety actually work in your brain? I get anxious before tests even when I know the material, and I want to understand what's happening so it feels less random.", label: "Adding why" },
    { role: "lumen", content: "Your brain is doing something predictable, not random — that's actually good news.\n\nYour amygdala (threat detector) doesn't distinguish between \"tiger attack\" and \"important test.\" It just sees high stakes and hits the alarm. The frustrating part: it fires before your logical brain can say \"I know this material.\"\n\nWhy this helps to know:\n• You can expect it instead of panicking about panicking\n• The anxiety usually peaks 10-15 minutes in, then your thinking brain catches up\n• Your preparation isn't wasted — it's just temporarily blocked by an overeager security system\n\nYou're not broken. Your brain is just bad at distinguishing \"this matters\" from \"this is dangerous.\"" },
  ],
  versionC: [
    { role: "student", content: "How does anxiety actually work in your brain? I get anxious before tests even when I know the material. I want to understand what's happening so it feels less random — and I need something I can actually do about it in the moment, not just \"breathe deeply.\"", label: "Why + what you need" },
    { role: "lumen", content: "Here's exactly what's happening and what actually works:\n\nThe mechanism: Your amygdala fires before your logical brain can intervene. It sees \"high stakes\" and hits the panic button — doesn't matter that you studied. The good news: your thinking brain will catch up, usually 10-15 minutes into the test. Your job is surviving until then.\n\nBeyond \"breathe deeply\" — things that actually interrupt the signal:\n\n• Exhale longer than you inhale (4 counts in, 7 out)\nThis specifically activates your vagus nerve and manually tells your body \"we're safe.\" It's not woo — it's anatomy.\n\n• Write your anxiety down before starting\nStudies show this \"offloads\" the worry and frees working memory. Literally write: \"I'm anxious about ___\" and set it aside.\n\n• Start with questions you know\nEarly wins tell your brain \"this isn't a threat.\" Skip to easy ones first, then come back.\n\n• Name it out loud (in your head)\n\"This is my amygdala misfiring.\" Labeling emotions reduces their intensity — your brain shifts from experiencing to observing.\n\nThe goal isn't eliminating anxiety. It's buying your logical brain time to come back online. Once it does, you'll have access to everything you studied.\n\nOne more thing: this gets easier. Every test where you use these tools and survive, your brain learns \"tests aren't tigers.\"" },
  ],
};

// Lesson 3: Same question, requesting specific shape
const LESSON_3_EXAMPLES: ExampleSet = {
  versionA: [
    { role: "student", content: "I want to get better at saving money.", label: "Basic" },
    { role: "lumen", content: "Track your spending to see where money goes. Create a budget for different categories. Save a portion of any income — even small amounts add up. Consider a separate savings account and automate transfers to make it effortless." },
  ],
  versionB: [
    { role: "student", content: "I want to get better at saving money. I have a part-time job making about $400/month. Can you give me a realistic breakdown of how to split that up?", label: "With specifics" },
    { role: "lumen", content: "Here's a realistic split for $400/month:\n\n50% ($200) — Spending money\nThis is yours for food, fun, whatever. No guilt. This is the money you actually live on.\n\n30% ($120) — Short-term savings\nFor things you're saving toward: clothes, games, trips with friends. Keep this accessible but separate.\n\n20% ($80) — Long-term/Emergency\nDon't touch this. It's for car repairs, unexpected costs, or building toward something big.\n\nThe key move: Transfer the $200 to savings the day you get paid, before you can spend it. What you don't see, you don't miss. Your spending naturally adjusts to what's left.\n\nWant me to adjust these percentages for any specific goals?" },
  ],
  versionC: [
    { role: "student", content: "I want to get better at saving money. I have a part-time job making about $400/month. Can you give me a realistic breakdown — but also the one mistake that trips up most people my age, and how to avoid it?", label: "Shape + insight" },
    { role: "lumen", content: "The breakdown:\n• 50% ($200) — Spending (guilt-free, this is your life)\n• 30% ($120) — Short-term goals (trips, gear, wants)\n• 20% ($80) — Untouchable (emergencies, future)\n\nNow the mistake that kills savings for people your age:\n\n\"I'll save what's left over.\"\n\nThis never works. Here's why: there's always something. A friend's birthday. Your phone screen cracks. Something goes on sale. The psychology is brutal — spending feels like a choice, but not-spending feels like deprivation.\n\nThe fix that actually works: Save first, the day you get paid. Automate it if your bank allows it. The money that hits your spending account IS your budget. You'll naturally adjust to it.\n\nWhy this works: You're not deciding \"should I save or spend this $80?\" That decision is already made. You're just living on what you have. It's weirdly easier than having more money and trying to leave some alone.\n\nTwo more things worth knowing:\n\n1. Don't beat yourself up for months you spend it all. The goal is making saving automatic enough that it survives most months — not every month.\n\n2. The emergency fund matters more than you think. Having $300 saved means a flat tire is annoying, not catastrophic. That security changes how you feel about money entirely." },
  ],
};

// Lesson 4: Iterating
const LESSON_4_SEQUENCE: ExampleMessage[] = [
  { role: "student", content: "Explain how interest works on a credit card." },
  { role: "lumen", content: "Credit card interest is basically the cost of borrowing money. If you don't pay your full balance, the remaining amount gets charged interest — usually 15-25% annually. That percentage is divided by 12 and applied monthly. So a $1,000 balance at 24% means about $20 added each month you don't pay it off." },
  { role: "student", content: "Shorter.", label: "Steering" },
  { role: "lumen", content: "Don't pay your full balance → you owe extra. The longer you wait, the more it grows. High interest (often 20%+) makes small debts become big ones fast." },
  { role: "student", content: "Okay, now explain it like I'm trying to explain to my mom why I'm scared of credit card debt.", label: "Reframe" },
  { role: "lumen", content: "Mom, credit cards feel like free money but they're not. If I buy something for $500 and only pay the minimum, I could end up paying $700+ over time. It's designed to keep me paying forever. I've seen how fast it can spiral for people my age." },
  { role: "student", content: "Turn that into three sentences I could actually say to her.", label: "Final shape" },
  { role: "lumen", content: "1. \"I've been learning about credit cards and honestly they scare me a little.\"\n2. \"A $500 purchase can turn into $700 if you're not careful with the payments.\"\n3. \"I want to be smart about this before I get one.\"" },
];

// Teaching texts
const LESSON_TEXTS = {
  lesson1: {
    intro: "The same question, asked with more detail, gets a completely different answer. Watch how adding one sentence changes everything.",
    teaching: "Notice the pattern:\n\n• Basic: Generic overview anyone could find\n• More specific: Adds what you already know and what confuses you\n• Most specific: Adds what you want to do with the answer\n\nYou don't need perfect words. Just let me see what's actually in your head.",
  },
  lesson2: {
    intro: "When you tell me why you're asking, I stop guessing and start being useful.",
    teaching: "Same core question, but watch what happens:\n\n• Basic gets you textbook facts\n• Adding your situation gets personalized insight\n• Adding what you need gets actionable tools\n\nThe more specific you are about why you care, the more useful I can be.",
  },
  lesson3: {
    intro: "You can shape how I answer, not just what I answer. Adding details about your situation completely changes what you get back.",
    teaching: "Notice how the response transforms:\n\n• Vague request → vague advice\n• Specific details → concrete breakdown\n• Details + what you're really looking for → targeted insight\n\nThe question you're afraid is \"too specific\" is usually the one that gets the best answer.",
  },
  lesson4: {
    intro: "You don't have to get it right the first time. You can react to what I say and steer it.",
    teaching: "This is normal:\n• Ask\n• React\n• Adjust\n• Ask again\n\nYou can say things like:\n• \"More concrete\"\n• \"Less detail, just the core\"\n• \"Connect this to [other topic]\"\n• \"Show me a totally different angle\"",
  },
};

// Conversation move pills
const CONVERSATION_MOVES = [
  { verb: "Tell", desc: "Share what you know or feel" },
  { verb: "Zoom", desc: "Go deeper or pull back" },
  { verb: "Connect", desc: "Link to other ideas" },
  { verb: "Rewrite", desc: "Ask for a different form" },
  { verb: "Push", desc: "Challenge or question" },
  { verb: "Mirror", desc: "Check your understanding" },
];

// Hierarchical exploration tree to spark curiosity
interface ConceptHook {
  name: string;
  spark: string; // A thought-provoking hook, not a question
}

interface Subcategory {
  name: string;
  concepts: ConceptHook[];
}

interface ExplorationCategory {
  name: string;
  icon: string;
  color: string;
  subcategories: Subcategory[];
}

const EXPLORATION_TREE: ExplorationCategory[] = [
  {
    name: "Science",
    icon: "flask",
    color: "#8B5CF6",
    subcategories: [
      {
        name: "Biology",
        concepts: [
          { name: "CRISPR", spark: "We can now edit genes like a Word document" },
          { name: "Consciousness", spark: "No one knows why you experience being you" },
          { name: "Microbiome", spark: "You have more bacterial cells than human cells" },
          { name: "Evolution", spark: "Your fear of heights kept your ancestors alive" },
        ],
      },
      {
        name: "Physics",
        concepts: [
          { name: "Quantum Mechanics", spark: "Particles can be in two places at once until you look" },
          { name: "Relativity", spark: "Time moves slower for you when you walk than when you sit" },
          { name: "Black Holes", spark: "There's a point where space itself falls inward" },
          { name: "Dark Matter", spark: "Most of the universe is made of stuff we cannot see" },
        ],
      },
      {
        name: "Space",
        concepts: [
          { name: "Exoplanets", spark: "We have found thousands of worlds orbiting other stars" },
          { name: "Multiverse", spark: "There might be infinite versions of you making different choices" },
          { name: "Fermi Paradox", spark: "If aliens exist, where is everyone?" },
          { name: "Terraforming", spark: "We might make Mars breathable in your lifetime" },
        ],
      },
    ],
  },
  {
    name: "History",
    icon: "time",
    color: "#F59E0B",
    subcategories: [
      {
        name: "Ancient World",
        concepts: [
          { name: "Collapse of Bronze Age", spark: "Advanced civilizations vanished almost overnight" },
          { name: "Library of Alexandria", spark: "Humanity lost knowledge we have never recovered" },
          { name: "Roman Engineering", spark: "Their concrete is stronger than ours 2000 years later" },
          { name: "First Cities", spark: "Nobody knows why humans suddenly started living together" },
        ],
      },
      {
        name: "Modern History",
        concepts: [
          { name: "Industrial Revolution", spark: "Everything about daily life changed in one generation" },
          { name: "World Wars", spark: "Your great-grandparents lived through events that killed millions" },
          { name: "Cold War", spark: "For decades, two countries could have ended civilization" },
          { name: "Internet Age", spark: "More information was created this year than all of human history before" },
        ],
      },
      {
        name: "Hidden Stories",
        concepts: [
          { name: "Forgotten Empires", spark: "Powerful kingdoms existed that most people never learn about" },
          { name: "Everyday Life", spark: "How did a regular teenager spend their day in 1400?" },
          { name: "Technology Lost", spark: "Some ancient techniques we still cannot replicate" },
          { name: "Near Misses", spark: "History almost went completely differently multiple times" },
        ],
      },
    ],
  },
  {
    name: "Mind & Self",
    icon: "bulb",
    color: "#EC4899",
    subcategories: [
      {
        name: "Psychology",
        concepts: [
          { name: "Memory", spark: "Your memories change every time you remember them" },
          { name: "Decision Making", spark: "Most of your choices are made before you are aware" },
          { name: "Habits", spark: "40% of what you do today you will do again tomorrow without thinking" },
          { name: "Emotions", spark: "Your brain cannot tell the difference between social and physical pain" },
        ],
      },
      {
        name: "Philosophy",
        concepts: [
          { name: "Free Will", spark: "You might not actually choose anything you do" },
          { name: "Ethics", spark: "Is it wrong to let bad things happen or only to cause them?" },
          { name: "Identity", spark: "Are you the same person you were five years ago?" },
          { name: "Reality", spark: "How do you know anything outside your head exists?" },
        ],
      },
      {
        name: "Learning",
        concepts: [
          { name: "Expertise", spark: "Masters see patterns that beginners cannot even perceive" },
          { name: "Creativity", spark: "New ideas are almost always combinations of old ones" },
          { name: "Focus", spark: "Your attention is the most valuable thing you own" },
          { name: "Growth", spark: "Your brain physically changes shape when you learn" },
        ],
      },
    ],
  },
  {
    name: "Technology",
    icon: "hardware-chip",
    color: "#06B6D4",
    subcategories: [
      {
        name: "AI & Computing",
        concepts: [
          { name: "Machine Learning", spark: "Computers learn by making millions of mistakes very fast" },
          { name: "Artificial Intelligence", spark: "Nobody fully understands why the best AI works" },
          { name: "Algorithms", spark: "Invisible rules decide what you see online" },
          { name: "Cryptography", spark: "Math problems keep your messages secret" },
        ],
      },
      {
        name: "Future Tech",
        concepts: [
          { name: "Brain Interfaces", spark: "We can already move cursors with thoughts" },
          { name: "Synthetic Biology", spark: "We can program living cells like computers" },
          { name: "Fusion Power", spark: "We might soon have the power of the sun on Earth" },
          { name: "Quantum Computers", spark: "Some problems would take normal computers longer than the universe has existed" },
        ],
      },
      {
        name: "Digital Life",
        concepts: [
          { name: "Social Media", spark: "Apps are designed by people whose job is to keep you scrolling" },
          { name: "Privacy", spark: "Companies know things about you that you do not know" },
          { name: "Digital Identity", spark: "Who are you online vs. in person?" },
          { name: "Information Overload", spark: "You see more news in a day than people used to see in a year" },
        ],
      },
    ],
  },
  {
    name: "Society",
    icon: "people",
    color: "#10B981",
    subcategories: [
      {
        name: "Economics",
        concepts: [
          { name: "Money", spark: "Money only works because everyone agrees it does" },
          { name: "Inequality", spark: "The richest 1% own more than the bottom 50% combined" },
          { name: "Markets", spark: "Prices contain information no single person has" },
          { name: "Work", spark: "Most jobs that exist today did not exist 100 years ago" },
        ],
      },
      {
        name: "Culture",
        concepts: [
          { name: "Language", spark: "The words you know shape the thoughts you can think" },
          { name: "Art", spark: "Why do humans make things just to look at them?" },
          { name: "Trends", spark: "Ideas spread like viruses through populations" },
          { name: "Generations", spark: "People born 20 years apart often see the world completely differently" },
        ],
      },
      {
        name: "Systems",
        concepts: [
          { name: "Democracy", spark: "Most humans throughout history had no say in who ruled them" },
          { name: "Justice", spark: "Laws are just stories we all agree to follow" },
          { name: "Education", spark: "School was designed for a world that no longer exists" },
          { name: "Media", spark: "What you think everyone believes might not be true" },
        ],
      },
    ],
  },
];

// Message bubble component - using inline styles to avoid NativeWind issues
const MessageBubble: React.FC<{
  message: ExampleMessage;
  index: number;
  showLabel?: boolean;
}> = ({ message, index, showLabel = true }) => {
  const isStudent = message.role === "student";

  return (
    <Animated.View
      entering={FadeIn.delay(index * 150).duration(300)}
      style={{
        marginBottom: 12,
        alignItems: isStudent ? "flex-end" : "flex-start",
      }}
    >
      {showLabel && message.label && (
        <Text style={{ fontSize: 12, color: "#A3A3A3", marginBottom: 4, marginHorizontal: 4 }}>
          {message.label}
        </Text>
      )}
      <View
        style={{
          maxWidth: "85%",
          borderRadius: 16,
          paddingHorizontal: 16,
          paddingVertical: 12,
          backgroundColor: isStudent ? "#FEF3C7" : "#FFFFFF",
          borderWidth: isStudent ? 0 : 1,
          borderColor: "#E5E5E5",
          borderBottomRightRadius: isStudent ? 4 : 16,
          borderBottomLeftRadius: isStudent ? 16 : 4,
        }}
      >
        <Text
          style={{
            fontSize: 14,
            lineHeight: 20,
            color: isStudent ? "#78350F" : "#404040",
          }}
        >
          {message.content}
        </Text>
      </View>
    </Animated.View>
  );
};

// Example comparison component - using inline styles to avoid NativeWind crash
const ExampleComparison: React.FC<{
  examples: ExampleSet;
  activeVersion: "A" | "B" | "C";
  onVersionChange: (version: "A" | "B" | "C") => void;
}> = ({ examples, activeVersion, onVersionChange }) => {
  const getMessages = () => {
    switch (activeVersion) {
      case "A":
        return examples.versionA;
      case "B":
        return examples.versionB;
      case "C":
        return examples.versionC || [];
    }
  };

  const hasVersionC = !!examples.versionC;
  const versions = ["A", "B", ...(hasVersionC ? ["C"] : [])] as const;

  return (
    <View style={{ flex: 1 }}>
      {/* Version tabs */}
      <View
        style={{
          flexDirection: "row",
          marginBottom: 16,
          backgroundColor: "#F5F5F5",
          borderRadius: 12,
          padding: 4,
        }}
      >
        {versions.map((v) => {
          const isActive = activeVersion === v;
          return (
            <Pressable
              key={v}
              onPress={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                onVersionChange(v as "A" | "B" | "C");
              }}
              style={{
                flex: 1,
                paddingVertical: 8,
                borderRadius: 8,
                backgroundColor: isActive ? "#FFFFFF" : "transparent",
                shadowColor: isActive ? "#000" : "transparent",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: isActive ? 0.1 : 0,
                shadowRadius: 2,
                elevation: isActive ? 2 : 0,
              }}
            >
              <Text
                style={{
                  textAlign: "center",
                  fontSize: 14,
                  fontWeight: "500",
                  color: isActive ? "#B45309" : "#737373",
                }}
              >
                {v === "A" ? "Basic" : v === "B" ? "Better" : "Best"}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Messages */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {getMessages().map((msg, idx) => (
          <MessageBubble key={`${activeVersion}-${idx}`} message={msg} index={idx} />
        ))}
      </ScrollView>
    </View>
  );
};

// Iteration example component for Lesson 4
const IterationExample: React.FC<{
  visibleCount: number;
  onShowMore: () => void;
}> = ({ visibleCount, onShowMore }) => {
  const scrollRef = useRef<ScrollView>(null);

  useEffect(() => {
    // Scroll to bottom when new messages appear
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [visibleCount]);

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: 20 }}
      >
        {LESSON_4_SEQUENCE.slice(0, visibleCount).map((msg, idx) => (
          <MessageBubble key={idx} message={msg} index={0} showLabel={msg.role === "student"} />
        ))}
      </ScrollView>

      {visibleCount < LESSON_4_SEQUENCE.length && (
        <Pressable
          onPress={onShowMore}
          style={{
            backgroundColor: "#FFFBEB",
            borderWidth: 1,
            borderColor: "#FDE68A",
            borderRadius: 12,
            paddingVertical: 12,
            paddingHorizontal: 16,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "#B45309", fontWeight: "500", marginRight: 8 }}>
            See what happens next
          </Text>
          <Ionicons name="chevron-forward" size={16} color="#B45309" />
        </Pressable>
      )}
    </View>
  );
};

// Practice input component
const PracticeInput: React.FC<{
  placeholder: string;
  value: string;
  onChangeText: (text: string) => void;
  hint: string;
}> = ({ placeholder, value, onChangeText, hint }) => (
  <Animated.View entering={FadeIn.duration(400)} style={{ marginTop: 16 }}>
    <Text style={{ fontSize: 12, color: "#A3A3A3", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8 }}>
      Try it yourself
    </Text>
    <View style={{ backgroundColor: "#FFFFFF", borderRadius: 16, borderWidth: 1, borderColor: "#E5E5E5", padding: 16 }}>
      <TextInput
        style={{ fontSize: 16, color: "#262626", minHeight: 80, textAlignVertical: "top" }}
        placeholder={placeholder}
        placeholderTextColor="#9CA3AF"
        multiline
        value={value}
        onChangeText={onChangeText}
      />
    </View>
    <Text style={{ fontSize: 12, color: "#A3A3A3", marginTop: 8, textAlign: "center" }}>{hint}</Text>
  </Animated.View>
);

// Exploration Tree Component - helps users overcome "blank mind syndrome"
// Full-screen version for dedicated step
type ExplorationLevel = "categories" | "subcategories" | "concepts";

const ExplorationTreeFullscreen: React.FC = () => {
  const [level, setLevel] = useState<ExplorationLevel>("categories");
  const [selectedCategory, setSelectedCategory] = useState<ExplorationCategory | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<Subcategory | null>(null);

  const handleCategorySelect = (category: ExplorationCategory) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedCategory(category);
    setLevel("subcategories");
  };

  const handleSubcategorySelect = (subcategory: Subcategory) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSelectedSubcategory(subcategory);
    setLevel("concepts");
  };

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (level === "concepts") {
      setLevel("subcategories");
      setSelectedSubcategory(null);
    } else if (level === "subcategories") {
      setLevel("categories");
      setSelectedCategory(null);
    }
  };

  const resetToCategories = () => {
    setLevel("categories");
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  // Get breadcrumb text
  const getBreadcrumb = () => {
    if (level === "categories") return null;
    if (level === "subcategories" && selectedCategory) return selectedCategory.name;
    if (level === "concepts" && selectedCategory && selectedSubcategory) {
      return `${selectedCategory.name} → ${selectedSubcategory.name}`;
    }
    return "";
  };

  return (
    <View style={{ flex: 1 }}>
      {/* Breadcrumb header when drilling down */}
      {level !== "categories" && (
        <Animated.View
          entering={FadeIn.duration(200)}
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 16,
            paddingVertical: 8,
          }}
        >
          <Pressable onPress={handleBack} hitSlop={12} style={{ marginRight: 8 }}>
            <Ionicons name="chevron-back" size={22} color="#737373" />
          </Pressable>
          <Text style={{ fontSize: 14, color: "#737373", flex: 1 }} numberOfLines={1}>
            {getBreadcrumb()}
          </Text>
        </Animated.View>
      )}

      {/* Categories Level */}
      {level === "categories" && (
        <Animated.View entering={FadeIn.duration(200)} style={{ flex: 1 }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -6 }}>
            {EXPLORATION_TREE.map((category, idx) => (
              <Animated.View
                key={category.name}
                entering={FadeIn.delay(idx * 60).duration(250)}
                style={{ width: "50%", padding: 6 }}
              >
                <Pressable
                  onPress={() => handleCategorySelect(category)}
                  style={{
                    backgroundColor: `${category.color}10`,
                    borderRadius: 16,
                    paddingVertical: 20,
                    paddingHorizontal: 16,
                    alignItems: "center",
                  }}
                >
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: `${category.color}20`,
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: 10,
                    }}
                  >
                    <Ionicons name={category.icon as any} size={24} color={category.color} />
                  </View>
                  <Text style={{ fontSize: 15, fontWeight: "600", color: "#404040" }}>
                    {category.name}
                  </Text>
                </Pressable>
              </Animated.View>
            ))}
          </View>
        </Animated.View>
      )}

      {/* Subcategories Level */}
      {level === "subcategories" && selectedCategory && (
        <Animated.View entering={SlideInRight.duration(200)} style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            {selectedCategory.subcategories.map((sub, idx) => (
              <Animated.View
                key={sub.name}
                entering={FadeIn.delay(idx * 50).duration(200)}
              >
                <Pressable
                  onPress={() => handleSubcategorySelect(sub)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    paddingVertical: 18,
                    paddingHorizontal: 16,
                    backgroundColor: "#FFFFFF",
                    borderRadius: 14,
                    marginBottom: 10,
                    borderWidth: 1,
                    borderColor: "#F0F0F0",
                  }}
                >
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <View
                      style={{
                        width: 10,
                        height: 10,
                        borderRadius: 5,
                        backgroundColor: selectedCategory.color,
                        marginRight: 14,
                      }}
                    />
                    <Text style={{ fontSize: 16, fontWeight: "500", color: "#404040" }}>{sub.name}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={18} color="#A3A3A3" />
                </Pressable>
              </Animated.View>
            ))}
          </ScrollView>
        </Animated.View>
      )}

      {/* Concepts Level */}
      {level === "concepts" && selectedSubcategory && selectedCategory && (
        <Animated.View entering={SlideInRight.duration(200)} style={{ flex: 1 }}>
          <ScrollView showsVerticalScrollIndicator={false}>
            <Text style={{ fontSize: 11, color: "#A3A3A3", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 12 }}>
              Things that might spark a question
            </Text>
            {selectedSubcategory.concepts.map((concept, idx) => (
              <Animated.View
                key={concept.name}
                entering={FadeIn.delay(idx * 60).duration(250)}
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 14,
                  padding: 16,
                  marginBottom: 10,
                  borderLeftWidth: 4,
                  borderLeftColor: selectedCategory.color,
                  borderWidth: 1,
                  borderColor: "#F0F0F0",
                }}
              >
                <Text style={{ fontSize: 15, fontWeight: "600", color: "#404040", marginBottom: 6 }}>
                  {concept.name}
                </Text>
                <Text style={{ fontSize: 14, color: "#737373", lineHeight: 20, fontStyle: "italic" }}>
                  {concept.spark}
                </Text>
              </Animated.View>
            ))}
            <View style={{ marginTop: 12, marginBottom: 20 }}>
              <Text style={{ fontSize: 13, color: "#A3A3A3", textAlign: "center" }}>
                {"What do you want to know about this?"}
              </Text>
            </View>
            <Pressable
              onPress={resetToCategories}
              style={{
                paddingVertical: 12,
                alignItems: "center",
              }}
            >
              <Text style={{ fontSize: 14, color: "#B45309", fontWeight: "500" }}>
                {"Explore a different area"}
              </Text>
            </Pressable>
          </ScrollView>
        </Animated.View>
      )}
    </View>
  );
};

export default function TalkingToMeScreen() {
  const insets = useSafeAreaInsets();
  const [currentStep, setCurrentStep] = useState(0);

  // Track if we're in the "intro" phase of each lesson step
  const [showingIntro, setShowingIntro] = useState(true);

  // Version states for lessons
  const [lesson1Version, setLesson1Version] = useState<"A" | "B" | "C">("A");
  const [lesson2Version, setLesson2Version] = useState<"A" | "B" | "C">("A");
  const [lesson3Version, setLesson3Version] = useState<"A" | "B" | "C">("A");
  const [lesson4VisibleCount, setLesson4VisibleCount] = useState(2);

  // Practice inputs (optional)
  const [practiceInput, setPracticeInput] = useState("");

  // Store actions
  const completeOnboarding = useLumenStore((s) => s.completeOnboarding);
  const startNewConversation = useLumenStore((s) => s.startNewConversation);

  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(currentStep / (TOTAL_STEPS - 1), { duration: 300 });
  }, [currentStep]);

  const progressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value * 100}%`,
  }));

  // Intro content for each lesson
  const lessonIntros: Record<number, { title: string; blurb: string }> = {
    1: {
      title: "Messy is allowed,\ncontext is power",
      blurb: "The same question, asked with more detail, gets a completely different answer. Watch how adding one sentence changes everything.",
    },
    2: {
      title: "Tell me why\nyou care",
      blurb: "When you share why you're asking, I stop guessing and start being useful. Your situation changes what kind of answer you need.",
    },
    3: {
      title: "Ask for the\nshape you want",
      blurb: "You can shape how I answer, not just what I answer. Adding details about your situation completely changes what you get back.",
    },
    4: {
      title: "Think out loud,\nsteer as you go",
      blurb: "You don't have to get it right the first time. React to what I say and adjust. The conversation is the thinking.",
    },
  };

  // Steps 1-4 are lessons that have intro phases
  const isLessonStep = currentStep >= 1 && currentStep <= 4;

  const handleNext = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    Keyboard.dismiss();

    if (currentStep === 0) {
      // From intro, go to lesson 1 with intro
      setCurrentStep(1);
      setShowingIntro(true);
    } else if (isLessonStep && showingIntro) {
      // Move from lesson intro to lesson content
      setShowingIntro(false);
    } else if (currentStep < TOTAL_STEPS - 1) {
      // Reset states for next lesson
      setPracticeInput("");
      if (currentStep === 1) setLesson1Version("A");
      if (currentStep === 2) setLesson2Version("A");
      if (currentStep === 3) setLesson3Version("A");
      if (currentStep === 4) setLesson4VisibleCount(2);

      setCurrentStep(currentStep + 1);
      // Start next step with intro if it's a lesson
      if (currentStep + 1 >= 1 && currentStep + 1 <= 4) {
        setShowingIntro(true);
      }
    } else {
      // Complete and go to chat
      startNewConversation();
      completeOnboarding();
    }
  }, [currentStep, showingIntro, isLessonStep, completeOnboarding, startNewConversation]);

  const handleBack = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Keyboard.dismiss();

    // If we're in lesson content, go back to intro
    if (isLessonStep && !showingIntro) {
      setShowingIntro(true);
    } else if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      // If going back to a lesson step, show the content (not intro)
      if (currentStep - 1 >= 1 && currentStep - 1 <= 4) {
        setShowingIntro(false);
      }
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    startNewConversation();
    completeOnboarding();
  };

  const getButtonText = () => {
    if (currentStep === 0) return "Show me";
    if (isLessonStep && showingIntro) return "Got it";
    if (currentStep === 5) return "See ideas";
    if (currentStep === TOTAL_STEPS - 1) return "Start exploring";
    return "Next lesson";
  };

  const renderStep = () => {
    switch (currentStep) {
      // Step 0: Intro
      case 0:
        return (
          <Animated.View
            key="intro"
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
              {"Quick tour:\nWays to talk to me."}
            </Text>

            {/* Card 1 */}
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

            {/* Card 2 */}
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
                {"The other half is learning how you can talk to me."}
              </Text>
            </View>

            {/* Card 3 */}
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
                {"You're not learning \"prompt engineering.\" You're learning conversation moves."}
              </Text>
            </View>

            {/* Highlighted tip card */}
            <View style={{
              backgroundColor: "#FFFBEB",
              borderRadius: 16,
              padding: 18,
              marginTop: 6,
              borderWidth: 1,
              borderColor: "#FDE68A",
            }}>
              <Text style={{ fontSize: 16, color: "#92400E", lineHeight: 24, fontWeight: "600" }}>
                {"The more honestly you talk to me, the more I can help you think."}
              </Text>
            </View>
          </Animated.View>
        );

      // Step 1: Lesson 1 - Context is power
      case 1:
        if (showingIntro) {
          return (
            <Animated.View
              key="lesson1-intro"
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
                {lessonIntros[1].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {lessonIntros[1].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="lesson1"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <View className="mb-4">
              <Text className="text-xs text-amber-600 uppercase tracking-wide mb-1">
                Lesson 1
              </Text>
              <Text className="text-xl font-bold text-neutral-900 mb-2">
                Messy is allowed, context is power
              </Text>
              <Text className="text-sm text-neutral-500 leading-5">
                {LESSON_TEXTS.lesson1.intro}
              </Text>
            </View>

            <ExampleComparison
              examples={LESSON_1_EXAMPLES}
              activeVersion={lesson1Version}
              onVersionChange={setLesson1Version}
            />

            {lesson1Version === "C" && (
              <Animated.View
                entering={FadeIn.duration(300)}
                className="bg-neutral-50 rounded-xl p-4 mt-2"
              >
                <Text className="text-sm text-neutral-600 leading-5">
                  {LESSON_TEXTS.lesson1.teaching}
                </Text>
              </Animated.View>
            )}
          </Animated.View>
        );

      // Step 2: Lesson 2 - Why you care
      case 2:
        if (showingIntro) {
          return (
            <Animated.View
              key="lesson2-intro"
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
                {lessonIntros[2].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {lessonIntros[2].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="lesson2"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <View className="mb-4">
              <Text className="text-xs text-amber-600 uppercase tracking-wide mb-1">
                Lesson 2
              </Text>
              <Text className="text-xl font-bold text-neutral-900 mb-2">
                Saying why you care
              </Text>
              <Text className="text-sm text-neutral-500 leading-5">
                {LESSON_TEXTS.lesson2.intro}
              </Text>
            </View>

            <ExampleComparison
              examples={LESSON_2_EXAMPLES}
              activeVersion={lesson2Version}
              onVersionChange={setLesson2Version}
            />

            {lesson2Version === "C" && (
              <Animated.View
                entering={FadeIn.duration(300)}
                className="bg-neutral-50 rounded-xl p-4 mt-2"
              >
                <Text className="text-sm text-neutral-600 leading-5">
                  {LESSON_TEXTS.lesson2.teaching}
                </Text>
              </Animated.View>
            )}
          </Animated.View>
        );

      // Step 3: Lesson 3 - Shape you want
      case 3:
        if (showingIntro) {
          return (
            <Animated.View
              key="lesson3-intro"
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
                {lessonIntros[3].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {lessonIntros[3].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="lesson3"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <View className="mb-4">
              <Text className="text-xs text-amber-600 uppercase tracking-wide mb-1">
                Lesson 3
              </Text>
              <Text className="text-xl font-bold text-neutral-900 mb-2">
                Asking for the shape you want
              </Text>
              <Text className="text-sm text-neutral-500 leading-5">
                {LESSON_TEXTS.lesson3.intro}
              </Text>
            </View>

            <ExampleComparison
              examples={LESSON_3_EXAMPLES}
              activeVersion={lesson3Version}
              onVersionChange={setLesson3Version}
            />

            {lesson3Version === "C" && (
              <Animated.View
                entering={FadeIn.duration(300)}
                className="bg-neutral-50 rounded-xl p-4 mt-2"
              >
                <Text className="text-sm text-neutral-600 leading-5">
                  {LESSON_TEXTS.lesson3.teaching}
                </Text>
              </Animated.View>
            )}
          </Animated.View>
        );

      // Step 4: Lesson 4 - Iterating
      case 4:
        if (showingIntro) {
          return (
            <Animated.View
              key="lesson4-intro"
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
                {lessonIntros[4].title}
              </Text>

              <Text style={{
                fontSize: 20,
                color: "#44403C",
                textAlign: "center",
                lineHeight: 32,
                fontWeight: "500",
              }}>
                {lessonIntros[4].blurb}
              </Text>
            </Animated.View>
          );
        }
        return (
          <Animated.View
            key="lesson4"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            <View className="mb-4">
              <Text className="text-xs text-amber-600 uppercase tracking-wide mb-1">
                Lesson 4
              </Text>
              <Text className="text-xl font-bold text-neutral-900 mb-2">
                Iterating in public
              </Text>
              <Text className="text-sm text-neutral-500 leading-5">
                {LESSON_TEXTS.lesson4.intro}
              </Text>
            </View>

            <IterationExample
              visibleCount={lesson4VisibleCount}
              onShowMore={() => {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                setLesson4VisibleCount(Math.min(lesson4VisibleCount + 2, LESSON_4_SEQUENCE.length));
              }}
            />

            {lesson4VisibleCount >= LESSON_4_SEQUENCE.length && (
              <Animated.View
                entering={FadeIn.duration(300)}
                className="bg-neutral-50 rounded-xl p-4 mt-3"
              >
                <Text className="text-sm text-neutral-600 leading-5">
                  {LESSON_TEXTS.lesson4.teaching}
                </Text>
              </Animated.View>
            )}
          </Animated.View>
        );

      // Step 5: Ready
      case 5:
        return (
          <Animated.View
            key="ready"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1 justify-center"
          >
            <Text className="text-2xl font-semibold text-neutral-900 mb-4">
              {"You're ready."}
            </Text>
            <Text className="text-base text-neutral-600 leading-7 mb-5">
              {"You now know four conversation moves:"}
            </Text>

            {/* Summary of moves - compact */}
            <View className="mb-6">
              {[
                { num: "1", title: "Add context", desc: "Let me see your thinking" },
                { num: "2", title: "Say why", desc: "Tell me what you need it for" },
                { num: "3", title: "Request a shape", desc: "List, story, steps — ask for it" },
                { num: "4", title: "Iterate", desc: "Steer me as we go" },
              ].map((item, idx) => (
                <Animated.View
                  key={item.num}
                  entering={FadeIn.delay(idx * 80).duration(250)}
                  className="flex-row items-center bg-white border border-neutral-200 rounded-xl p-3 mb-2"
                >
                  <View className="w-7 h-7 rounded-full bg-amber-100 items-center justify-center mr-3">
                    <Text className="text-amber-700 font-bold text-sm">{item.num}</Text>
                  </View>
                  <View className="flex-1">
                    <Text className="text-sm font-medium text-neutral-800">{item.title}</Text>
                    <Text className="text-xs text-neutral-500">{item.desc}</Text>
                  </View>
                </Animated.View>
              ))}
            </View>

            <Animated.View
              entering={FadeIn.delay(400).duration(400)}
              className="bg-amber-50 rounded-xl p-4 border border-amber-100"
            >
              <Text className="text-sm text-amber-800 leading-5 text-center">
                {"One more thing — we have ideas if you draw a blank."}
              </Text>
            </Animated.View>
          </Animated.View>
        );

      // Step 6: Explore - help for blank mind syndrome
      case 6:
        return (
          <Animated.View
            key="explore"
            entering={SlideInRight.duration(350)}
            exiting={SlideOutLeft.duration(300)}
            className="flex-1"
          >
            {/* Intro text */}
            <View className="mb-5 mt-2">
              <Text className="text-xl font-semibold text-neutral-900 mb-3">
                {"Drawing a blank?"}
              </Text>
              <Text className="text-sm text-neutral-600 leading-6">
                {"It's surprisingly hard to think of a good question on the spot. Here are some directions you might explore — tap around, and see what sparks your curiosity."}
              </Text>
            </View>

            {/* Full-screen exploration tree */}
            <ExplorationTreeFullscreen />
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
          height: height * 0.35,
        }}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
      >
        <View
          style={{ paddingTop: insets.top + 12 }}
          className="flex-1 px-5"
        >
          {/* Header */}
          <View className="flex-row items-center justify-between mb-3">
            <Text className="text-2xl font-light text-amber-600 tracking-tight">
              Lumen
            </Text>
            {currentStep > 0 && currentStep < TOTAL_STEPS - 1 && (
              <Pressable onPress={handleSkip} hitSlop={12}>
                <Text className="text-neutral-400 text-sm">Skip tour</Text>
              </Pressable>
            )}
          </View>

          {/* Progress bar - hide on intro screens */}
          {currentStep > 0 && !(isLessonStep && showingIntro) && (
            <View className="h-1 bg-neutral-200 rounded-full mb-4 overflow-hidden">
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
            <Pressable
              onPress={handleNext}
              className="bg-amber-500 rounded-full py-4 items-center"
            >
              <Text className="text-white text-base font-semibold">
                {getButtonText()}
              </Text>
            </Pressable>

            {currentStep > 0 && currentStep < TOTAL_STEPS - 1 && !(isLessonStep && showingIntro) && (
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
