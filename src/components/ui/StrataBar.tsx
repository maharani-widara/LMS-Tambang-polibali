const strataLayers = ["bg-sand", "bg-clay", "bg-moss", "bg-coal"];

export function StrataBar({ value, height = 10 }: { value: number; height?: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div
      className="w-full overflow-hidden rounded-sm bg-line"
      style={{ height }}
    >
      <div
        className="flex h-full transition-all duration-500"
        style={{ width: `${clamped}%` }}
      >
        {strataLayers.map((color, i) => (
          <div key={i} className={color} style={{ flex: 1 }} />
        ))}
      </div>
    </div>
  );
}
