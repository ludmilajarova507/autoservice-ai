export function GridBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <div
        className="bg-architectural-grid absolute inset-0 opacity-90"
        style={{
          maskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)",
          WebkitMaskImage:
            "radial-gradient(ellipse 75% 65% at 50% 35%, #000 35%, transparent 100%)",
        }}
      />
      <div
        className="absolute -top-32 right-[10%] h-[420px] w-[520px] rounded-full opacity-60 blur-[120px]"
        style={{
          background:
            "radial-gradient(circle, rgba(234, 88, 12, 0.14) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}
