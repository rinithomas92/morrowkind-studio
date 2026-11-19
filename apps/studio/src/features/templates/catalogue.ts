import type { Scene, Template } from "../../domain/models";

const shot = (
  id: string,
  title: string,
  prompt: string,
  framing = "Wide establishing shot",
): Scene => ({
  id,
  title,
  prompt,
  duration: 6,
  framing,
  motion: "Slow, steady camera",
  sound: "Natural ambience; narration optional",
  transition: "Straight cut",
  approved: false,
});

// Authored examples, never represented as the 1,000 reviewed launch catalogue.
export const templates: Template[] = [
  {
    id: "monsoon-courtyard",
    version: 1,
    category: "Family memories",
    tags: ["Kerala", "rain", "grandmother", "childhood"],
    accent: "#9CCAC9",
    symbol: "☂",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "A monsoon memory",
      synopsis:
        "A paper boat, a familiar courtyard, and an afternoon that stays with you.",
      language: "English",
      style: "Cinematic",
      aspectRatio: "16:9",
      characters:
        "A child and their grandmother. Personalise names and wardrobe.",
      location: "A courtyard in Kerala",
      continuity:
        "Soft overcast light, green and terracotta palette, continuous rain. Keep the child’s wardrobe consistent.",
      scenes: [
        shot(
          "rain",
          "The rain arrives",
          "Rain falls over a Kerala courtyard. Establish the veranda and doorway.",
        ),
        shot(
          "boat",
          "A small beginning",
          "On the veranda, the child folds a paper boat.",
          "Close-up of hands",
        ),
        shot(
          "puddle",
          "Set it free",
          "The child releases the paper boat into a shallow puddle. Cut on the hand movement.",
          "Low angle",
        ),
        shot(
          "doorway",
          "A familiar face",
          "Grandmother watches from the doorway. Match the child’s eyeline.",
          "Medium reaction shot",
        ),
        shot(
          "together",
          "Nothing else needed",
          "They sit together on the veranda as the rain continues.",
          "Wide two-shot",
        ),
      ],
    },
  },
  {
    id: "diwali-lights",
    version: 1,
    category: "Festivals & traditions",
    tags: ["Diwali", "family", "celebration"],
    accent: "#E2B584",
    symbol: "✧",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "The light we share",
      synopsis:
        "Follow a single diya from a quiet preparation to a home filled with warmth.",
      language: "English",
      style: "Cinematic",
      aspectRatio: "16:9",
      characters: "Family members of your choosing",
      location: "Your family home",
      continuity:
        "Amber practical light; the same brass diya connects every shot.",
      scenes: [
        shot(
          "prepare",
          "Before the evening",
          "Hands arrange an unlit brass diya beside a simple rangoli.",
          "Overhead close-up",
        ),
        shot(
          "light",
          "One little flame",
          "An adult lights the diya safely at the doorway.",
          "Close-up",
        ),
        shot(
          "welcome",
          "Welcome home",
          "Family members arrive and greet each other by the decorated entrance.",
          "Medium shot",
        ),
        shot(
          "home",
          "A home aglow",
          "Reveal the doorway with the family gathered inside.",
        ),
      ],
    },
  },
  {
    id: "train-home",
    version: 1,
    category: "Travel & regional life",
    tags: ["railway", "homecoming", "journey"],
    accent: "#B5B7DC",
    symbol: "↗",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "The long way home",
      synopsis:
        "Some journeys are measured in the people waiting at the other end.",
      language: "English",
      style: "Documentary",
      aspectRatio: "16:9",
      characters: "A traveller and a loved one",
      location: "A railway journey to your hometown",
      continuity:
        "Keep the same travel bag, window direction and warm afternoon light.",
      scenes: [
        shot(
          "window",
          "Between places",
          "Fields pass outside the train window.",
          "Window perspective",
        ),
        shot(
          "traveller",
          "Almost there",
          "The traveller holds their bag and looks towards the approaching station.",
          "Medium shot",
        ),
        shot(
          "platform",
          "A familiar platform",
          "The traveller steps onto the platform with the same bag.",
        ),
        shot(
          "greeting",
          "Home is a person",
          "A loved one greets the traveller. Let the moment breathe.",
          "Two-shot",
        ),
      ],
    },
  },
  {
    id: "school-friends",
    version: 1,
    category: "Childhood & friendship",
    tags: ["school", "friends", "reunion"],
    accent: "#B7CC99",
    symbol: "⌁",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "The last school bell",
      synopsis:
        "An empty classroom becomes the starting point for a story about friendship.",
      language: "English",
      style: "Illustration",
      aspectRatio: "16:9",
      characters: "Two school friends",
      location: "A remembered school",
      continuity:
        "Hand-drawn texture, afternoon light, consistent uniforms and school bags.",
      scenes: [
        shot(
          "room",
          "After the bell",
          "An empty classroom with two bags resting on a desk.",
        ),
        shot(
          "note",
          "A promise on paper",
          "Two friends exchange a handwritten note without readable invented text.",
          "Close-up",
        ),
        shot(
          "gate",
          "See you tomorrow",
          "The friends walk towards the gate, talking and laughing.",
          "Tracking two-shot",
        ),
      ],
    },
  },
  {
    id: "maker-morning",
    version: 1,
    category: "Small business",
    tags: ["craft", "product", "maker"],
    accent: "#D4A79C",
    symbol: "◈",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "Made with a little care",
      synopsis:
        "A quiet portrait of the hands and process behind a small business.",
      language: "English",
      style: "Documentary",
      aspectRatio: "9:16",
      characters: "The maker",
      location: "Your workspace",
      continuity:
        "Use approved product details only; consistent work surface, apron and natural light.",
      scenes: [
        shot(
          "open",
          "Open for the day",
          "The maker opens their workspace and lays out tools.",
        ),
        shot(
          "craft",
          "Every detail matters",
          "Show the hands carefully finishing the approved product.",
          "Macro detail",
        ),
        shot(
          "wrap",
          "Ready for someone",
          "The finished product is wrapped and placed beside an approved brand card.",
          "Overhead shot",
        ),
      ],
    },
  },
  {
    id: "anniversary-table",
    version: 1,
    category: "Celebrations",
    tags: ["anniversary", "relationship", "milestone"],
    accent: "#D1AFD1",
    symbol: "∞",
    reviewStatus: "sample",
    preview: "storyboard-only",
    story: {
      title: "All these little years",
      synopsis:
        "Celebrate a shared life through the small rituals that made it yours.",
      language: "English",
      style: "Cinematic",
      aspectRatio: "1:1",
      characters: "A couple celebrating an anniversary",
      location: "A favourite room at home",
      continuity:
        "Two recurring cups; warm window light; personal details require storyteller approval.",
      scenes: [
        shot(
          "cups",
          "The everyday ritual",
          "Two cups sit on a table beside a window.",
          "Close-up",
        ),
        shot(
          "hands",
          "Still, together",
          "The couple reaches for the cups and shares a smile.",
          "Medium two-shot",
        ),
        shot(
          "celebrate",
          "A moment to keep",
          "They sit together. Leave space for a personalised anniversary title.",
        ),
      ],
    },
  },
];

export const categories = [
  "All stories",
  ...new Set(templates.map((template) => template.category)),
];
