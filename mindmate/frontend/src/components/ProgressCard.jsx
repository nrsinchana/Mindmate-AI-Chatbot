export default function ProgressCard({ icon: Icon, label, value, hint, tone = 'sage' }) {
  const tones = {
    sage: 'bg-[#EEF3EE] text-[#426B55] border-[#D7E4DA]',
    lavender: 'bg-[#EAE5F4]/80 text-[#534175] border-[#D8CEF0]',
    serenity: 'bg-[#E5EFF5]/80 text-[#466F89] border-[#CCE0EC]',
    beige: 'bg-[#F2EBDD]/85 text-[#6D5F47] border-[#E6DAC2]',
  };

  return (
    <div className={`rounded-2xl border p-4 transition hover:-translate-y-0.5 ${tones[tone] || tones.sage}`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold uppercase tracking-wider opacity-80">{label}</span>
        {Icon && <Icon className="h-4 w-4 opacity-80" />}
      </div>
      <p className="mt-2 font-heading text-2xl font-bold text-[#303B35]">{value}</p>
      {hint && <p className="mt-1 text-xs text-[#849087]">{hint}</p>}
    </div>
  );
}
