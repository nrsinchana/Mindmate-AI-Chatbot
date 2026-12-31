export const MOOD_OPTIONS = [
  {
    value: 'Very Happy',
    emoji: '😊',
    score: 6,
    bg: 'bg-[#EEF3EE]',
    text: 'text-[#426B55]',
    border: 'border-[#C7DACD]',
    hex: '#789B83',
  },
  {
    value: 'Happy',
    emoji: '🙂',
    score: 5,
    bg: 'bg-[#E5EFF5]',
    text: 'text-[#466F89]',
    border: 'border-[#CCE0EC]',
    hex: '#7FA9C2',
  },
  {
    value: 'Neutral',
    emoji: '😐',
    score: 4,
    bg: 'bg-[#F2EBDD]',
    text: 'text-[#6D5F47]',
    border: 'border-[#E6DAC2]',
    hex: '#C4B393',
  },
  {
    value: 'Sad',
    emoji: '😔',
    score: 3,
    bg: 'bg-[#EAE5F4]',
    text: 'text-[#534175]',
    border: 'border-[#D8CEF0]',
    hex: '#9D8AC4',
  },
  {
    value: 'Stressed',
    emoji: '😣',
    score: 2,
    bg: 'bg-[#F5EDE4]',
    text: 'text-[#7D583B]',
    border: 'border-[#E8D7C5]',
    hex: '#C79F7D',
  },
  {
    value: 'Anxious',
    emoji: '😟',
    score: 1,
    bg: 'bg-[#F3EAF0]',
    text: 'text-[#6E4D63]',
    border: 'border-[#E2CFD9]',
    hex: '#B38EA6',
  },
];

export function getMoodMeta(mood) {
  return MOOD_OPTIONS.find((item) => item.value === mood) || MOOD_OPTIONS[2];
}

export default function MoodBadge({ mood }) {
  const meta = getMoodMeta(mood);
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
    >
      <span>{meta.emoji}</span>
      <span>{mood}</span>
    </span>
  );
}
