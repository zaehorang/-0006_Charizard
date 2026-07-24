import type { IconName } from "../types";

export function Icon({ name }: { name: IconName }) {
  const common = {
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const
  };

  return (
    <svg className="icon" viewBox="0 0 48 48" aria-hidden="true">
      {name === "document" && (
        <>
          <path {...common} d="M14 6h14l8 8v28H14z" />
          <path {...common} d="M28 6v9h8M19 23h12M19 29h12M19 35h8" />
        </>
      )}
      {name === "growth" && (
        <>
          <path {...common} d="M8 39h32M12 35l9-10 7 5 10-15" />
          <path {...common} d="M31 15h7v7" />
        </>
      )}
      {name === "people" && (
        <>
          <circle {...common} cx="18" cy="17" r="6" />
          <circle {...common} cx="33" cy="20" r="5" />
          <path {...common} d="M7 39c1-8 5-12 11-12s10 4 11 12M27 30c2-2 4-3 7-3 5 0 8 4 8 10" />
        </>
      )}
      {name === "search" && (
        <>
          <circle {...common} cx="21" cy="21" r="12" />
          <path {...common} d="m30 30 11 11M16 17h10M16 22h7" />
        </>
      )}
      {name === "shield" && (
        <>
          <path {...common} d="M24 5 39 11v11c0 10-6 17-15 21C15 39 9 32 9 22V11z" />
          <path {...common} d="m17 24 5 5 10-11" />
        </>
      )}
      {name === "spark" && (
        <>
          <path {...common} d="m24 5 3 12 11 3-11 3-3 12-3-12-11-3 11-3z" />
          <path {...common} d="m38 30 1.5 6 5.5 1.5-5.5 1.5-1.5 6-1.5-6-5.5-1.5 5.5-1.5z" />
        </>
      )}
      {name === "target" && (
        <>
          <circle {...common} cx="24" cy="24" r="17" />
          <circle {...common} cx="24" cy="24" r="10" />
          <circle {...common} cx="24" cy="24" r="3" />
          <path {...common} d="m27 21 13-13M34 8h6v6" />
        </>
      )}
    </svg>
  );
}
