export default function LoadingSpinner({ label = 'Loading...', size = 'md' }) {
  const sizes = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  };

  return (
    <div className="flex flex-col items-center justify-center gap-3 py-6" role="status" aria-live="polite">
      <div
        className={`${sizes[size] || sizes.md} animate-spin rounded-full border-[#C7DACD] border-t-[#426B55]`}
      />
      {label && <span className="text-xs font-medium text-[#849087]">{label}</span>}
    </div>
  );
}
