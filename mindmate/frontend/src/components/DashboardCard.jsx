export default function DashboardCard({
  title,
  subtitle,
  action,
  children,
  className = '',
  tone = 'white',
}) {
  const tones = {
    white: 'bg-white border-[#E3ECE6]',
    mist: 'bg-[#EEF3EE] border-[#D7E4DA]',
    lavender: 'bg-[#EAE5F4]/65 border-[#D8CEF0]',
    beige: 'bg-[#F2EBDD]/75 border-[#E6DAC2]',
    serenity: 'bg-[#E5EFF5]/75 border-[#CCE0EC]',
  };

  return (
    <section
      className={`rounded-3xl border p-6 shadow-card transition-all duration-200 hover:shadow-soft ${
        tones[tone] || tones.white
      } ${className}`}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-3 mb-4">
          <div>
            {title && <h2 className="font-heading text-lg font-semibold text-[#303B35]">{title}</h2>}
            {subtitle && <p className="mt-0.5 text-xs text-[#849087]">{subtitle}</p>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
