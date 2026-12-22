export type Rarity = "common" | "uncommon" | "rare" | "epic" | "legendary";
export interface Objective {
  id: string;
  description: string;
  xp_reward: number;
}
export interface Mission {
  mission_name: string;
  space_type: string;
  mission_category: string;
  mission_tags: string[];
  clutter_score: number;
  difficulty_rating: number;
  objectives: Objective[];
  total_xp: number;
  estimated_duration: string | number;
  motivational_message: string;
}
export type ObjectiveStatus = "completed" | "partially_completed" | "incomplete" | "unverifiable";
export interface Evaluation {
  same_space: boolean;
  space_verification_notes: string;
  original_clutter_score: number;
  new_clutter_score: number;
  percentage_improvement: number;
  star_rating: number;
  objectives_evaluation: {
    id: string;
    status: ObjectiveStatus;
    xp_awarded: number;
    max_xp: number;
    notes: string;
  }[];
  total_xp_earned: number;
  max_possible_xp: number;
  verified_mission_tags: string[];
  victory_message: string;
}
export interface CompletedMission {
  id: string;
  mission: Mission;
  evaluation: Evaluation;
  completedAt: string;
  elapsedSeconds: number;
  bugs: number[];
  discoveryRules?: "classic" | "paced";
  completionHour?: number;
  source?: "sample" | "demo-recovery";
  samplePhotos?: { before: string; after: string };
}
export interface Draft {
  id: string;
  mission?: Mission;
  stage: "upload" | "briefing" | "active" | "after";
  startedAt?: number;
  checked: string[];
  elapsedSeconds?: number;
  analysisSource?: "demo-recovery";
}
export interface GameState {
  name: string;
  missions: CompletedMission[];
  draft: Draft | null;
}
export type GameMode = "normal" | "demo";
export const STARTER_MISSIONS: CompletedMission[] = [
  {
    id: "sample-bedroom-reset",
    source: "sample",
    samplePhotos: {
      before: "/samples/bedroom-before.jpg",
      after: "/samples/bedroom-after.jpg",
    },
    mission: {
      mission_name: "Bedroom Calm Reset",
      space_type: "bedroom",
      mission_category: "clothing and surfaces",
      mission_tags: ["clothing"],
      clutter_score: 78,
      difficulty_rating: 3,
      objectives: [
        {
          id: "sample_1",
          description: "Put loose clothes into the laundry basket.",
          xp_reward: 50,
        },
        { id: "sample_2", description: "Clear the floor around the bed and chair.", xp_reward: 50 },
        { id: "sample_3", description: "Reset the bed and nearby surfaces.", xp_reward: 50 },
      ],
      total_xp: 150,
      estimated_duration: "15 minutes",
      motivational_message: "One small zone at a time makes the whole room feel calmer.",
    },
    evaluation: {
      same_space: true,
      space_verification_notes: "Sample bedroom transformation supplied for the demo.",
      original_clutter_score: 78,
      new_clutter_score: 23,
      percentage_improvement: 70,
      star_rating: 4,
      objectives_evaluation: [
        {
          id: "sample_1",
          status: "completed",
          xp_awarded: 50,
          max_xp: 50,
          notes: "Loose clothing was removed.",
        },
        {
          id: "sample_2",
          status: "completed",
          xp_awarded: 50,
          max_xp: 50,
          notes: "The visible floor was cleared.",
        },
        {
          id: "sample_3",
          status: "partially_completed",
          xp_awarded: 25,
          max_xp: 50,
          notes: "The bed and main surfaces were reset.",
        },
      ],
      total_xp_earned: 125,
      max_possible_xp: 150,
      verified_mission_tags: ["clothing"],
      victory_message: "A calmer bedroom with space to breathe — a lovely reset.",
    },
    completedAt: "2026-11-22T12:00:00.000Z",
    elapsedSeconds: 720,
    bugs: [4, 10],
  },
  {
    id: "sample-kitchen-reset",
    source: "sample",
    samplePhotos: {
      before: "/samples/kitchen-before.jpg",
      after: "/samples/kitchen-after.jpg",
    },
    mission: {
      mission_name: "Kitchen Island Rescue",
      space_type: "kitchen",
      mission_category: "dishes and surfaces",
      mission_tags: [],
      clutter_score: 80,
      difficulty_rating: 3,
      objectives: [
        {
          id: "kitchen_sample_1",
          description: "Move used dishes and cookware to the sink or dishwasher.",
          xp_reward: 40,
        },
        {
          id: "kitchen_sample_2",
          description: "Return food, containers, and small appliances to their homes.",
          xp_reward: 40,
        },
        {
          id: "kitchen_sample_3",
          description: "Clear and wipe the island and surrounding worktops.",
          xp_reward: 40,
        },
      ],
      total_xp: 120,
      estimated_duration: "20 minutes",
      motivational_message:
        "Start with the dishes, then let the clear worktop appear one patch at a time.",
    },
    evaluation: {
      same_space: true,
      space_verification_notes: "Sample kitchen transformation supplied for the demo.",
      original_clutter_score: 80,
      new_clutter_score: 28,
      percentage_improvement: 65,
      star_rating: 4,
      objectives_evaluation: [
        {
          id: "kitchen_sample_1",
          status: "completed",
          xp_awarded: 40,
          max_xp: 40,
          notes: "The dishes and cookware were cleared away.",
        },
        {
          id: "kitchen_sample_2",
          status: "completed",
          xp_awarded: 40,
          max_xp: 40,
          notes: "Loose kitchen items were returned to storage.",
        },
        {
          id: "kitchen_sample_3",
          status: "partially_completed",
          xp_awarded: 20,
          max_xp: 40,
          notes: "The island and visible worktops were reset.",
        },
      ],
      total_xp_earned: 100,
      max_possible_xp: 120,
      verified_mission_tags: [],
      victory_message: "The kitchen has its working space back — a brilliant island rescue.",
    },
    completedAt: "2026-11-24T12:00:00.000Z",
    elapsedSeconds: 960,
    bugs: [5],
  },
];

export const FRESH_GAME: GameState = {
  name: "Tidy Explorer",
  missions: [],
  draft: null,
};

export function freshGame(mode: GameMode): GameState {
  return { ...FRESH_GAME, missions: mode === "demo" ? [...STARTER_MISSIONS] : [] };
}

export const LEVEL_THRESHOLDS = [0, 250, 600, 1000, 1500, 2250, 3250, 5000, 7500, 10000] as const;
export function levelProgress(xp: number) {
  const level = LEVEL_THRESHOLDS.filter((t) => xp >= t).length;
  const floor = LEVEL_THRESHOLDS[level - 1] ?? 0;
  const next = LEVEL_THRESHOLDS[level];
  return { level, floor, next, fraction: next === undefined ? 1 : (xp - floor) / (next - floor) };
}
export const BUGS: {
  id: number;
  name: string;
  rarity: Rarity;
  condition: string;
  personality: string;
  target: number;
}[] = [
  {
    id: 1,
    name: "Lady Tidy",
    rarity: "common",
    condition: "Your welcome companion from the start.",
    personality:
      "A little lady with a big heart. She believes every fresh start deserves a happy dance.",
    target: 1,
  },
  {
    id: 2,
    name: "Desk Beetle",
    rarity: "common",
    condition: "Complete a workspace tidying mission.",
    personality: "A diligent little desk buddy. A clear workspace makes his tiny heart sing.",
    target: 1,
  },
  {
    id: 3,
    name: "Paper Muncher",
    rarity: "common",
    condition: "Organise paperwork in two missions.",
    personality: "A librarian at heart. Loves a neat paper pile (and a little nibble).",
    target: 2,
  },
  {
    id: 4,
    name: "Laundry Moth",
    rarity: "common",
    condition: "Successfully organise scattered clothing.",
    personality: "An expert sock detective who dreams of a wardrobe with matching pairs.",
    target: 1,
  },
  {
    id: 5,
    name: "Crumb Ant",
    rarity: "common",
    condition: "Complete a kitchen or dining surface mission.",
    personality: "Small, mighty, and always first to the picnic. No crumb gets left behind.",
    target: 1,
  },
  {
    id: 6,
    name: "Shelf Snail",
    rarity: "common",
    condition: "Organise shelves or bookcases in two missions.",
    personality: "Takes life one shelf at a time. Slow progress is still progress.",
    target: 2,
  },
  {
    id: 7,
    name: "Busy Bee",
    rarity: "uncommon",
    condition: "Complete three tidying missions.",
    personality: "The neighbourhood cheerleader. Every little win gets a buzz of approval.",
    target: 3,
  },
  {
    id: 8,
    name: "Speedy Hopper",
    rarity: "uncommon",
    condition: "Finish two missions in five minutes or less.",
    personality: "A quick-footed optimist. Small missions are his favourite kind of adventure.",
    target: 2,
  },
  {
    id: 9,
    name: "Cable Crawler",
    rarity: "uncommon",
    condition: "Organise tangled cables in two missions.",
    personality: "A knot-unravelling genius with a remarkably tidy charging station.",
    target: 2,
  },
  {
    id: 10,
    name: "Cosy Caterpillar",
    rarity: "uncommon",
    condition: "Tidy a bedroom twice.",
    personality: "A sleepy little homebody. A cosy corner is all she needs.",
    target: 2,
  },
  {
    id: 11,
    name: "Drawer Digger",
    rarity: "uncommon",
    condition: "Organise drawers or cupboards in two missions.",
    personality: "An intrepid explorer of forgotten drawers and long-lost treasures.",
    target: 2,
  },
  {
    id: 12,
    name: "Glow-Up Butterfly",
    rarity: "rare",
    condition: "Reduce clutter by at least 80% in three missions.",
    personality: "Proof that wonderful transformations start with tiny steps.",
    target: 3,
  },
  {
    id: 13,
    name: "Night Firefly",
    rarity: "rare",
    condition: "Finish three missions at or after 6 pm.",
    personality: "A gentle night light who makes late-night tidying a little more magical.",
    target: 3,
  },
  {
    id: 14,
    name: "Dust Buster",
    rarity: "rare",
    condition: "Complete three difficulty-four missions.",
    personality: "A brave dust detective. No daunting corner can dim his determination.",
    target: 3,
  },
  {
    id: 15,
    name: "Perfect Cricket",
    rarity: "rare",
    condition: "Earn full XP on every task in three missions.",
    personality: "Celebrates your best with an enthusiastic, slightly off-key chirp.",
    target: 3,
  },
  {
    id: 16,
    name: "Rainbow Moth",
    rarity: "epic",
    condition: "Complete missions in five different types of spaces.",
    personality: "A colourful wanderer who finds beauty in every room.",
    target: 5,
  },
  {
    id: 17,
    name: "Chaos Crusher",
    rarity: "epic",
    condition: "Complete three difficulty-five missions.",
    personality: "Looks tough, gives great hugs. The biggest messes are his favourite quests.",
    target: 3,
  },
  {
    id: 18,
    name: "Queen Bee",
    rarity: "epic",
    condition: "Complete 20 missions.",
    personality: "A kind ruler of a thriving tidy kingdom. Consistency is her crown.",
    target: 20,
  },
  {
    id: 19,
    name: "Golden Scarab",
    rarity: "legendary",
    condition: "Earn 10,000 lifetime XP.",
    personality: "An ancient guardian of small victories. Each effort adds a little shine.",
    target: 10000,
  },
  {
    id: 20,
    name: "King Clutterbug",
    rarity: "legendary",
    condition: "Collect the other 19 bugs, then complete one more mission.",
    personality: "The legendary friend at the end of the trail. His kingdom is built on kindness.",
    target: 19,
  },
];
export function stats(missions: CompletedMission[]) {
  const verified = missions.filter(
    (m) => m.evaluation.same_space && m.evaluation.percentage_improvement > 0,
  );
  const xp = verified.reduce((n, m) => n + m.evaluation.total_xp_earned, 0);
  return {
    xp,
    count: verified.length,
    best: Math.max(0, ...verified.map((m) => m.evaluation.percentage_improvement)),
    spaces: new Set(verified.map((m) => normalize(m.mission.space_type))).size,
    ...levelProgress(xp),
  };
}
function normalize(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[\s-]+/g, "_");
}
const evidenceTags: Record<number, string[]> = {
  3: ["paperwork", "papers", "organised_paperwork", "organized_paperwork"],
  4: ["clothing", "laundry", "organised_clothing", "organized_clothing"],
  6: ["shelf", "bookcase", "shelves", "organised_shelf", "organized_shelf"],
  9: ["cables", "tangled_cables", "organised_cables", "organized_cables"],
  11: ["drawer", "cupboard", "organised_drawer", "organized_drawer"],
};

function qualifies(m: CompletedMission) {
  return (
    m.evaluation.same_space &&
    m.evaluation.percentage_improvement > 0 &&
    m.evaluation.total_xp_earned > 0 &&
    m.evaluation.objectives_evaluation.some((o) => o.status === "completed" && o.xp_awarded > 0)
  );
}

function matches(id: number, m: CompletedMission, classic = false) {
  const { mission, evaluation } = m;
  const tags = evidenceTags[id];
  if (tags) {
    const verified = evaluation.verified_mission_tags.some((t) => tags.includes(normalize(t)));
    return verified && (classic || mission.mission_tags.some((t) => tags.includes(normalize(t))));
  }
  const space = normalize(mission.space_type);
  switch (id) {
    case 2:
      return ["workspace", "office", "desk", "home_office"].includes(space);
    case 5:
      return ["kitchen", "dining", "dining_room"].includes(space);
    case 8:
      return (classic || m.elapsedSeconds > 0) && m.elapsedSeconds <= 300;
    case 10:
      return space === "bedroom";
    case 12:
      return evaluation.percentage_improvement >= 80;
    case 13:
      return (m.completionHour ?? new Date(m.completedAt).getHours()) >= 18;
    case 14:
      return mission.difficulty_rating === 4;
    case 15:
      return (
        evaluation.max_possible_xp > 0 &&
        evaluation.total_xp_earned === evaluation.max_possible_xp &&
        (classic || evaluation.objectives_evaluation.every((o) => o.status === "completed"))
      );
    case 17:
      return mission.difficulty_rating === 5;
    default:
      return false;
  }
}

export function discoveredBugs(missions: CompletedMission[]) {
  // Only addCompleted and the bundled samples populate these IDs. Saves replay the evidence.
  const owned = new Set([1, ...missions.flatMap((m) => m.bugs)]);
  return BUGS.filter((b) => owned.has(b.id));
}

function progress(id: number, history: CompletedMission[], classic = false) {
  if (id === 19) return stats(history).xp;
  if (id === 20) return discoveredBugs(history).filter((b) => b.id !== 20).length;
  const eligible = classic ? history : history.filter(qualifies);
  switch (id) {
    case 1:
      return 1;
    case 7:
    case 18:
      return eligible.length;
    case 16:
      return stats(eligible).spaces;
    default:
      return eligible.filter((m) => matches(id, m, classic)).length;
  }
}

export function unlockProgress(id: number, missions: CompletedMission[]) {
  return progress(id, missions);
}

export function upcomingBugs(missions: CompletedMission[]) {
  const owned = new Set(discoveredBugs(missions).map((bug) => bug.id));
  return BUGS.filter((bug) => !owned.has(bug.id) && (bug.id !== 20 || owned.size === 19))
    .map((bug) => ({ bug, fraction: Math.min(1, unlockProgress(bug.id, missions) / bug.target) }))
    .sort((a, b) => b.fraction - a.fraction)
    .map(({ bug }) => bug);
}

// Replay pre-R8 saves without trusting their stored award lists.
function classicAwards(history: CompletedMission[], owned: Set<number>) {
  const awards = BUGS.filter((b) => {
    if (owned.has(b.id) || b.id === 20) return false;
    const target = [7, 16, 18, 19].includes(b.id) ? b.target : 1;
    return progress(b.id, history, true) >= target;
  }).map((b) => b.id);
  if (!owned.has(20) && owned.size + awards.length === 19) awards.push(20);
  return awards;
}

function getNextUnlock(missions: CompletedMission[], record: CompletedMission) {
  if (!qualifies(record)) return;
  const owned = new Set(discoveredBugs(missions).map((b) => b.id));
  const history = [...missions, record];
  const ready = BUGS.filter((b) => !owned.has(b.id) && unlockProgress(b.id, history) >= b.target);
  // Prefer a specific task or room over general milestones. Dex order breaks ties.
  return (
    ready.find((b) => evidenceTags[b.id] && matches(b.id, record)) ??
    ready.find((b) => [2, 5, 10].includes(b.id) && matches(b.id, record)) ??
    ready[0]
  );
}

export function addCompleted(state: GameState, record: CompletedMission): GameState {
  if (
    !record.evaluation.same_space ||
    record.evaluation.percentage_improvement <= 0 ||
    state.missions.some((m) => m.id === record.id)
  )
    return state;
  const discoveryRules = record.discoveryRules ?? "paced";
  const completed = {
    ...record,
    discoveryRules,
    bugs: [],
    completionHour: record.completionHour ?? new Date(record.completedAt).getHours(),
  };
  const next = discoveryRules === "paced" ? getNextUnlock(state.missions, completed) : undefined;
  const bugs =
    discoveryRules === "classic"
      ? classicAwards(
          [...state.missions, completed],
          new Set(discoveredBugs(state.missions).map((b) => b.id)),
        )
      : next
        ? [next.id]
        : [];
  return { ...state, draft: null, missions: [...state.missions, { ...completed, bugs }] };
}

export function previewDeletion(missions: CompletedMission[], id: string) {
  const index = missions.findIndex((record) => record.id === id && record.source !== "sample");
  if (index < 0) return null;

  // Earlier discoveries stand. Replay the later missions in completion order, regardless of album sort.
  const earlier = { ...FRESH_GAME, missions: missions.slice(0, index) };
  const remaining = missions.slice(index + 1).reduce(addCompleted, earlier).missions;
  const kept = new Set(discoveredBugs(remaining).map((bug) => bug.id));
  return {
    missions: remaining,
    before: stats(missions),
    after: stats(remaining),
    relocked: discoveredBugs(missions).filter((bug) => !kept.has(bug.id)),
  };
}
