import type { TenseCategory, TenseMeta } from '../types';

export const TENSE_CATEGORIES: {
  id: TenseCategory;
  step: string;
  title: { english: string; tanglish: string };
  subtitle: { english: string; tanglish: string };
  badgeClass: string;
  iconBgClass: string;
  accentClass: string;
}[] = [
  {
    id: 'present',
    step: '01',
    title: { english: 'Present Tenses', tanglish: 'Nikazhkaalam (Present)' },
    subtitle: {
      english: 'Habits, actions happening now, and recent completions.',
      tanglish: 'Daily palakkangal, ippo nadakkuradhu & mudinja vishayangal.'
    },
    badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconBgClass: 'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-[0_8px_20px_rgba(16,185,129,0.28)]',
    accentClass: 'from-emerald-500/[0.08] via-white/80 to-teal-500/[0.04] border-emerald-200/70'
  },
  {
    id: 'past',
    step: '02',
    title: { english: 'Past Tenses', tanglish: 'Irandhakaalam (Past)' },
    subtitle: {
      english: 'Finished events, ongoing past moments, and earlier actions.',
      tanglish: 'Munnaadi nadandhadhu, appo nadandhutu irundhadhu.'
    },
    badgeClass: 'bg-violet-50 text-violet-700 border-violet-200',
    iconBgClass: 'bg-gradient-to-br from-violetBrand to-purple-700 text-white shadow-[0_8px_20px_rgba(124,58,237,0.28)]',
    accentClass: 'from-violet-500/[0.08] via-white/80 to-purple-500/[0.04] border-violet-200/70'
  },
  {
    id: 'future',
    step: '03',
    title: { english: 'Future Tenses', tanglish: 'Ethirkaalam (Future)' },
    subtitle: {
      english: 'Upcoming plans, future routines, and deadline milestones.',
      tanglish: 'Ini nadakka poradhu, plan & future deadlines.'
    },
    badgeClass: 'bg-indigo-50 text-indigoMid border-indigo-200',
    iconBgClass: 'bg-gradient-to-br from-indigoDeep to-indigoMid text-white shadow-[0_8px_20px_rgba(49,46,129,0.28)]',
    accentClass: 'from-indigo-500/[0.08] via-white/80 to-blue-500/[0.04] border-indigo-200/70'
  }
];

export const TENSES: TenseMeta[] = [
  // PRESENT
  {
    id: 'simple-present',
    number: '01',
    category: 'present',
    aspect: 'simple',
    name: 'Simple Present',
    formula: 'S + V1(s/es)',
    example: 'I go to school every day.',
    shortDescription: {
      english: 'Daily habits, routines, and general truths.',
      tanglish: 'Daily palakkangal & unmai vishayangal.'
    },
    icon: 'Sun'
  },
  {
    id: 'present-continuous',
    number: '02',
    category: 'present',
    aspect: 'continuous',
    name: 'Present Continuous',
    formula: 'S + am/is/are + V-ing',
    example: 'I am studying now.',
    shortDescription: {
      english: 'Actions happening right now or around this time.',
      tanglish: 'Ippo indha nerathula nadandhutu irukra seyal.'
    },
    icon: 'Activity'
  },
  {
    id: 'present-perfect',
    number: '03',
    category: 'present',
    aspect: 'perfect',
    name: 'Present Perfect',
    formula: 'S + have/has + V3',
    example: 'I have finished my homework.',
    shortDescription: {
      english: 'Recently completed actions connected to the present.',
      tanglish: 'Sila neram munnaadi mudinjadhu, effect ippo irukku.'
    },
    icon: 'CheckCircle2'
  },
  {
    id: 'present-perfect-continuous',
    number: '04',
    category: 'present',
    aspect: 'perfect-continuous',
    name: 'Present Perfect Continuous',
    formula: 'S + have/has been + V-ing',
    example: 'I have been studying for two hours.',
    shortDescription: {
      english: 'Actions started in the past and still continuing.',
      tanglish: 'Munnaadi start aagi ippo varai continue aaguradhu.'
    },
    icon: 'Timer'
  },

  // PAST
  {
    id: 'simple-past',
    number: '05',
    category: 'past',
    aspect: 'simple',
    name: 'Simple Past',
    formula: 'S + V2',
    example: 'I bought a good book yesterday.',
    shortDescription: {
      english: 'Completed actions at a specific time in the past.',
      tanglish: 'Netru/munnaadi mudinju pona seyal.'
    },
    icon: 'History'
  },
  {
    id: 'past-continuous',
    number: '06',
    category: 'past',
    aspect: 'continuous',
    name: 'Past Continuous',
    formula: 'S + was/were + V-ing',
    example: 'I was sleeping when you called.',
    shortDescription: {
      english: 'Actions that were in progress at a past moment.',
      tanglish: 'Andha nerathula nadandhutu irundha seyal.'
    },
    icon: 'Waves'
  },
  {
    id: 'past-perfect',
    number: '07',
    category: 'past',
    aspect: 'perfect',
    name: 'Past Perfect',
    formula: 'S + had + V3',
    example: 'The train had already left.',
    shortDescription: {
      english: 'An action finished before another past event.',
      tanglish: 'Oru past event-ku munnadiye mudinju pona vishayam.'
    },
    icon: 'Layers'
  },
  {
    id: 'past-perfect-continuous',
    number: '08',
    category: 'past',
    aspect: 'perfect-continuous',
    name: 'Past Perfect Continuous',
    formula: 'S + had been + V-ing',
    example: 'I had been waiting for half an hour.',
    shortDescription: {
      english: 'Ongoing duration leading up to a past moment.',
      tanglish: 'Past-la romba nerama continue aagitu irundhadhu.'
    },
    icon: 'Hourglass'
  },

  // FUTURE
  {
    id: 'simple-future',
    number: '09',
    category: 'future',
    aspect: 'simple',
    name: 'Simple Future',
    formula: 'S + will + V1',
    example: 'I will call you tomorrow.',
    shortDescription: {
      english: 'Promises, predictions, and upcoming actions.',
      tanglish: 'Naalai alladhu ini nadakka pora vishayam.'
    },
    icon: 'ArrowUpRight'
  },
  {
    id: 'future-continuous',
    number: '10',
    category: 'future',
    aspect: 'continuous',
    name: 'Future Continuous',
    formula: 'S + will be + V-ing',
    example: 'I will be traveling tomorrow.',
    shortDescription: {
      english: 'Actions that will be happening at a future time.',
      tanglish: 'Future-la oru nerathula nadandhutu irukkum.'
    },
    icon: 'Orbit'
  },
  {
    id: 'future-perfect',
    number: '11',
    category: 'future',
    aspect: 'perfect',
    name: 'Future Perfect',
    formula: 'S + will have + V3',
    example: 'I will have finished by 6 PM.',
    shortDescription: {
      english: 'Actions completed before a future deadline.',
      tanglish: 'Oru future deadline-kulla mudinju irukkum.'
    },
    icon: 'Flag'
  },
  {
    id: 'future-perfect-continuous',
    number: '12',
    category: 'future',
    aspect: 'perfect-continuous',
    name: 'Future Perfect Continuous',
    formula: 'S + will have been + V-ing',
    example: 'I will have been living here 5 years.',
    shortDescription: {
      english: 'Ongoing duration reaching a future milestone.',
      tanglish: 'Future-la oru neram varai continue aagitu irukkum.'
    },
    icon: 'CalendarClock'
  }
];

export function getTenseById(id: string): TenseMeta | undefined {
  return TENSES.find((t) => t.id === id);
}
