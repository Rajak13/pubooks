import { ReactNode } from "react";

interface BookOrbitRibbonProps {
  children: ReactNode;
  topText?: string;
  bottomText?: string;
}

function RingRow({ text, radius }: { text: string; radius: number }) {
  const chars = Array.from(text);
  const step = 360 / chars.length;

  return (
    <div className="relative h-5 w-full" style={{ transformStyle: "preserve-3d" }}>
      {chars.map((char, idx) => (
        <span
          key={`${idx}-${char}`}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -ml-1.5 -mt-2.5 inline-block w-3 text-center font-sans text-xs font-extrabold uppercase tracking-tight text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] sm:text-sm"
          style={{
            transform: `rotateY(${idx * step}deg) translateZ(${radius}px)`,
            backfaceVisibility: "visible",
          }}
        >
          {char === " " ? "\u00A0" : char}
        </span>
      ))}
    </div>
  );
}

export default function BookOrbitRibbon({
  children,
  topText = "LATEST REVIEW • LATEST REVIEW • LATEST REVIEW • ",
  bottomText = "THE PUBOOKS CHOICE • THE PUBOOKS CHOICE • ",
}: BookOrbitRibbonProps) {
  return (
    <div
      className="relative flex items-center justify-center py-2"
      style={{ perspective: "900px" }}
    >
      <div
        className="relative flex items-center justify-center"
        style={{ transformStyle: "preserve-3d" }}
      >
        {/* Book cover sits on the Z=0 plane */}
        <div style={{ transform: "translateZ(0px)" }}>{children}</div>

        {/* 3D rotating text ribbon orbiting in front of & behind the cover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
          style={{ transformStyle: "preserve-3d" }}
        >
          <div className="book-orbit-ring flex w-full flex-col items-center justify-center gap-0.5">
            <RingRow text={topText} radius={122} />
            <RingRow text={bottomText} radius={122} />
          </div>
        </div>
      </div>
    </div>
  );
}
