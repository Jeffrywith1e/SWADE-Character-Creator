import React, { useState, useEffect, useMemo } from 'react';
import { Printer } from 'lucide-react';
import {
  Shield,
  Sword,
  Zap,
  User,
  BookOpen,
  Sparkles,
  AlertTriangle,
  RotateCcw,
  Code,
  Check,
  Copy,
  Plus,
  Minus,
  Search,
  Coins,
  Award,
  Footprints,
  Heart,
  Info,
  X,
  Download,
  Upload,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

// ============================================================================
// SWADE CORE REFERENCE DATA
// ============================================================================

const DIE_STEPS = ['d4', 'd6', 'd8', 'd10', 'd12'];
const SKILL_STEPS = ['Untrained', 'd4', 'd6', 'd8', 'd10', 'd12', 'd12+1', 'd12+2'];

const DIE_NUMERIC_VALUE = {
  Untrained: 0,
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  'd12+1': 13,
  'd12+2': 14
};

const ANCESTRIES = [
  {
    id: 'human',
    name: 'Human',
    freeEdges: 1,
    paceMod: 0,
    sizeMod: 0,
    description: 'Adaptable and ambitious. Begins with one free Novice Edge of choice.',
    traits: ['Adaptable (+1 Free Novice Edge)']
  },
  {
    id: 'elf',
    name: 'Elf',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Graceful, long-lived forest dwellers attuned to nature and magic.',
    traits: ['Agile (Starts with d6 Agility)', 'All Thumbs (-2 to mechanical/electronic devices)', 'Low Light Vision']
  },
  {
    id: 'dwarf',
    name: 'Dwarf',
    freeEdges: 0,
    paceMod: -1,
    sizeMod: 0,
    description: 'Stout, resilient miners and craftsmen of stone and steel.',
    traits: ['Low Light Vision', 'Reduced Pace (Pace 5)', 'Tough (Starts with d6 Vigor)']
  },
  {
    id: 'half-elf',
    name: 'Half-Elf',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Caught between two worlds, combining human drive with elven grace.',
    traits: ['Heritage (Either +1 Free Novice Edge OR d6 Agility)', 'Low Light Vision', 'Outsider (Minor)']
  },
  {
    id: 'half-folk',
    name: 'Half-Folk',
    freeEdges: 0,
    paceMod: -1,
    sizeMod: -1,
    description: 'Small, nimble, and remarkably fortunate folk.',
    traits: ['Fortunate (+1 Benny per session)', 'Reduced Pace (Pace 5)', 'Size -1 (-1 Toughness)', 'Spirited (Starts with d6 Spirit)']
  },
  {
    id: 'avion',
    name: 'Avion',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Winged humanoids of the high peaks and open skies.',
    traits: ['Can\'t Swim (-2 Athletics in water)', 'Flight (Pace 12)', 'Frail (-1 Toughness)', 'Keen Senses (Starts with d6 Notice)']
  },
  {
    id: 'aquarian',
    name: 'Aquarian',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Amphibious beings equally at home in crushing depths or coastal towns.',
    traits: ['Aquatic (Pace = Athletics in water)', 'Dependency (Must immerse 1 hr/24 hrs)', 'Low Light Vision', 'Tough (Starts with d6 Vigor)']
  },
  {
    id: 'rakashan',
    name: 'Rakashan',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Feline humanoids known for fierce pride, agility, and sharp claws.',
    traits: ['Agile (Starts with d6 Agility)', 'Bite/Claws (Str+d4)', 'Bloodthirsty (Major Hindrance)', 'Low Light Vision']
  },
  {
    id: 'saurian',
    name: 'Saurian',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Reptilian warriors with natural scales and keen instincts.',
    traits: ['Armor +2 (Scaly skin)', 'Bite/Claws (Str+d4)', 'Environmental Weakness (Cold)', 'Keen Senses (Starts with d6 Notice)']
  },
  {
    id: 'custom',
    name: 'Custom Ancestry',
    freeEdges: 0,
    paceMod: 0,
    sizeMod: 0,
    description: 'Define your own custom ancestry traits, abilities, and modifiers.',
    traits: ['Custom Racial Abilities (+2 Positive Ability Points)']
  }
];

const HINDRANCES_CATALOG = [
  { id: 'all_thumbs', name: 'All Thumbs', type: 'Minor', desc: '-2 to use mechanical or electrical devices.' },
  { id: 'anemic', name: 'Anemic', type: 'Minor', desc: '-2 to Vigor rolls to resist Fatigue.' },
  { id: 'arrogant', name: 'Arrogant', type: 'Major', desc: 'Must humiliate opponent and challenge the "leader" in combat.' },
  { id: 'bad_eyes', name: 'Bad Eyes', type: 'Both', desc: '-1 (Minor) or -2 (Major) to all sight-based rolls (halved with glasses).' },
  { id: 'bad_luck', name: 'Bad Luck', type: 'Major', desc: 'Starts each session with one less Benny than normal.' },
  { id: 'big_mouth', name: 'Big Mouth', type: 'Minor', desc: 'Unable to keep secrets and constantly gives away private info.' },
  { id: 'blind', name: 'Blind', type: 'Major', desc: '-6 to all tasks requiring vision; gains a free Edge to compensate.' },
  { id: 'bloodthirsty', name: 'Bloodthirsty', type: 'Major', desc: 'Never takes prisoners; cruel to foes.' },
  { id: 'can_t_swim', name: "Can't Swim", type: 'Minor', desc: '-2 to swimming (Athletics) rolls; each inch moved in water costs 3" of Pace.' },
  { id: 'cautious', name: 'Cautious', type: 'Minor', desc: 'Overly careful; refuses to act without a detailed plan.' },
  { id: 'clueless', name: 'Clueless', type: 'Major', desc: '-1 to Common Knowledge and Notice rolls.' },
  { id: 'clumsy', name: 'Clumsy', type: 'Major', desc: '-2 to Athletics and Stealth rolls.' },
  { id: 'code_of_honor', name: 'Code of Honor', type: 'Major', desc: 'Keeps word, never harms innocents, fights fairly.' },
  { id: 'curious', name: 'Curious', type: 'Major', desc: 'Must investigate every mystery, hidden door, or strange noise.' },
  { id: 'death_wish', name: 'Death Wish', type: 'Minor', desc: 'Wants to die after completing a grand task or in glorious battle.' },
  { id: 'delusional', name: 'Delusional', type: 'Both', desc: 'Believes something patently false (Minor: harmless; Major: dangerous).' },
  { id: 'doubting_thomas', name: 'Doubting Thomas', type: 'Minor', desc: 'Refuses to believe in the supernatural until proven beyond doubt.' },
  { id: 'driven', name: 'Driven', type: 'Both', desc: 'Personal goal dictates all major decisions (Minor or Major obsession).' },
  { id: 'elderly', name: 'Elderly', type: 'Major', desc: '-1 Pace, -1 Running, -1 Agility/Strength/Vigor rolls; +5 Skill points for Smarts skills.' },
  { id: 'enemy', name: 'Enemy', type: 'Both', desc: 'Has a recurring nemesis (Minor: lone/weak; Major: powerful organization).' },
  { id: 'greedy', name: 'Greedy', type: 'Both', desc: 'Obsessed with wealth and fair shares (Minor or Major).' },
  { id: 'habit', name: 'Habit', type: 'Both', desc: 'Annoying or addictive habit (Minor: irritating; Major: physically/socially damaging).' },
  { id: 'hard_of_hearing', name: 'Hard of Hearing', type: 'Both', desc: '-4 to Notice sounds (Minor) or completely deaf (Major).' },
  { id: 'heroic', name: 'Heroic', type: 'Major', desc: 'Never turns down a person in need.' },
  { id: 'hesitant', name: 'Hesitant', type: 'Minor', desc: 'Draws two Action Cards in combat and acts on the lowest.' },
  { id: 'illiterate', name: 'Illiterate', type: 'Minor', desc: 'Cannot read or write in any language.' },
  { id: 'impulsive', name: 'Impulsive', type: 'Major', desc: 'Leaps before looking; rarely thinks things through.' },
  { id: 'jealous', name: 'Jealous', type: 'Both', desc: 'Covets what others have (Minor or Major).' },
  { id: 'loyal', name: 'Loyal', type: 'Minor', desc: 'Never leaves a friend behind; risks life for allies.' },
  { id: 'mean', name: 'Mean', type: 'Minor', desc: '-1 to Persuasion rolls due to ill temper.' },
  { id: 'mild_mannered', name: 'Mild Mannered', type: 'Minor', desc: '-2 to Intimidation rolls.' },
  { id: 'mute', name: 'Mute', type: 'Major', desc: 'Cannot speak; communicates via gestures or writing.' },
  { id: 'obese', name: 'Obese', type: 'Minor', desc: '+1 Size & Toughness, -1 Pace, d4 running die, Str/Vig treated as 1 step lower for gear.' },
  { id: 'obligation', name: 'Obligation', type: 'Both', desc: 'Weekly duties to an employer, family, or order (Minor: 20 hrs; Major: 40+ hrs).' },
  { id: 'one_arm', name: 'One Arm', type: 'Major', desc: '-4 to tasks requiring two hands.' },
  { id: 'one_eye', name: 'One Eye', type: 'Major', desc: '-2 to actions at 5" or more distance due to lack of depth perception.' },
  { id: 'outsider', name: 'Outsider', type: 'Both', desc: '-2 Persuasion with dominant society (Minor) or lacks legal rights (Major).' },
  { id: 'overconfident', name: 'Overconfident', type: 'Major', desc: 'Believes they can handle anything, no matter the odds.' },
  { id: 'pacifist', name: 'Pacifist', type: 'Both', desc: 'Fights only in self-defense (Minor) or refuses to harm living things (Major).' },
  { id: 'phobia', name: 'Phobia', type: 'Both', desc: '-1 (Minor) or -2 (Major) to all Trait rolls when near the fear trigger.' },
  { id: 'poverty', name: 'Poverty', type: 'Minor', desc: 'Starts with half starting funds and struggles to keep money.' },
  { id: 'quirk', name: 'Quirk', type: 'Minor', desc: 'Minor persistent behavioral foible.' },
  { id: 'ruthless', name: 'Ruthless', type: 'Both', desc: 'Does whatever it takes to get the job done (Minor or Major).' },
  { id: 'secret', name: 'Secret', type: 'Both', desc: 'Hides a dark truth (Minor: embarrassing; Major: lethal/criminal).' },
  { id: 'shamed', name: 'Shamed', type: 'Both', desc: 'Haunted by a past failure or disgrace (Minor or Major).' },
  { id: 'slow', name: 'Slow', type: 'Both', desc: '-1 Pace & d4 run (Minor); -2 Pace, d4 run, -2 Athletics (Major).' },
  { id: 'small', name: 'Small', type: 'Minor', desc: '-1 Size and -1 Toughness.' },
  { id: 'stubborn', name: 'Stubborn', type: 'Minor', desc: 'Never admits being wrong.' },
  { id: 'suspicious', name: 'Suspicious', type: 'Both', desc: 'Paranoid about others\' motives (Minor: wary; Major: -2 to Support allies).' },
  { id: 'thin_skinned', name: 'Thin Skinned', type: 'Both', desc: '-2 (Minor) or -4 (Major) to resist Taunt.' },
  { id: 'tongue_tied', name: 'Tongue-Tied', type: 'Major', desc: '-1 to Performance, Persuasion, and Taunt rolls.' },
  { id: 'ugly', name: 'Ugly', type: 'Both', desc: '-1 (Minor) or -2 (Major) to Persuasion due to appearance.' },
  { id: 'vengeful', name: 'Vengeful', type: 'Both', desc: 'Must settle every score (Minor: legally; Major: by any means).' },
  { id: 'vow', name: 'Vow', type: 'Both', desc: 'Sworn pledge to a cause, deity, or person (Minor or Major).' },
  { id: 'wanted', name: 'Wanted', type: 'Both', desc: 'Sought by authorities (Minor: minor crime; Major: severe felony).' },
  { id: 'yellow', name: 'Yellow', type: 'Major', desc: '-2 to Fear checks and resisting Intimidation.' },
  { id: 'young', name: 'Young', type: 'Both', desc: 'Minor (4 Attr pts, 10 Skill pts, +1 Benny) or Major (3 Attr pts, 10 Skill pts, +2 Bennies).' }
];

const POPULAR_NOVICE_EDGES = [
  { name: 'Alertness', req: 'Novice', desc: '+2 to Notice rolls.' },
  { name: 'Ambidextrous', req: 'Novice, Agi d8+', desc: 'Ignore -2 penalty for using off-hand.' },
  { name: 'Arcane Background (Magic)', req: 'Novice', desc: 'Allows access to the Spellcasting skill and 3 starting powers.' },
  { name: 'Arcane Background (Miracles)', req: 'Novice', desc: 'Allows access to the Faith skill and 3 starting powers.' },
  { name: 'Arcane Background (Psionics)', req: 'Novice', desc: 'Allows access to the Psionics skill and 3 starting powers.' },
  { name: 'Arcane Background (Weird Science)', req: 'Novice', desc: 'Allows access to Weird Science and 2 starting powers.' },
  { name: 'Arcane Resistance', req: 'Novice, Spi d8+', desc: '+2 to Trait rolls to resist powers; +2 Armor vs magical damage.' },
  { name: 'Attractive', req: 'Novice, Vig d6+', desc: '+1 to Performance and Persuasion rolls.' },
  { name: 'Berserk', req: 'Novice', desc: 'After taking a Wound, enter a rage (+1 die to Str & Fighting, +2 Toughness, -2 Parry).' },
  { name: 'Brave', req: 'Novice, Spi d6+', desc: '+2 to Fear checks and -2 on Fear Table rolls.' },
  { name: 'Brawny', req: 'Novice, Str d6+, Vig d6+', desc: 'Size +1 (+1 Toughness), treat Strength as one die type higher for encumbrance.' },
  { name: 'Brute', req: 'Novice, Str d6+, Vig d6+', desc: 'Link Athletics to Strength instead of Agility; increase short range of thrown items by +1.' },
  { name: 'Charismatic', req: 'Novice, Spi d8+', desc: 'Free reroll when using Persuasion.' },
  { name: 'Elan', req: 'Novice, Spi d8+', desc: '+2 when spending a Benny to reroll a Trait roll.' },
  { name: 'Fast Healer', req: 'Novice, Vig d8+', desc: '+2 to Vigor rolls for natural healing; check every 3 days.' },
  { name: 'Fleet-Footed', req: 'Novice, Agi d6+', desc: '+2 Pace and increase running die one step.' },
  { name: 'Free Runner', req: 'Novice, Agi d8+', desc: 'Ignore Difficult Ground and +2 Athletics for climbing/foot chases.' },
  { name: 'Iron Jaw', req: 'Novice, Vig d8+', desc: '+2 to Soak rolls and Vigor rolls to avoid Knockout.' },
  { name: 'Luck', req: 'Novice', desc: '+1 Benny at the start of each session.' },
  { name: 'Marksman', req: 'Novice, Ath d8+ or Sho d8+', desc: 'Ignore up to 2 points of penalties or gain +1 Shooting if stationary.' },
  { name: 'Quick', req: 'Novice, Agi d8+', desc: 'Discard and redraw Action Cards of 5 or lower.' },
  { name: 'Rich', req: 'Novice', desc: '3x starting funds ($1,500) and $75k annual salary.' },
  { name: 'Scholar', req: 'Novice, Research d8+', desc: '+2 to any two Smarts-based knowledge skills.' },
  { name: 'Soldier', req: 'Novice, Str d6+, Vig d6+', desc: 'Strength treated as 1 step higher for Minimum Strength; reroll Vigor vs hazards.' },
  { name: 'Sweep', req: 'Novice, Str d8+, Fighting d8+', desc: 'Attack all adjacent targets at -2 Fighting.' },
  { name: 'Two-Fisted', req: 'Novice, Agi d8+', desc: 'Make one extra melee attack with a second weapon at no Multi-Action penalty.' }
];

const ATTRIBUTES_LIST = [
  { key: 'agility', label: 'Agility', abbr: 'AGI', desc: 'Nimbleness, dexterity, and physical coordination.' },
  { key: 'smarts', label: 'Smarts', abbr: 'SMA', desc: 'Raw intellect, perception, and mental acuity.' },
  { key: 'spirit', label: 'Spirit', abbr: 'SPI', desc: 'Inner willpower, confidence, and force of personality.' },
  { key: 'strength', label: 'Strength', abbr: 'STR', desc: 'Raw physical muscle and melee damage.' },
  { key: 'vigor', label: 'Vigor', abbr: 'VIG', desc: 'Endurance, constitution, and resistance to harm.' }
];

const SKILLS_CATALOG = [
  { name: 'Athletics', attribute: 'agility', core: true },
  { name: 'Common Knowledge', attribute: 'smarts', core: true },
  { name: 'Notice', attribute: 'smarts', core: true },
  { name: 'Persuasion', attribute: 'spirit', core: true },
  { name: 'Stealth', attribute: 'agility', core: true },
  { name: 'Fighting', attribute: 'agility', core: false },
  { name: 'Shooting', attribute: 'agility', core: false },
  { name: 'Academics', attribute: 'smarts', core: false },
  { name: 'Battle', attribute: 'smarts', core: false },
  { name: 'Boating', attribute: 'agility', core: false },
  { name: 'Driving', attribute: 'agility', core: false },
  { name: 'Electronics', attribute: 'smarts', core: false },
  { name: 'Faith', attribute: 'spirit', core: false },
  { name: 'Focus', attribute: 'spirit', core: false },
  { name: 'Gambling', attribute: 'smarts', core: false },
  { name: 'Hacking', attribute: 'smarts', core: false },
  { name: 'Healing', attribute: 'smarts', core: false },
  { name: 'Intimidation', attribute: 'spirit', core: false },
  { name: 'Language', attribute: 'smarts', core: false },
  { name: 'Occult', attribute: 'smarts', core: false },
  { name: 'Performance', attribute: 'spirit', core: false },
  { name: 'Piloting', attribute: 'agility', core: false },
  { name: 'Psionics', attribute: 'smarts', core: false },
  { name: 'Repair', attribute: 'smarts', core: false },
  { name: 'Research', attribute: 'smarts', core: false },
  { name: 'Riding', attribute: 'agility', core: false },
  { name: 'Science', attribute: 'smarts', core: false },
  { name: 'Spellcasting', attribute: 'smarts', core: false },
  { name: 'Survival', attribute: 'smarts', core: false },
  { name: 'Taunt', attribute: 'smarts', core: false },
  { name: 'Thievery', attribute: 'agility', core: false },
  { name: 'Weird Science', attribute: 'smarts', core: false }
];

// ============================================================================
// INITIAL DEFAULT CHARACTER STATE (SINGLE CLEAN JSON OBJECT)
// ============================================================================

const STORAGE_KEY = 'swade_character_creator_v1';

const createDefaultCharacter = () => {
  const initialSkills = {};
  SKILLS_CATALOG.forEach((s) => {
    initialSkills[s.name] = s.core ? 'd4' : 'Untrained';
  });

  return {
    meta: {
      system: 'Savage Worlds Adventure Edition (SWADE)',
      rank: 'Novice',
      lastUpdated: new Date().toISOString()
    },
    concept: {
      name: '',
      concept: '',
      ancestryId: 'human',
      customAncestryName: '',
      customAncestryNotes: '',
      notes: ''
    },
    hindrances: [], // Array of { id, name, severity: 'Minor' | 'Major', points: 1 | 2 }
    hindranceSpending: {
      extraAttributePoints: 0, // Each costs 2 Hindrance points
      extraEdges: 0, // Each costs 2 Hindrance points
      extraSkillPoints: 0, // Each costs 1 Hindrance point
      extraWealthSteps: 0 // Each costs 1 Hindrance point (+$1,000)
    },
    attributes: {
      agility: 'd4',
      smarts: 'd4',
      spirit: 'd4',
      strength: 'd4',
      vigor: 'd4'
    },
    skills: initialSkills,
    edges: [
      // Pre-populate 1 slot for Human's free Novice edge or let user add cleanly
    ],
    gearAndMods: {
      armor: 0,
      sizeModifier: 0,
      paceBonus: 0,
      parryBonus: 0,
      toughnessBonus: 0,
      baseStartingFunds: 500
    }
  };
};

// ============================================================================
// HELPER FUNCTIONS FOR SWADE MATH
// ============================================================================

/**
 * Calculates total skill points spent on a single skill.
 * - Core skills start at d4 for free (0 pts).
 * - Non-core skills start at Untrained (0 pts); buying to d4 costs 1 pt.
 * - Each step above d4 costs 1 pt if target step <= linked Attribute's step index,
 *   or 2 pts if target step > linked Attribute's step index.
 */
function calculateSingleSkillCost(skillName, currentDie, isCore, linkedAttrDie) {
  const targetIdx = SKILL_STEPS.indexOf(currentDie); // 0=Untrained, 1=d4, 2=d6, 3=d8, 4=d10, 5=d12, 6=d12+1, 7=d12+2
  if (targetIdx <= 0) return 0;
  if (isCore && targetIdx === 1) return 0;

  // Map linkedAttrDie ('d4'..'d12') to SKILL_STEPS index (1..5)
  const attrSkillIdx = SKILL_STEPS.indexOf(linkedAttrDie);
  let cost = 0;

  // Step 0 -> 1 (Untrained -> d4) for non-core skills
  if (!isCore && targetIdx >= 1) {
    cost += 1;
  }

  // Steps from 2 (d6) up to targetIdx
  for (let step = 2; step <= targetIdx; step++) {
    if (step <= attrSkillIdx) {
      cost += 1;
    } else {
      cost += 2;
    }
  }

  return cost;
}

/**
 * Calculates the cost to raise a skill by +1 step from its current die.
 */
function getNextSkillStepCost(currentDie, linkedAttrDie) {
  const currentIdx = SKILL_STEPS.indexOf(currentDie);
  if (currentIdx >= SKILL_STEPS.length - 1) return null; // Maxed out
  if (currentIdx === 0) return 1; // Untrained -> d4 always costs 1 pt

  const nextIdx = currentIdx + 1;
  const attrSkillIdx = SKILL_STEPS.indexOf(linkedAttrDie);
  return nextIdx <= attrSkillIdx ? 1 : 2;
}

// ============================================================================
// REUSABLE DIE BADGE COMPONENT
// ============================================================================

const DieBadge = ({ die, size = 'md', highlight = false }) => {
  const colorMap = {
    Untrained: 'bg-slate-200 text-slate-500 border-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700',
    d4: 'bg-stone-100 text-stone-800 border-stone-300 dark:bg-slate-800 dark:text-stone-200 dark:border-slate-600',
    d6: 'bg-emerald-50 text-emerald-800 border-emerald-300 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700',
    d8: 'bg-sky-50 text-sky-800 border-sky-300 dark:bg-sky-950/60 dark:text-sky-300 dark:border-sky-700',
    d10: 'bg-amber-50 text-amber-800 border-amber-300 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-700',
    d12: 'bg-rose-50 text-rose-800 border-rose-300 dark:bg-rose-950/60 dark:text-rose-300 dark:border-rose-700',
    'd12+1': 'bg-purple-50 text-purple-800 border-purple-300 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-700',
    'd12+2': 'bg-purple-100 text-purple-900 border-purple-400 dark:bg-purple-900/70 dark:text-purple-200 dark:border-purple-600'
  };

  const sizeMap = {
    sm: 'px-2 py-0.5 text-xs min-w-[3.25rem]',
    md: 'px-2.5 py-1 text-sm min-w-[3.75rem]',
    lg: 'px-3 py-1.5 text-base min-w-[4.25rem]'
  };

  return (
    <span
      className={`inline-flex items-center justify-center font-mono font-bold rounded-md border shadow-xs select-none transition-colors ${
        colorMap[die] || colorMap.d4
      } ${sizeMap[size]} ${highlight ? 'ring-2 ring-amber-500/60' : ''}`}
    >
      {die === 'Untrained' ? 'd4-2' : die}
    </span>
  );
};

// ============================================================================
// MAIN APPLICATION COMPONENT
// ============================================================================

export default function App() {
  // Single clean JSON state object for the entire character
  const [character, setCharacter] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // Merge safely with defaults in case of schema additions
        const def = createDefaultCharacter();
        return {
          ...def,
          ...parsed,
          concept: { ...def.concept, ...(parsed.concept || {}) },
          hindranceSpending: { ...def.hindranceSpending, ...(parsed.hindranceSpending || {}) },
          attributes: { ...def.attributes, ...(parsed.attributes || {}) },
          skills: { ...def.skills, ...(parsed.skills || {}) },
          gearAndMods: { ...def.gearAndMods, ...(parsed.gearAndMods || {}) }
        };
      }
    } catch (e) {
      console.error('Failed to load SWADE character from localStorage:', e);
    }
    return createDefaultCharacter();
  });

  // UI Control States
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [jsonCopied, setJsonCopied] = useState(false);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');
  const [skillAttrFilter, setSkillAttrFilter] = useState('ALL');
  const [showTrainedOnly, setShowTrainedOnly] = useState(false);
  const [hindranceSearch, setHindranceSearch] = useState('');
  const [selectedHindranceId, setSelectedHindranceId] = useState(HINDRANCES_CATALOG[0].id);
  const [selectedHindranceSeverity, setSelectedHindranceSeverity] = useState('Minor');
  const [customEdgeInput, setCustomEdgeInput] = useState('');
  const [customEdgeDescInput, setCustomEdgeDescInput] = useState('');
  const [selectedPresetEdge, setSelectedPresetEdge] = useState(POPULAR_NOVICE_EDGES[0].name);
  const [activeTabMobile, setActiveTabMobile] = useState('all'); // For mobile quick-jumping or filtering
  const [savePulse, setSavePulse] = useState(false);

  // Auto-save to localStorage whenever character state updates
  useEffect(() => {
    try {
      const payload = {
        ...character,
        meta: {
          ...character.meta,
          lastUpdated: new Date().toISOString()
        }
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setSavePulse(true);
      const timer = setTimeout(() => setSavePulse(false), 600);
      return () => clearTimeout(timer);
    } catch (e) {
      console.error('Failed to save character to localStorage:', e);
    }
  }, [character]);

  // ============================================================================
  // DERIVED & POINT BUDGET CALCULATIONS
  // ============================================================================

  const activeAncestry = useMemo(() => {
    return ANCESTRIES.find((a) => a.id === character.concept.ancestryId) || ANCESTRIES[0];
  }, [character.concept.ancestryId]);

  // Hindrance points earned (Max 4 points per SWADE rules)
  const hindranceStats = useMemo(() => {
    const rawTotal = character.hindrances.reduce((sum, h) => sum + h.points, 0);
    const earnedPoints = Math.min(4, rawTotal);

    const spentOnAttributes = character.hindranceSpending.extraAttributePoints * 2;
    const spentOnEdges = character.hindranceSpending.extraEdges * 2;
    const spentOnSkills = character.hindranceSpending.extraSkillPoints * 1;
    const spentOnWealth = character.hindranceSpending.extraWealthSteps * 1;

    const totalSpent = spentOnAttributes + spentOnEdges + spentOnSkills + spentOnWealth;
    const unspent = earnedPoints - totalSpent;

    return {
      rawTotal,
      earnedPoints,
      totalSpent,
      unspent
    };
  }, [character.hindrances, character.hindranceSpending]);

  // Attribute points budget & spent
  const attributeStats = useMemo(() => {
    const basePoints = 5;
    const bonusFromHindrances = character.hindranceSpending.extraAttributePoints;
    const totalAvailable = basePoints + bonusFromHindrances;

    const spent = ATTRIBUTES_LIST.reduce((sum, attr) => {
      const die = character.attributes[attr.key] || 'd4';
      const stepIndex = DIE_STEPS.indexOf(die);
      return sum + Math.max(0, stepIndex);
    }, 0);

    return {
      basePoints,
      bonusFromHindrances,
      totalAvailable,
      spent,
      remaining: totalAvailable - spent
    };
  }, [character.attributes, character.hindranceSpending.extraAttributePoints]);

  // Skill points budget & spent
  const skillStats = useMemo(() => {
    const basePoints = 12;
    const bonusFromHindrances = character.hindranceSpending.extraSkillPoints;
    const totalAvailable = basePoints + bonusFromHindrances;

    const spent = SKILLS_CATALOG.reduce((sum, skill) => {
      const currentDie = character.skills[skill.name] || (skill.core ? 'd4' : 'Untrained');
      const linkedAttrDie = character.attributes[skill.attribute] || 'd4';
      return sum + calculateSingleSkillCost(skill.name, currentDie, skill.core, linkedAttrDie);
    }, 0);

    return {
      basePoints,
      bonusFromHindrances,
      totalAvailable,
      spent,
      remaining: totalAvailable - spent
    };
  }, [character.skills, character.attributes, character.hindranceSpending.extraSkillPoints]);

  // Edges budget & count
  const edgeStats = useMemo(() => {
    const freeFromAncestry = activeAncestry.freeEdges || 0;
    const fromHindrances = character.hindranceSpending.extraEdges;
    const totalAvailable = freeFromAncestry + fromHindrances;
    const taken = character.edges.length;

    return {
      freeFromAncestry,
      fromHindrances,
      totalAvailable,
      taken,
      remaining: totalAvailable - taken
    };
  }, [activeAncestry, character.hindranceSpending.extraEdges, character.edges]);

  // Live Derived Stats: Pace, Parry, Toughness, Starting Funds
  const derivedStats = useMemo(() => {
    // Pace: Base 6 + Ancestry mod + User bonus
    const basePace = 6;
    const ancestryPaceMod = activeAncestry.paceMod || 0;
    const userPaceBonus = Number(character.gearAndMods.paceBonus) || 0;
    const pace = Math.max(1, basePace + ancestryPaceMod + userPaceBonus);

    // Parry: 2 + half Fighting die value (or 2 if Fighting is Untrained) + Parry bonus
    const fightingDie = character.skills['Fighting'] || 'Untrained';
    let fightingHalf = 0;
    if (fightingDie !== 'Untrained') {
      // In SWADE, d12+1 or d12+2 still counts half of d12 (6) plus any flat bonus if applicable, standard half die is Math.floor(dieVal / 2)
      const baseDieVal = fightingDie.startsWith('d12') ? 12 : DIE_NUMERIC_VALUE[fightingDie] || 0;
      fightingHalf = Math.floor(baseDieVal / 2);
    }
    const parryBonus = Number(character.gearAndMods.parryBonus) || 0;
    const parry = 2 + fightingHalf + parryBonus;

    // Toughness: 2 + half Vigor die value + Size + Armor + Toughness bonus
    const vigorDie = character.attributes.vigor || 'd4';
    const vigorVal = DIE_NUMERIC_VALUE[vigorDie] || 4;
    const vigorHalf = Math.floor(vigorVal / 2);
    const armor = Number(character.gearAndMods.armor) || 0;
    const totalSize = (activeAncestry.sizeMod || 0) + (Number(character.gearAndMods.sizeModifier) || 0);
    const toughnessBonus = Number(character.gearAndMods.toughnessBonus) || 0;
    const baseToughness = 2 + vigorHalf + totalSize + toughnessBonus;
    const totalToughness = baseToughness + armor;

    // Starting Funds: $500 base + $1,000 per Hindrance wealth point
    const startingFunds =
      (Number(character.gearAndMods.baseStartingFunds) || 500) +
      character.hindranceSpending.extraWealthSteps * 1000;

    return {
      pace,
      parry,
      baseToughness,
      totalToughness,
      armor,
      totalSize,
      startingFunds
    };
  }, [character, activeAncestry]);

  // ============================================================================
  // STATE UPDATE HANDLERS
  // ============================================================================

  const updateConcept = (field, value) => {
    setCharacter((prev) => ({
      ...prev,
      concept: {
        ...prev.concept,
        [field]: value
      }
    }));
  };

  const handleAttributeChange = (attrKey, delta) => {
    setCharacter((prev) => {
      const currentDie = prev.attributes[attrKey] || 'd4';
      const currentIdx = DIE_STEPS.indexOf(currentDie);
      const nextIdx = currentIdx + delta;
      if (nextIdx < 0 || nextIdx >= DIE_STEPS.length) return prev;

      return {
        ...prev,
        attributes: {
          ...prev.attributes,
          [attrKey]: DIE_STEPS[nextIdx]
        }
      };
    });
  };

  const handleSkillChange = (skillName, isCore, delta) => {
    setCharacter((prev) => {
      const minIdx = isCore ? 1 : 0; // Core skills cannot drop below d4 (index 1)
      const currentDie = prev.skills[skillName] || (isCore ? 'd4' : 'Untrained');
      const currentIdx = SKILL_STEPS.indexOf(currentDie);
      const nextIdx = currentIdx + delta;

      if (nextIdx < minIdx || nextIdx >= SKILL_STEPS.length) return prev;

      return {
        ...prev,
        skills: {
          ...prev.skills,
          [skillName]: SKILL_STEPS[nextIdx]
        }
      };
    });
  };

  // Hindrance Selection Handlers
  const selectedCatalogHindrance = useMemo(
    () => HINDRANCES_CATALOG.find((h) => h.id === selectedHindranceId) || HINDRANCES_CATALOG[0],
    [selectedHindranceId]
  );

  // Sync severity selector when selecting a fixed Minor or Major hindrance
  useEffect(() => {
    if (selectedCatalogHindrance.type === 'Minor') {
      setSelectedHindranceSeverity('Minor');
    } else if (selectedCatalogHindrance.type === 'Major') {
      setSelectedHindranceSeverity('Major');
    }
  }, [selectedCatalogHindrance]);

  const handleAddHindrance = () => {
    const alreadyExists = character.hindrances.some((h) => h.id === selectedCatalogHindrance.id);
    if (alreadyExists) return;

    const points = selectedHindranceSeverity === 'Major' ? 2 : 1;
    if (hindranceStats.rawTotal + points > 4) return;

    setCharacter((prev) => ({
      ...prev,
      hindrances: [
        ...prev.hindrances,
        {
          id: selectedCatalogHindrance.id,
          name: selectedCatalogHindrance.name,
          severity: selectedHindranceSeverity,
          points,
          desc: selectedCatalogHindrance.desc
        }
      ]
    }));
  };

  const handleRemoveHindrance = (id) => {
    setCharacter((prev) => {
      const updatedHindrances = prev.hindrances.filter((h) => h.id !== id);
      const newEarned = Math.min(4, updatedHindrances.reduce((s, h) => s + h.points, 0));

      // Auto-clamp hindrance spending if removing a hindrance drops earned points below spent points
      let { extraAttributePoints, extraEdges, extraSkillPoints, extraWealthSteps } = prev.hindranceSpending;
      while (
        extraAttributePoints * 2 + extraEdges * 2 + extraSkillPoints * 1 + extraWealthSteps * 1 >
        newEarned
      ) {
        if (extraWealthSteps > 0) extraWealthSteps--;
        else if (extraSkillPoints > 0) extraSkillPoints--;
        else if (extraEdges > 0) extraEdges--;
        else if (extraAttributePoints > 0) extraAttributePoints--;
        else break;
      }

      return {
        ...prev,
        hindrances: updatedHindrances,
        hindranceSpending: {
          extraAttributePoints,
          extraEdges,
          extraSkillPoints,
          extraWealthSteps
        }
      };
    });
  };

  const handleHindranceSpendDelta = (field, delta, costPerUnit) => {
    setCharacter((prev) => {
      const currentVal = prev.hindranceSpending[field] || 0;
      const nextVal = currentVal + delta;
      if (nextVal < 0) return prev;
      if (delta > 0 && hindranceStats.unspent < costPerUnit) return prev;

      return {
        ...prev,
        hindranceSpending: {
          ...prev.hindranceSpending,
          [field]: nextVal
        }
      };
    });
  };

  const handleAddPresetEdge = () => {
    const edgeObj = POPULAR_NOVICE_EDGES.find((e) => e.name === selectedPresetEdge);
    if (!edgeObj) return;
    if (character.edges.some((e) => e.name === edgeObj.name)) return;

    setCharacter((prev) => ({
      ...prev,
      edges: [
        ...prev.edges,
        {
          id: `edge_${Date.now()}`,
          name: edgeObj.name,
          req: edgeObj.req,
          desc: edgeObj.desc
        }
      ]
    }));
  };

  const handleAddCustomEdge = (e) => {
    e.preventDefault();
    const trimmed = customEdgeInput.trim();
    if (!trimmed) return;

    setCharacter((prev) => ({
      ...prev,
      edges: [
        ...prev.edges,
        {
          id: `edge_${Date.now()}`,
          name: trimmed,
          req: 'Novice',
          desc: customEdgeDescInput.trim() || 'Custom Edge'
        }
      ]
    }));
    setCustomEdgeInput('');
    setCustomEdgeDescInput('');
  };

  const handleRemoveEdge = (id) => {
    setCharacter((prev) => ({
      ...prev,
      edges: prev.edges.filter((e) => e.id !== id)
    }));
  };

  const updateGearMod = (field, value) => {
    setCharacter((prev) => ({
      ...prev,
      gearAndMods: {
        ...prev.gearAndMods,
        [field]: value
      }
    }));
  };

  const handleResetCharacter = () => {
    const fresh = createDefaultCharacter();
    setCharacter(fresh);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    setResetConfirmOpen(false);
  };

  const handleCopyJson = () => {
    navigator.clipboard.writeText(JSON.stringify(character, null, 2));
    setJsonCopied(true);
    setTimeout(() => setJsonCopied(false), 2000);
  };

  const handleDownloadJson = () => {
    const blob = new Blob([JSON.stringify(character, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const safeName = (character.concept.name || 'swade-hero')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-');
    a.href = url;
    a.download = `${safeName}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Filtered Skills List
  const filteredSkills = useMemo(() => {
    return SKILLS_CATALOG.filter((skill) => {
      const matchesSearch = skill.name.toLowerCase().includes(skillSearch.toLowerCase());
      const matchesAttr = skillAttrFilter === 'ALL' || skill.attribute === skillAttrFilter;
      const currentDie = character.skills[skill.name] || (skill.core ? 'd4' : 'Untrained');
      const matchesTrained = !showTrainedOnly || currentDie !== 'Untrained';
      return matchesSearch && matchesAttr && matchesTrained;
    });
  }, [skillSearch, skillAttrFilter, showTrainedOnly, character.skills]);

  // Filtered Hindrances for Dropdown
  const filteredHindrancesCatalog = useMemo(() => {
    return HINDRANCES_CATALOG.filter(
      (h) =>
        h.name.toLowerCase().includes(hindranceSearch.toLowerCase()) ||
        h.desc.toLowerCase().includes(hindranceSearch.toLowerCase())
    );
  }, [hindranceSearch]);

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="min-h-screen bg-stone-100 text-slate-900 font-sans selection:bg-amber-200 selection:text-slate-950 pb-16">
      {/* TOP NAVIGATION / HEADER */}
      <header className="bg-slate-900 text-stone-100 border-b border-slate-800 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center shadow-inner font-black text-xl tracking-tighter">
              SW
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                  SWADE Character Forge
                </h1>
                <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  Novice Rank
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-2">
                <span>Savage Worlds Adventure Edition</span>
                <span>•</span>
                <span className="inline-flex items-center gap-1 text-emerald-400">
                  <span
                    className={`w-1.5 h-1.5 rounded-full bg-emerald-400 transition-transform ${
                      savePulse ? 'scale-150' : 'scale-100'
                    }`}
                  />
                  Auto-saved locally
                </span>
              </p>
            </div>
          </div>

          <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print Sheet</span>
            </button>
          
          <div className="flex items-center gap-2.5 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsJsonModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700 transition cursor-pointer"
            >
              <Code className="w-4 h-4" />
              <span>JSON State</span>
            </button>

            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-rose-950/70 hover:bg-rose-900 text-rose-200 border border-rose-800/80 transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </header>

      {/* STICKY LIVE DERIVED STATS & POINT BUDGETS BAR */}
      <div className="sticky top-0 z-30 bg-slate-950/95 backdrop-blur-md text-stone-100 border-b border-amber-500/30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* PRIMARY DERIVED COMBAT STATS */}
            <div className="flex items-center gap-2 sm:gap-4">
              {/* PACE */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                <Footprints className="w-4 h-4 text-sky-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                    Pace
                  </div>
                  <div className="text-base sm:text-lg font-black text-white leading-tight">
                    {derivedStats.pace}"
                  </div>
                </div>
              </div>

              {/* PARRY */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                <Sword className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                    Parry
                  </div>
                  <div className="text-base sm:text-lg font-black text-white leading-tight">
                    {derivedStats.parry}
                  </div>
                </div>
              </div>

              {/* TOUGHNESS */}
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                <Shield className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                    Toughness
                  </div>
                  <div className="text-base sm:text-lg font-black text-white leading-tight">
                    {derivedStats.totalToughness}{' '}
                    {derivedStats.armor > 0 && (
                      <span className="text-xs font-bold text-emerald-400">
                        ({derivedStats.armor})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* STARTING FUNDS */}
              <div className="hidden md:flex items-center gap-2 bg-slate-900 border border-slate-800 px-3 py-1.5 rounded-lg">
                <Coins className="w-4 h-4 text-yellow-400 shrink-0" />
                <div>
                  <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                    Funds
                  </div>
                  <div className="text-base font-black text-yellow-300 leading-tight">
                    ${derivedStats.startingFunds.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>

            {/* LIVE CREATION POINT POOL TRACKERS */}
            <div className="flex items-center gap-2 sm:gap-3 text-xs">
              <div
                className={`px-2.5 py-1 rounded-md border font-semibold ${
                  attributeStats.remaining < 0
                    ? 'bg-rose-950/90 border-rose-500 text-rose-200'
                    : attributeStats.remaining === 0
                    ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-stone-200'
                }`}
              >
                <span className="text-slate-400 mr-1">Attrs:</span>
                <span className="font-mono font-bold">
                  {attributeStats.remaining}/{attributeStats.totalAvailable}
                </span>
              </div>

              <div
                className={`px-2.5 py-1 rounded-md border font-semibold ${
                  skillStats.remaining < 0
                    ? 'bg-rose-950/90 border-rose-500 text-rose-200'
                    : skillStats.remaining === 0
                    ? 'bg-emerald-950/70 border-emerald-700 text-emerald-300'
                    : 'bg-slate-900 border-slate-700 text-stone-200'
                }`}
              >
                <span className="text-slate-400 mr-1">Skills:</span>
                <span className="font-mono font-bold">
                  {skillStats.remaining}/{skillStats.totalAvailable}
                </span>
              </div>

              <div
                className={`px-2.5 py-1 rounded-md border font-semibold ${
                  hindranceStats.unspent > 0
                    ? 'bg-amber-950/90 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-700 text-stone-200'
                }`}
              >
                <span className="text-slate-400 mr-1">Hindr Pts:</span>
                <span className="font-mono font-bold">
                  {hindranceStats.unspent}/{hindranceStats.earnedPoints}
                </span>
              </div>

              <div
                className={`hidden sm:block px-2.5 py-1 rounded-md border font-semibold ${
                  edgeStats.remaining < 0
                    ? 'bg-rose-950/90 border-rose-500 text-rose-200'
                    : edgeStats.remaining > 0
                    ? 'bg-amber-950/90 border-amber-500 text-amber-300'
                    : 'bg-slate-900 border-slate-700 text-stone-200'
                }`}
              >
                <span className="text-slate-400 mr-1">Edges:</span>
                <span className="font-mono font-bold">
                  {edgeStats.taken}/{edgeStats.totalAvailable}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MOBILE SECTION FILTER TABS */}
      <div className="lg:hidden bg-white border-b border-stone-200 px-4 py-2 overflow-x-auto flex gap-2">
        {[
          { id: 'all', label: 'All Sections' },
          { id: 'concept', label: '1. Concept & Edges' },
          { id: 'hindrances', label: '2. Hindrances' },
          { id: 'attributes', label: '3. Attributes' },
          { id: 'skills', label: '4. Skills' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTabMobile(tab.id)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition cursor-pointer ${
              activeTabMobile === tab.id
                ? 'bg-slate-900 text-amber-400'
                : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MAIN WORKSPACE GRID */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 space-y-6">
        {/* TOP ROW: CONCEPT & ANCESTRY + DERIVED STAT MODIFIERS */}
        {(activeTabMobile === 'all' || activeTabMobile === 'concept') && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 1. CONCEPT & ANCESTRY CARD */}
            <section className="lg:col-span-7 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                    1. Concept & Ancestry
                  </h2>
                </div>
                {activeAncestry.freeEdges > 0 && (
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40">
                    +{activeAncestry.freeEdges} Free Novice Edge
                  </span>
                )}
              </div>

              <div className="p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Character Name
                    </label>
                    <input
                      type="text"
                      value={character.concept.name}
                      onChange={(e) => updateConcept('name', e.target.value)}
                      placeholder="e.g., Buck Savage, Red Sonja..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-stone-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Character Concept / Archetype
                    </label>
                    <input
                      type="text"
                      value={character.concept.concept}
                      onChange={(e) => updateConcept('concept', e.target.value)}
                      placeholder="e.g., Hardboiled Detective, Cyber-Shaman..."
                      className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-stone-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-medium"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      Ancestry
                    </label>
                    <select
                      value={character.concept.ancestryId}
                      onChange={(e) => updateConcept('ancestryId', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-stone-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-semibold text-slate-800"
                    >
                      {ANCESTRIES.map((anc) => (
                        <option key={anc.id} value={anc.id}>
                          {anc.name} {anc.freeEdges > 0 ? '(+1 Free Edge)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  {character.concept.ancestryId === 'custom' ? (
                    <div>
                      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Custom Ancestry Name
                      </label>
                      <input
                        type="text"
                        value={character.concept.customAncestryName}
                        onChange={(e) => updateConcept('customAncestryName', e.target.value)}
                        placeholder="e.g., Clockwork Automaton"
                        className="w-full px-3.5 py-2.5 rounded-lg border border-stone-300 bg-stone-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500 text-sm"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col justify-center bg-amber-50/70 border border-amber-200/80 rounded-lg px-3.5 py-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                        Ancestry Summary
                      </span>
                      <p className="text-xs text-slate-700 mt-0.5 leading-snug">
                        {activeAncestry.description}
                      </p>
                    </div>
                  )}
                </div>

                {/* Racial Abilities Pills */}
                <div className="bg-stone-50 border border-stone-200 rounded-lg p-3">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Ancestral Abilities & Notes
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {activeAncestry.traits.map((trait, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-white border border-stone-300 text-slate-700 shadow-2xs"
                      >
                        {trait}
                      </span>
                    ))}
                  </div>
                  {character.concept.ancestryId === 'custom' && (
                    <input
                      type="text"
                      value={character.concept.customAncestryNotes}
                      onChange={(e) => updateConcept('customAncestryNotes', e.target.value)}
                      placeholder="List custom racial abilities (+2 positive ability points)..."
                      className="mt-2.5 w-full px-3 py-2 rounded-md border border-stone-300 bg-white text-xs"
                    />
                  )}
                </div>
              </div>
            </section>

            {/* DERIVED STATS FINE-TUNING & ARMOR PANEL */}
            <section className="lg:col-span-5 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                      Derived Stats & Gear Mods
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400">Auto-Calculated</span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Formula Breakdown Cards */}
                  <div className="grid grid-cols-3 gap-2.5 text-center">
                    <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200">
                      <div className="text-[11px] font-bold uppercase text-slate-500">Pace</div>
                      <div className="text-xl font-black text-slate-900">{derivedStats.pace}"</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        6 {activeAncestry.paceMod !== 0 ? `${activeAncestry.paceMod}` : ''}{' '}
                        {character.gearAndMods.paceBonus !== 0
                          ? `${character.gearAndMods.paceBonus > 0 ? '+' : ''}${character.gearAndMods.paceBonus}`
                          : ''}
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200">
                      <div className="text-[11px] font-bold uppercase text-slate-500">Parry</div>
                      <div className="text-xl font-black text-slate-900">{derivedStats.parry}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        2 + ½ Fight ({character.skills['Fighting'] === 'Untrained' ? '0' : Math.floor((character.skills['Fighting'].startsWith('d12') ? 12 : DIE_NUMERIC_VALUE[character.skills['Fighting']]) / 2)})
                      </div>
                    </div>

                    <div className="p-2.5 rounded-lg bg-stone-50 border border-stone-200">
                      <div className="text-[11px] font-bold uppercase text-slate-500">Toughness</div>
                      <div className="text-xl font-black text-slate-900">
                        {derivedStats.totalToughness}
                        {derivedStats.armor > 0 ? ` (${derivedStats.armor})` : ''}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        2 + ½ Vig ({Math.floor(DIE_NUMERIC_VALUE[character.attributes.vigor] / 2)})
                        {derivedStats.armor > 0 ? ` + ${derivedStats.armor} Arm` : ''}
                      </div>
                    </div>
                  </div>

                  {/* Interactive Gear & Edge Modifiers */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                        Armor (+Tough)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="20"
                        value={character.gearAndMods.armor}
                        onChange={(e) => updateGearMod('armor', Math.max(0, parseInt(e.target.value, 10) || 0))}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-sm font-mono font-bold text-center focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                        Size Mod
                      </label>
                      <input
                        type="number"
                        min="-4"
                        max="10"
                        value={character.gearAndMods.sizeModifier}
                        onChange={(e) => updateGearMod('sizeModifier', parseInt(e.target.value, 10) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-sm font-mono font-bold text-center focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                        Pace Bonus
                      </label>
                      <input
                        type="number"
                        min="-5"
                        max="12"
                        value={character.gearAndMods.paceBonus}
                        onChange={(e) => updateGearMod('paceBonus', parseInt(e.target.value, 10) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-sm font-mono font-bold text-center focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-600 mb-1">
                        Parry Bonus
                      </label>
                      <input
                        type="number"
                        min="-5"
                        max="10"
                        value={character.gearAndMods.parryBonus}
                        onChange={(e) => updateGearMod('parryBonus', parseInt(e.target.value, 10) || 0)}
                        className="w-full px-2.5 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-sm font-mono font-bold text-center focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-5 py-3 bg-stone-50 border-t border-stone-200 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-600 flex items-center gap-1.5">
                  <Coins className="w-4 h-4 text-amber-600" />
                  Starting Funds:
                </span>
                <span className="font-mono font-extrabold text-sm text-slate-900">
                  ${derivedStats.startingFunds.toLocaleString()}
                </span>
              </div>
            </section>
          </div>
        )}

        {/* MIDDLE ROW: HINDRANCES (2) + EDGES (1B) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 2. HINDRANCES & HINDRANCE POINTS SPENDING */}
          {(activeTabMobile === 'all' || activeTabMobile === 'hindrances') && (
            <section className="lg:col-span-7 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                    2. Hindrances & Point Conversion
                  </h2>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span className="px-2.5 py-0.5 rounded bg-slate-800 border border-slate-700 font-mono">
                    Earned: <strong className="text-amber-400">{hindranceStats.earnedPoints}</strong> / 4 pts
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded font-mono font-bold ${
                      hindranceStats.unspent > 0
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-slate-300 border border-slate-700'
                    }`}
                  >
                    Unspent: {hindranceStats.unspent}
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-5">
                {/* Hindrance Picker Controls */}
                <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <div className="relative flex-1">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={hindranceSearch}
                        onChange={(e) => setHindranceSearch(e.target.value)}
                        placeholder="Filter SWADE Hindrances..."
                        className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-white text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                    <div className="sm:col-span-6">
                      <select
                        value={selectedHindranceId}
                        onChange={(e) => setSelectedHindranceId(e.target.value)}
                        className="w-full px-3 py-2 rounded-lg border border-stone-300 bg-white text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      >
                        {filteredHindrancesCatalog.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.type === 'Both' ? 'Minor/Major' : h.type})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Minor / Major Toggle */}
                    <div className="sm:col-span-3 flex rounded-lg border border-stone-300 bg-white p-0.5">
                      <button
                        type="button"
                        disabled={selectedCatalogHindrance.type === 'Major'}
                        onClick={() => setSelectedHindranceSeverity('Minor')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition cursor-pointer ${
                          selectedHindranceSeverity === 'Minor'
                            ? 'bg-slate-800 text-white'
                            : 'text-slate-600 disabled:opacity-35'
                        }`}
                      >
                        Minor (1)
                      </button>
                      <button
                        type="button"
                        disabled={selectedCatalogHindrance.type === 'Minor'}
                        onClick={() => setSelectedHindranceSeverity('Major')}
                        className={`flex-1 py-1.5 text-xs font-bold rounded-md transition cursor-pointer ${
                          selectedHindranceSeverity === 'Major'
                            ? 'bg-amber-600 text-white'
                            : 'text-slate-600 disabled:opacity-35'
                        }`}
                      >
                        Major (2)
                      </button>
                    </div>

                    <div className="sm:col-span-3">
                      <button
                        type="button"
                        onClick={handleAddHindrance}
                        disabled={
                          character.hindrances.some((h) => h.id === selectedCatalogHindrance.id) ||
                          hindranceStats.rawTotal + (selectedHindranceSeverity === 'Major' ? 2 : 1) > 4
                        }
                        className="w-full py-2 px-3 rounded-lg bg-slate-900 hover:bg-slate-800 disabled:bg-stone-300 disabled:text-stone-500 text-amber-300 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add Hindrance</span>
                      </button>
                    </div>
                  </div>

                  {/* Preview of selected hindrance description */}
                  <div className="text-xs text-slate-600 bg-white border border-stone-200/90 rounded-lg px-3 py-2 flex items-start gap-2">
                    <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-slate-800">{selectedCatalogHindrance.name}: </span>
                      {selectedCatalogHindrance.desc}
                    </div>
                  </div>
                </div>

                {/* Active Character Hindrances List */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Selected Hindrances ({character.hindrances.length})
                  </h3>
                  {character.hindrances.length === 0 ? (
                    <div className="text-center py-4 px-3 rounded-lg border border-dashed border-stone-300 text-xs text-slate-500">
                      No Hindrances selected. Pick up to 4 points of Hindrances above to gain bonus points.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {character.hindrances.map((h) => (
                        <div
                          key={h.id}
                          className="flex items-center justify-between gap-3 p-3 rounded-lg border border-stone-200 bg-stone-50/70"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-slate-900">{h.name}</span>
                              <span
                                className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                                  h.severity === 'Major'
                                    ? 'bg-rose-100 text-rose-800 border border-rose-200'
                                    : 'bg-amber-100 text-amber-800 border border-amber-200'
                                }`}
                              >
                                {h.severity} (+{h.points} pt{h.points > 1 ? 's' : ''})
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 mt-0.5">{h.desc}</p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveHindrance(h.id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                            title="Remove Hindrance"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Hindrance Points Spending Matrix */}
                <div className="pt-2 border-t border-stone-200">
                  <div className="flex items-center justify-between mb-2.5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                      Spend Hindrance Points
                    </h3>
                    <span className="text-xs text-slate-500">
                      Available to spend: <strong className="text-slate-900">{hindranceStats.unspent} pts</strong>
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {/* +1 Attribute Point (Cost: 2 pts) */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-stone-200 bg-stone-50">
                      <div>
                        <div className="text-xs font-bold text-slate-800">+1 Attribute Point</div>
                        <div className="text-[11px] text-slate-500">Costs 2 Hindrance pts</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraAttributePoints', -1, 2)}
                          disabled={character.hindranceSpending.extraAttributePoints <= 0}
                          className="w-7 h-7 rounded-md bg-white border border-stone-300 flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-sm w-5 text-center">
                          {character.hindranceSpending.extraAttributePoints}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraAttributePoints', 1, 2)}
                          disabled={hindranceStats.unspent < 2}
                          className="w-7 h-7 rounded-md bg-slate-900 text-amber-300 flex items-center justify-center hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* +1 Edge (Cost: 2 pts) */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-stone-200 bg-stone-50">
                      <div>
                        <div className="text-xs font-bold text-slate-800">+1 Novice Edge</div>
                        <div className="text-[11px] text-slate-500">Costs 2 Hindrance pts</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraEdges', -1, 2)}
                          disabled={character.hindranceSpending.extraEdges <= 0}
                          className="w-7 h-7 rounded-md bg-white border border-stone-300 flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-sm w-5 text-center">
                          {character.hindranceSpending.extraEdges}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraEdges', 1, 2)}
                          disabled={hindranceStats.unspent < 2}
                          className="w-7 h-7 rounded-md bg-slate-900 text-amber-300 flex items-center justify-center hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* +1 Skill Point (Cost: 1 pt) */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-stone-200 bg-stone-50">
                      <div>
                        <div className="text-xs font-bold text-slate-800">+1 Skill Point</div>
                        <div className="text-[11px] text-slate-500">Costs 1 Hindrance pt</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraSkillPoints', -1, 1)}
                          disabled={character.hindranceSpending.extraSkillPoints <= 0}
                          className="w-7 h-7 rounded-md bg-white border border-stone-300 flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-sm w-5 text-center">
                          {character.hindranceSpending.extraSkillPoints}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraSkillPoints', 1, 1)}
                          disabled={hindranceStats.unspent < 1}
                          className="w-7 h-7 rounded-md bg-slate-900 text-amber-300 flex items-center justify-center hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* +$1,000 Starting Funds (Cost: 1 pt) */}
                    <div className="flex items-center justify-between p-2.5 rounded-lg border border-stone-200 bg-stone-50">
                      <div>
                        <div className="text-xs font-bold text-slate-800">+$1,000 Starting Funds</div>
                        <div className="text-[11px] text-slate-500">Costs 1 Hindrance pt</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraWealthSteps', -1, 1)}
                          disabled={character.hindranceSpending.extraWealthSteps <= 0}
                          className="w-7 h-7 rounded-md bg-white border border-stone-300 flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="font-mono font-bold text-sm w-5 text-center">
                          {character.hindranceSpending.extraWealthSteps}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleHindranceSpendDelta('extraWealthSteps', 1, 1)}
                          disabled={hindranceStats.unspent < 1}
                          className="w-7 h-7 rounded-md bg-slate-900 text-amber-300 flex items-center justify-center hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* EDGES PANEL */}
          {(activeTabMobile === 'all' || activeTabMobile === 'concept') && (
            <section className="lg:col-span-5 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden flex flex-col justify-between">
              <div>
                <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-400" />
                    <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                      Edges
                    </h2>
                  </div>
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded ${
                      edgeStats.remaining < 0
                        ? 'bg-rose-600 text-white'
                        : edgeStats.remaining > 0
                        ? 'bg-amber-500 text-slate-950'
                        : 'bg-slate-800 text-emerald-300 border border-slate-700'
                    }`}
                  >
                    {edgeStats.taken} / {edgeStats.totalAvailable} Slots
                  </span>
                </div>

                <div className="p-5 space-y-4">
                  {/* Edge Budget Explanation */}
                  <div className="text-xs bg-amber-50/80 border border-amber-200 rounded-lg px-3 py-2 text-slate-700 flex items-center justify-between">
                    <span>
                      Sources: <strong>{edgeStats.freeFromAncestry}</strong> Ancestry +{' '}
                      <strong>{edgeStats.fromHindrances}</strong> Hindrance Pts
                    </span>
                    {edgeStats.remaining > 0 && (
                      <span className="font-bold text-amber-800">
                        Pick {edgeStats.remaining} more!
                      </span>
                    )}
                  </div>

                  {/* Add Preset Novice Edge */}
                  <div className="space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Quick-Add Novice Edge
                    </label>
                    <div className="flex gap-2">
                      <select
                        value={selectedPresetEdge}
                        onChange={(e) => setSelectedPresetEdge(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-xs sm:text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      >
                        {POPULAR_NOVICE_EDGES.map((edge) => (
                          <option key={edge.name} value={edge.name}>
                            {edge.name} ({edge.req})
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={handleAddPresetEdge}
                        className="px-3.5 py-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                      >
                        <Plus className="w-4 h-4" />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                  {/* Add Custom Edge */}
                  <form onSubmit={handleAddCustomEdge} className="pt-2 border-t border-stone-200 space-y-2">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                      Or Add Custom / Setting Edge
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customEdgeInput}
                        onChange={(e) => setCustomEdgeInput(e.target.value)}
                        placeholder="Edge Name..."
                        className="flex-1 px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-xs sm:text-sm focus:ring-2 focus:ring-amber-500 focus:outline-none"
                      />
                      <button
                        type="submit"
                        disabled={!customEdgeInput.trim()}
                        className="px-3 py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 disabled:opacity-40 text-white text-xs font-bold cursor-pointer"
                      >
                        Add Custom
                      </button>
                    </div>
                    <input
                      type="text"
                      value={customEdgeDescInput}
                      onChange={(e) => setCustomEdgeDescInput(e.target.value)}
                      placeholder="Short effect summary (optional)..."
                      className="w-full px-3 py-1.5 rounded-lg border border-stone-300 bg-stone-50 text-xs focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </form>

                  {/* Selected Edges List */}
                  <div className="space-y-2 pt-1">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Active Edges ({character.edges.length})
                    </h3>
                    {character.edges.length === 0 ? (
                      <div className="text-center py-4 px-3 rounded-lg border border-dashed border-stone-300 text-xs text-slate-500">
                        No Edges added yet. {edgeStats.totalAvailable > 0 ? 'Use the selector above to claim your available Edge slot(s)!' : 'Humans start with 1 free Edge, or spend 2 Hindrance points for an Edge.'}
                      </div>
                    ) : (
                      <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                        {character.edges.map((edge) => (
                          <div
                            key={edge.id}
                            className="p-2.5 rounded-lg border border-stone-200 bg-stone-50 flex items-start justify-between gap-2"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs sm:text-sm text-slate-900">
                                  {edge.name}
                                </span>
                                <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                                  {edge.req}
                                </span>
                              </div>
                              <p className="text-xs text-slate-600 mt-0.5">{edge.desc}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleRemoveEdge(edge.id)}
                              className="p-1 text-slate-400 hover:text-rose-600 rounded cursor-pointer"
                              title="Remove Edge"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>

        {/* BOTTOM ROW: ATTRIBUTES (3) & SKILLS (4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 3. ATTRIBUTES SECTION */}
          {(activeTabMobile === 'all' || activeTabMobile === 'attributes') && (
            <section className="lg:col-span-5 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden self-start">
              <div className="bg-slate-900 text-white px-5 py-3.5 flex items-center justify-between border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                    3. Attributes
                  </h2>
                </div>
                <span
                  className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded ${
                    attributeStats.remaining < 0
                      ? 'bg-rose-600 text-white'
                      : attributeStats.remaining === 0
                      ? 'bg-emerald-600 text-white'
                      : 'bg-amber-500 text-slate-950'
                  }`}
                >
                  {attributeStats.remaining} pts left
                </span>
              </div>

              <div className="p-5 space-y-4">
                {/* Point Breakdown Banner */}
                <div className="flex items-center justify-between text-xs bg-stone-50 border border-stone-200 rounded-lg px-3.5 py-2.5">
                  <div className="text-slate-600">
                    Pool: <strong>5</strong> Base +{' '}
                    <strong>{attributeStats.bonusFromHindrances}</strong> Hindrance ={' '}
                    <strong className="text-slate-900">{attributeStats.totalAvailable} pts</strong>
                  </div>
                  <div className="font-mono font-bold text-slate-700">
                    Spent: {attributeStats.spent}
                  </div>
                </div>

                {attributeStats.remaining < 0 && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      You have overspent Attribute points by {Math.abs(attributeStats.remaining)}. Lower an Attribute or spend 2 Hindrance points for +1 Attribute point.
                    </span>
                  </div>
                )}

                {/* 5 Core Attributes List */}
                <div className="space-y-3">
                  {ATTRIBUTES_LIST.map((attr) => {
                    const currentDie = character.attributes[attr.key] || 'd4';
                    const stepIdx = DIE_STEPS.indexOf(currentDie);
                    const canDecrease = stepIdx > 0;
                    const canIncrease = stepIdx < DIE_STEPS.length - 1;

                    return (
                      <div
                        key={attr.key}
                        className="p-3.5 rounded-xl border border-stone-200 bg-stone-50/70 hover:bg-stone-50 transition flex items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-extrabold text-base text-slate-900">
                              {attr.label}
                            </span>
                            <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-slate-200 text-slate-700">
                              {attr.abbr}
                            </span>
                            {stepIdx > 0 && (
                              <span className="text-[11px] font-semibold text-amber-700">
                                ({stepIdx} pt{stepIdx > 1 ? 's' : ''})
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{attr.desc}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => handleAttributeChange(attr.key, -1)}
                            disabled={!canDecrease}
                            className="w-9 h-9 rounded-lg bg-white border border-stone-300 shadow-2xs flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                            aria-label={`Decrease ${attr.label}`}
                          >
                            <Minus className="w-4 h-4" />
                          </button>

                          <DieBadge die={currentDie} size="lg" highlight={stepIdx > 0} />

                          <button
                            type="button"
                            onClick={() => handleAttributeChange(attr.key, 1)}
                            disabled={!canIncrease}
                            className="w-9 h-9 rounded-lg bg-slate-900 text-amber-300 shadow-2xs flex items-center justify-center hover:bg-slate-800 disabled:opacity-35 transition cursor-pointer disabled:cursor-not-allowed"
                            aria-label={`Increase ${attr.label}`}
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="text-[11px] text-slate-500 bg-stone-50 rounded-lg p-3 border border-stone-200/80 leading-relaxed">
                  <strong>SWADE Rule:</strong> All Attributes start at <strong>d4</strong> for free. Each die step up (d4 → d6 → d8 → d10 → d12) costs <strong>1 Attribute point</strong>.
                </div>
              </div>
            </section>
          )}

          {/* 4. SKILLS SECTION */}
          {(activeTabMobile === 'all' || activeTabMobile === 'skills') && (
            <section className="lg:col-span-7 bg-white rounded-xl border border-stone-200 shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <h2 className="font-bold text-sm sm:text-base tracking-wide uppercase">
                    4. Skills
                  </h2>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-300 hidden sm:inline">
                    Pool: 12 + {skillStats.bonusFromHindrances} = {skillStats.totalAvailable}
                  </span>
                  <span
                    className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded ${
                      skillStats.remaining < 0
                        ? 'bg-rose-600 text-white'
                        : skillStats.remaining === 0
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-500 text-slate-950'
                    }`}
                  >
                    {skillStats.remaining} pts left
                  </span>
                </div>
              </div>

              <div className="p-5 space-y-4">
                {skillStats.remaining < 0 && (
                  <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>
                      Skill points overspent by {Math.abs(skillStats.remaining)}! Remember: raising a skill above its linked Attribute costs 2 points per step.
                    </span>
                  </div>
                )}

                {/* Search & Filter Controls */}
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={skillSearch}
                      onChange={(e) => setSkillSearch(e.target.value)}
                      placeholder="Search skills (e.g., Fighting, Shooting, Notice)..."
                      className="w-full pl-9 pr-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-xs sm:text-sm focus:bg-white focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      value={skillAttrFilter}
                      onChange={(e) => setSkillAttrFilter(e.target.value)}
                      className="px-3 py-2 rounded-lg border border-stone-300 bg-stone-50 text-xs font-bold text-slate-700 focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    >
                      <option value="ALL">All Attributes</option>
                      <option value="agility">Agility</option>
                      <option value="smarts">Smarts</option>
                      <option value="spirit">Spirit</option>
                      <option value="strength">Strength</option>
                      <option value="vigor">Vigor</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setShowTrainedOnly((v) => !v)}
                      className={`px-3 py-2 rounded-lg border text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                        showTrainedOnly
                          ? 'bg-slate-900 text-amber-300 border-slate-900'
                          : 'bg-stone-50 text-slate-700 border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      {showTrainedOnly ? 'Trained Only ✓' : 'Trained Only'}
                    </button>
                  </div>
                </div>

                {/* Legend */}
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 bg-stone-50 px-3 py-2 rounded-lg border border-stone-200">
                  <span>
                    <strong className="text-slate-700">Core Skills</strong> start at <strong>d4</strong> free.
                  </span>
                  <span>
                    <strong className="text-emerald-700">1 pt/step</strong> ≤ Linked Attribute •{' '}
                    <strong className="text-amber-700">2 pts/step</strong> &gt; Linked Attribute
                  </span>
                </div>

                {/* Skills List */}
                <div className="divide-y divide-stone-200 border border-stone-200 rounded-xl overflow-hidden max-h-[34rem] overflow-y-auto">
                  {filteredSkills.length === 0 ? (
                    <div className="p-8 text-center text-sm text-slate-500">
                      No skills match your search filter.
                    </div>
                  ) : (
                    filteredSkills.map((skill) => {
                      const currentDie = character.skills[skill.name] || (skill.core ? 'd4' : 'Untrained');
                      const linkedAttrDie = character.attributes[skill.attribute] || 'd4';
                      const currentIdx = SKILL_STEPS.indexOf(currentDie);
                      const minIdx = skill.core ? 1 : 0;
                      const canDecrease = currentIdx > minIdx;
                      const canIncrease = currentIdx < SKILL_STEPS.length - 1;

                      const pointsSpentOnSkill = calculateSingleSkillCost(
                        skill.name,
                        currentDie,
                        skill.core,
                        linkedAttrDie
                      );
                      const nextStepCost = getNextSkillStepCost(currentDie, linkedAttrDie);
                      const isAboveAttr =
                        currentDie !== 'Untrained' &&
                        SKILL_STEPS.indexOf(currentDie) > SKILL_STEPS.indexOf(linkedAttrDie);

                      return (
                        <div
                          key={skill.name}
                          className={`px-3.5 py-2.5 flex items-center justify-between gap-2 transition ${
                            currentDie !== 'Untrained' ? 'bg-white' : 'bg-stone-50/60'
                          } hover:bg-amber-50/30`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span
                                className={`text-sm font-bold ${
                                  currentDie !== 'Untrained' ? 'text-slate-900' : 'text-slate-600'
                                }`}
                              >
                                {skill.name}
                              </span>

                              {skill.core && (
                                <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 border border-sky-200">
                                  Core
                                </span>
                              )}

                              <span className="text-[11px] font-mono text-slate-500">
                                [{skill.attribute.slice(0, 3).toUpperCase()}: {linkedAttrDie}]
                              </span>

                              {pointsSpentOnSkill > 0 && (
                                <span className="text-[11px] font-semibold text-slate-500">
                                  • {pointsSpentOnSkill} pt{pointsSpentOnSkill > 1 ? 's' : ''}
                                </span>
                              )}
                            </div>

                            {canIncrease && (
                              <div className="text-[11px] text-slate-400 mt-0.5">
                                Next step:{' '}
                                <span
                                  className={`font-semibold ${
                                    nextStepCost === 2 ? 'text-amber-700' : 'text-emerald-700'
                                  }`}
                                >
                                  {nextStepCost} pt{nextStepCost > 1 ? 's' : ''}
                                </span>
                                {nextStepCost === 2 && ' (above linked Attribute)'}
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleSkillChange(skill.name, skill.core, -1)}
                              disabled={!canDecrease}
                              className="w-8 h-8 rounded-lg bg-white border border-stone-300 flex items-center justify-center text-slate-700 hover:bg-stone-100 disabled:opacity-30 transition cursor-pointer disabled:cursor-not-allowed"
                              aria-label={`Decrease ${skill.name}`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>

                            <DieBadge
                              die={currentDie}
                              size="sm"
                              highlight={isAboveAttr}
                            />

                            <button
                              type="button"
                              onClick={() => handleSkillChange(skill.name, skill.core, 1)}
                              disabled={!canIncrease}
                              className="w-8 h-8 rounded-lg bg-slate-900 text-amber-300 flex items-center justify-center hover:bg-slate-800 disabled:opacity-30 transition cursor-pointer disabled:cursor-not-allowed"
                              aria-label={`Increase ${skill.name}`}
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </section>
          )}
        </div>
      </main>

      {/* ========================================================================
          JSON INSPECTOR & EXPORT MODAL
      ======================================================================== */}
      {isJsonModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-2 text-white">
                <Code className="w-5 h-5 text-amber-400" />
                <h3 className="font-bold text-base">Character JSON State Object</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsJsonModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-slate-950 overflow-y-auto flex-1">
              <pre className="text-xs font-mono text-emerald-300 leading-relaxed whitespace-pre-wrap break-all">
                {JSON.stringify(character, null, 2)}
              </pre>
            </div>

            <div className="px-5 py-3.5 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-slate-400">
                Stored under <code className="text-amber-300">{STORAGE_KEY}</code>
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDownloadJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-stone-200 border border-slate-700 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Download .json</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                >
                  {jsonCopied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy JSON</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================
          RESET CONFIRMATION MODAL (NO NATIVE window.confirm)
      ======================================================================== */}
      {resetConfirmOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-stone-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-rose-600">
              <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-slate-900">Reset Character Sheet?</h3>
                <p className="text-xs text-slate-500">
                  This will clear your current character and restore default Novice Human stats.
                </p>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setResetConfirmOpen(false)}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-stone-100 hover:bg-stone-200 text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleResetCharacter}
                className="px-4 py-2 rounded-lg text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white cursor-pointer"
              >
                Yes, Reset Character
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
<button
  type="button"
  onClick={() => window.print()}
  className="no-print inline-flex items-center gap-2 rounded-lg border border-slate-600 bg-slate-800 px-3 py-2 text-sm font-medium text-slate-100 hover:bg-slate-700 transition"
>
  <Printer className="h-4 w-4" />
  Print Sheet
</button>
function PrintableCharacterSheet({
  character,
  derivedStats,
}: {
  character: Record<string, any>;
  derivedStats: {
    pace: number | string;
    parry: number | string;
    toughness: string | number;
  };
}) {
  const attributes = character?.attributes ?? {};
  const skills = Array.isArray(character?.skills) ? character.skills : [];
  const hindrances = Array.isArray(character?.hindrances) ? character.hindrances : [];
  const edges = Array.isArray(character?.edges) ? character.edges : [];
  const gear = Array.isArray(character?.gear) ? character.gear : [];
  const powers = Array.isArray(character?.powers) ? character.powers : [];

  return (
    <div className="print-only space-y-4 text-slate-900">
      {/* Header / Concept */}
      <div className="print-card rounded-lg p-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-slate-300 pb-2">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              {character?.name || 'Unnamed Hero'}
            </h1>
            <p className="text-sm text-slate-600">
              {character?.concept || 'SWADE Character'}
            </p>
          </div>
          <div className="text-right text-sm">
            <div>
              <span className="font-semibold">Ancestry:</span>{' '}
              {character?.ancestry || 'Human'}
            </div>
            <div>
              <span className="font-semibold">Rank:</span>{' '}
              {character?.rank || 'Novice'}
            </div>
          </div>
        </div>

        {/* Derived Stats */}
        <div className="mt-3 grid grid-cols-3 gap-3 text-center">
          <div className="rounded border border-slate-300 p-2">
            <div className="text-xs font-semibold uppercase text-slate-500">Pace</div>
            <div className="text-lg font-bold">{derivedStats.pace}</div>
          </div>
          <div className="rounded border border-slate-300 p-2">
            <div className="text-xs font-semibold uppercase text-slate-500">Parry</div>
            <div className="text-lg font-bold">{derivedStats.parry}</div>
          </div>
          <div className="rounded border border-slate-300 p-2">
            <div className="text-xs font-semibold uppercase text-slate-500">Toughness</div>
            <div className="text-lg font-bold">{derivedStats.toughness}</div>
          </div>
        </div>
      </div>

      {/* Attributes & Skills */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="print-card rounded-lg p-4">
          <h2 className="mb-2 border-b border-slate-300 pb-1 text-sm font-bold uppercase">
            Attributes
          </h2>
          <dl className="space-y-1.5 text-sm">
            {Object.entries(attributes).map(([attr, die]) => (
              <div key={attr} className="flex justify-between">
                <dt className="capitalize font-medium">{attr}</dt>
                <dd className="font-mono font-semibold">{String(die)}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="print-card rounded-lg p-4">
          <h2 className="mb-2 border-b border-slate-300 pb-1 text-sm font-bold uppercase">
            Skills
          </h2>
          {skills.length === 0 ? (
            <p className="text-xs text-slate-500">No skills recorded.</p>
          ) : (
            <ul className="space-y-1 text-sm">
              {skills.map((skill: any, idx: number) => (
                <li key={skill.id ?? skill.name ?? idx} className="flex justify-between">
                  <span>{typeof skill === 'string' ? skill : skill.name}</span>
                  {typeof skill === 'object' && skill.die && (
                    <span className="font-mono font-semibold">{skill.die}</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

{/* ========================================================================
          PRINT-ONLY CHARACTER SHEET (SWADE LAYOUT)
      ======================================================================== */}
      <div className="print-only space-y-3 text-slate-900">
        {/* Header & Trackers */}
        <div className="print-card rounded-lg p-3">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-300 pb-2">
            <div>
              <h1 className="text-xl font-extrabold">
                {character.concept?.name || 'Unnamed Hero'}
              </h1>
              <p className="text-xs text-slate-600">
                {character.concept?.concept || 'SWADE Character'}
              </p>
            </div>
            <div className="text-right text-xs space-y-0.5">
              <div>
                <span className="font-semibold">Ancestry:</span>{' '}
                {activeAncestry.id === 'custom' && character.concept?.customAncestryName
                  ? character.concept.customAncestryName
                  : activeAncestry.name}
              </div>
              <div>
                <span className="font-semibold">Rank:</span> {character.meta?.rank || 'Novice'}
              </div>
              <div>
                <span className="font-semibold">Starting Funds:</span> $
                {derivedStats.startingFunds.toLocaleString()}
              </div>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-4 gap-2 text-center">
            <div className="rounded border border-slate-300 p-1.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Pace</div>
              <div className="text-base font-bold">{derivedStats.pace}</div>
            </div>
            <div className="rounded border border-slate-300 p-1.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Parry</div>
              <div className="text-base font-bold">{derivedStats.parry}</div>
            </div>
            <div className="rounded border border-slate-300 p-1.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Toughness</div>
              <div className="text-base font-bold">
                {derivedStats.totalToughness}{' '}
                <span className="text-xs font-normal text-slate-600">
                  ({derivedStats.armor})
                </span>
              </div>
            </div>
            <div className="rounded border border-slate-300 p-1.5">
              <div className="text-[10px] font-bold uppercase text-slate-500">Size</div>
              <div className="text-base font-bold">
                {derivedStats.totalSize >= 0 ? `+${derivedStats.totalSize}` : derivedStats.totalSize}
              </div>
            </div>
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs">
            <div className="flex items-center justify-between rounded border border-slate-300 px-2.5 py-1.5">
              <span className="font-bold uppercase">Wounds</span>
              <span className="font-mono tracking-wider">
                ☐ -1 &nbsp; ☐ -2 &nbsp; ☐ -3 &nbsp; ☐ Incap.
              </span>
            </div>
            <div className="flex items-center justify-between rounded border border-slate-300 px-2.5 py-1.5">
              <span className="font-bold uppercase">Fatigue</span>
              <span className="font-mono tracking-wider">
                ☐ -1 &nbsp; ☐ -2 &nbsp; ☐ Exhausted
              </span>
            </div>
          </div>
        </div>

        {/* Attributes & Skills */}
        <div className="grid grid-cols-2 gap-3">
          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Attributes
            </h2>
            <div className="space-y-1 text-xs">
              {(['agility', 'smarts', 'spirit', 'strength', 'vigor'] as const).map((attr) => (
                <div key={attr} className="flex items-center justify-between py-0.5">
                  <span className="capitalize font-medium">{attr}</span>
                  <span className="font-mono font-bold">
                    {character.attributes?.[attr] || 'd4'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Skills
            </h2>
            {Object.entries(character.skills || {}).filter(
              ([, die]) => die && die !== 'Untrained'
            ).length === 0 ? (
              <p className="text-xs text-slate-500">No trained skills recorded.</p>
            ) : (
              <div className="space-y-1 text-xs">
                {Object.entries(character.skills || {})
                  .filter(([, die]) => die && die !== 'Untrained')
                  .map(([skillName, die]) => (
                    <div key={skillName} className="flex items-center justify-between py-0.5">
                      <span>{skillName}</span>
                      <span className="font-mono font-bold">{String(die)}</span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>

        {/* Hindrances & Edges */}
        <div className="grid grid-cols-2 gap-3">
          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Hindrances
            </h2>
            {!character.hindrances || character.hindrances.length === 0 ? (
              <p className="text-xs text-slate-500">None selected.</p>
            ) : (
              <ul className="list-disc pl-4 text-xs space-y-1">
                {character.hindrances.map((h: any, idx: number) => (
                  <li key={h.id ?? h.name ?? idx}>
                    {typeof h === 'string'
                      ? h
                      : `${h.name}${h.severity ? ` (${h.severity})` : ''}`}
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Edges
            </h2>
            {!character.edges || character.edges.length === 0 ? (
              <p className="text-xs text-slate-500">None selected.</p>
            ) : (
              <ul className="list-disc pl-4 text-xs space-y-1">
                {character.edges.map((e: any, idx: number) => (
                  <li key={e.id ?? e.name ?? idx}>
                    {typeof e === 'string' ? e : e.name}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Gear Modifiers & Notes */}
        <div className="grid grid-cols-2 gap-3">
          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Gear & Modifiers
            </h2>
            <div className="space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Armor Bonus</span>
                <span className="font-mono font-bold">{derivedStats.armor}</span>
              </div>
              <div className="flex justify-between">
                <span>Pace / Parry / Toughness Mods</span>
                <span className="font-mono font-bold">
                  {character.gearAndMods?.paceBonus || 0} /{' '}
                  {character.gearAndMods?.parryBonus || 0} /{' '}
                  {character.gearAndMods?.toughnessBonus || 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Base Starting Funds</span>
                <span className="font-mono font-bold">
                  ${Number(character.gearAndMods?.baseStartingFunds || 500).toLocaleString()}
                </span>
              </div>
            </div>
          </div>

          <div className="print-card rounded-lg p-3">
            <h2 className="mb-1.5 border-b border-slate-300 pb-1 text-xs font-bold uppercase">
              Notes
            </h2>
            {character.concept?.notes ? (
              <p className="text-xs whitespace-pre-line">{character.concept.notes}</p>
            ) : (
              <p className="text-xs text-slate-500">No notes recorded.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
