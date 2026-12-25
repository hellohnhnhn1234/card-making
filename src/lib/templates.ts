export interface ItineraryEvent {
  name: string;
  date: string;
  time: string;
  venue: string;
}

export interface InvitationData {
  id?: string;
  slug: string;
  category: "wedding" | "engagement" | "birthday" | "celebration";
  templateId: "ivory-royale" | "noor-arch" | "midnight-gala" | "confetti-bash" | "gulabi-bloom";
  title: string;
  subtitle: string;
  hostLine: string;
  eventDate: string;
  venueName: string;
  venueAddress: string;
  mapUrl: string;
  storyQuote: string;
  coverImage: string;
  accentColor: string;
  animationStyle: "gatefold" | "envelope-fade" | "confetti-burst" | "petal-bloom";
  particlesEnabled: boolean;
  dressCode?: string;
  blessingText?: string;
  events: ItineraryEvent[];
  published?: boolean;
}

export interface TemplatePreset {
  id: InvitationData["templateId"];
  name: string;
  category: InvitationData["category"];
  badge: string;
  description: string;
  palette: {
    bg: string;
    surface: string;
    ink: string;
    accent: string;
  };
  defaults: Omit<InvitationData, "slug">;
}

export const TEMPLATE_PRESETS: TemplatePreset[] = [
  {
    id: "ivory-royale",
    name: "Ivory Royale",
    category: "wedding",
    badge: "Bestseller · Gatefold",
    description:
      "Warm ivory stationery with wax-seal gatefold opening, watercolor couple portrait, drifting gold petals, and marigold bokeh footer.",
    palette: {
      bg: "#FAF7F0",
      surface: "#FFFFFF",
      ink: "#1E1B18",
      accent: "#B69558",
    },
    defaults: {
      category: "wedding",
      templateId: "ivory-royale",
      title: "Aarav & Meera",
      subtitle: "Wedding Celebration",
      hostLine: "With the blessings of our families",
      eventDate: "2027-02-14T19:00",
      venueName: "The Grand Bhavan",
      venueAddress: "Sardar Patel Road, Navrangpura, Ahmedabad, Gujarat 380009",
      mapUrl: "https://maps.google.com/?q=Navrangpura,Ahmedabad,Gujarat+380009",
      storyQuote:
        "Together with their families, we invite you to share in the joy of our wedding — an evening of blessings, laughter, music, and cherished memories.",
      coverImage: "https://images.unsplash.com/photo-1670529776180-60e4132ab90c?auto=format&fit=crop&w=1200&q=80",
      accentColor: "#B69558",
      animationStyle: "gatefold",
      particlesEnabled: true,
      dressCode: "Pastel & Ivory Formal · Kindly avoid deep red attire",
      events: [
        { name: "Mehendi & Sangeet", date: "13 Feb 2027", time: "5:00 PM Onwards", venue: "Courtyard Lawn" },
        { name: "Wedding Ceremony", date: "14 Feb 2027", time: "7:00 PM Onwards", venue: "The Grand Bhavan" },
      ],
    },
  },
  {
    id: "noor-arch",
    name: "Noor Arch",
    category: "engagement",
    badge: "Editorial · Arch Frame",
    description:
      "Arch-framed luxury layout with rotating mandala watermark, floral corner accents, calligraphic flourishes, and elevated countdown tiles.",
    palette: {
      bg: "#FBF8F1",
      surface: "#FCFBF8",
      ink: "#231F1A",
      accent: "#A88444",
    },
    defaults: {
      category: "engagement",
      templateId: "noor-arch",
      title: "Aaliya & Ibrahim",
      subtitle: "Nikah & Engagement Ceremony",
      hostLine: "Two Souls · One Dua",
      eventDate: "2027-02-19T18:00",
      venueName: "Noor-e-Zahra Grand Masjid",
      venueAddress: "Banjara Hills, Road No. 12, Hyderabad, Telangana 500034",
      mapUrl: "https://maps.google.com/?q=Banjara+Hills,Hyderabad",
      storyQuote:
        "With the blessings of Allah and our families, we invite you to share in the joy of our Nikah as two hearts become one.",
      coverImage: "https://images.unsplash.com/photo-1625076932159-61a032e2b7ad?auto=format&fit=crop&w=1200&q=80",
      accentColor: "#A88444",
      animationStyle: "envelope-fade",
      particlesEnabled: true,
      blessingText: "بِسْمِ ٱللَّٰهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ",
      dressCode: "Traditional Ivory, Champagne & Sage",
      events: [
        { name: "Nikah Ceremony", date: "19 Feb 2027", time: "6:00 PM Onwards", venue: "Noor-e-Zahra Grand Masjid" },
        { name: "Walima Dinner", date: "20 Feb 2027", time: "7:30 PM Onwards", venue: "Falaknuma Pavilion" },
      ],
    },
  },
  {
    id: "midnight-gala",
    name: "Midnight Gala",
    category: "celebration",
    badge: "Evening · Glassmorphic",
    description:
      "Deep obsidian & champagne gold evening reception theme with shimmering starlight particles, frosted glass cards, and luminous typography.",
    palette: {
      bg: "#121110",
      surface: "#1C1A17",
      ink: "#FAF7F0",
      accent: "#D6BC88",
    },
    defaults: {
      category: "celebration",
      templateId: "midnight-gala",
      title: "Rohan & Tanya",
      subtitle: "Cocktail & Reception Gala",
      hostLine: "An Evening Under the Stars",
      eventDate: "2027-03-06T20:00",
      venueName: "The Taj Terrace Ballroom",
      venueAddress: "Apollo Bunder, Colaba, Mumbai, Maharashtra 400001",
      mapUrl: "https://maps.google.com/?q=Colaba,Mumbai",
      storyQuote:
        "Raise a glass with us as we celebrate love, music, and new beginnings beneath the midnight skyline.",
      coverImage: "https://images.unsplash.com/photo-1791394550126-bb4fa4ad7b2e?auto=format&fit=crop&w=1200&q=80",
      accentColor: "#D6BC88",
      animationStyle: "gatefold",
      particlesEnabled: true,
      dressCode: "Black Tie & Champagne Gold",
      events: [
        { name: "Cocktail Hour", date: "06 Mar 2027", time: "8:00 PM", venue: "Skyline Terrace" },
        { name: "Gala Dinner & Afterparty", date: "06 Mar 2027", time: "9:30 PM", venue: "Grand Ballroom" },
      ],
    },
  },
  {
    id: "confetti-bash",
    name: "Golden Soirée",
    category: "birthday",
    badge: "Birthday · Confetti Burst",
    description:
      "Warm celebratory cream & rose-gold theme designed for milestone birthdays, anniversaries, and intimate soirées with interactive confetti.",
    palette: {
      bg: "#FDF7F2",
      surface: "#FFFFFF",
      ink: "#261E1B",
      accent: "#C87D55",
    },
    defaults: {
      category: "birthday",
      templateId: "confetti-bash",
      title: "Maya's 25th",
      subtitle: "Milestone Birthday Soirée",
      hostLine: "Cheers to Twenty-Five Years",
      eventDate: "2027-04-10T19:30",
      venueName: "Olive Garden Conservatory",
      venueAddress: "Indiranagar 100 Feet Road, Bengaluru, Karnataka 560038",
      mapUrl: "https://maps.google.com/?q=Indiranagar,Bengaluru",
      storyQuote:
        "Good music, warm candlelight, and my favorite people in one room — come celebrate another trip around the sun!",
      coverImage: "https://images.unsplash.com/photo-1771142480968-6036543055f7?auto=format&fit=crop&w=1200&q=80",
      accentColor: "#C87D55",
      animationStyle: "confetti-burst",
      particlesEnabled: true,
      dressCode: "Cocktail Chic & Warm Neutrals",
      events: [
        { name: "Welcome Drinks & Polaroids", date: "10 Apr 2027", time: "7:30 PM", venue: "Garden Patio" },
        { name: "Cake Cutting & DJ Night", date: "10 Apr 2027", time: "9:00 PM", venue: "Glasshouse Lounge" },
      ],
    },
  },
  {
    id: "gulabi-bloom",
    name: "Gulabi",
    category: "wedding",
    badge: "New · Scratch & Bloom",
    description:
      "Botanical parchment stationery with a blooming rose-wreath opening, interactive scratch-to-reveal Save the Date foil card, falling rose petals, and multi-day celebration itinerary.",
    palette: {
      bg: "#F4EBDC",
      surface: "#FAF4EA",
      ink: "#2C221E",
      accent: "#9E2A2B",
    },
    defaults: {
      category: "wedding",
      templateId: "gulabi-bloom",
      title: "Milan & Zoe",
      subtitle: "Together With Their Families",
      hostLine: "Mr. & Mrs. Lucas Reed request the pleasure of your company",
      eventDate: "2026-10-16T19:00",
      venueName: "The Leela Palace",
      venueAddress: "23 Airport Road, Bengaluru, Karnataka, India",
      mapUrl: "https://maps.google.com/?q=The+Leela+Palace,Bengaluru",
      storyQuote:
        "Two hearts, one beautiful journey. Joyfully invite you to celebrate the wedding of Milan & Zoe.",
      coverImage: "https://images.unsplash.com/photo-1782038522861-22e8c23c96e5?auto=format&fit=crop&w=1200&q=80",
      accentColor: "#9E2A2B",
      animationStyle: "petal-bloom",
      particlesEnabled: true,
      dressCode: "Soft Blush, Cream & Botanical Prints",
      events: [
        { name: "Welcome Night", date: "15 Oct 2026", time: "5:00 PM", venue: "The Leela Palace Bengaluru" },
        { name: "Ceremony", date: "16 Oct 2026", time: "7:00 PM", venue: "The Leela Palace Bengaluru" },
        { name: "Celebration", date: "17 Oct 2026", time: "7:00 PM", venue: "The Leela Palace Bengaluru" },
        { name: "Reception", date: "18 Oct 2026", time: "7:00 PM", venue: "The Leela Palace Bengaluru" },
      ],
    },
  },
];

export function getPresetById(id?: string | null): TemplatePreset {
  return TEMPLATE_PRESETS.find((t) => t.id === id) ?? TEMPLATE_PRESETS[0];
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 42);
  return base || "celebration";
}
