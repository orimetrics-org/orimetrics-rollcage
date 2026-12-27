import React from "react";

interface TypeIllustrationProps {
  label: string;
}

// Each roof starts at the bonnet and ends at the rear lamp.
const profiles = {
  suv: {
    roof: "L119 19Q127 13 141 13H256L265 16 261 20 273 40 278 44V51",
    glass: "M96 44 124 23Q129 19 142 19H244L254 40Z",
    tail: 278,
  },
  sedan: {
    roof: "Q119 28 145 27C190 25 203 30 240 47L280 51 284 55",
    glass: "M97 49Q120 33 148 32C182 30 196 34 223 47Z",
    tail: 284,
  },
  hatchback: {
    roof: "Q114 25 142 23T224 23L238 25 234 29 251 47 258 55",
    glass: "M97 49Q120 29 145 28T216 28L226 42Z",
    tail: 258,
  },
  crossover: {
    roof: "Q118 20 144 18T230 19L253 24 248 27 268 48 273 55",
    glass: "M96 49Q122 24 146 23T226 24L244 41Z",
    tail: 273,
  },
  coupe: {
    roof: "C125 29 164 26 199 35L250 49 278 52 281 55",
    glass: "M99 49Q158 23 214 46Z",
    tail: 281,
  },
  wagon: {
    roof: "Q120 23 145 22H238L256 24 252 28 275 47 282 55",
    glass: "M97 49Q123 27 147 27H239L255 44Z",
    tail: 282,
  },
  pickup: {
    roof: "L111 17Q116 11 126 11H189L196 42H287V52",
    glass: "M96 44 116 20Q121 17 128 17H182L186 42Z",
    tail: 287,
  },
  van: {
    roof: "L113 12Q118 7 126 7H266Q277 7 278 20L281 50",
    glass: "M93 44 118 14H262L265 42Z",
    tail: 281,
  },
};

const ink = "var(--color-inverse)";
const steel = "var(--color-inverse-border)";
const chrome = "var(--color-highlight)";
const light = "var(--color-background)";

const wheel = (
  <g fill={ink}>
    <path d="M-24 3a24 24 0 0 1 48 0Z" />
    <circle r="20" stroke={steel} />
    <circle r="14" stroke={chrome} strokeWidth="1.5" />
    <path d="M0-14 2-3 13-7 4 0 13 7 2 3 0 14-2 3-13 7-4 0-13-7-2-3Z" fill={chrome} />
    <path d="M0-13V13M11-6-11 6M-11-6 11 6" stroke={steel} />
    <circle r="3" stroke={light} />
  </g>
);

const TypeIllustration: React.FC<TypeIllustrationProps> = ({ label }) => {
  const id = React.useId();
  const key = label
    .normalize("NFD")
    .toLowerCase()
    .replace(/[\p{M}\s-]/gu, "");
  const profile = Object.hasOwn(profiles, key) ? profiles[key as keyof typeof profiles] : null;
  const tail = profile?.tail ?? 0;
  const rear = key === "hatchback" ? 214 : 228;
  const raised = key === "suv" || key === "van" || key === "pickup";
  const coupe = key === "coupe";
  const glass = `${id}-glass`;
  return (
    <svg viewBox="0 0 300 108" aria-hidden="true" focusable="false" strokeLinejoin="round">
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={chrome} />
          <stop offset=".25" stopColor={steel} />
          <stop offset=".47" stopColor={light} />
          <stop offset=".61" stopColor={chrome} />
          <stop offset=".84" stopColor={steel} />
          <stop offset=".96" stopColor={chrome} />
        </linearGradient>
        {profile && (
          <clipPath id={glass}>
            <path d={profile.glass} />
          </clipPath>
        )}
      </defs>
      <ellipse cx="150" cy="102" rx={profile ? 142 : 76} ry="5" fill={ink} opacity=".16" />
      {profile ? (
        <g transform={`translate(${(282 - tail) / 2} 0)`}>
          {key === "suv" && (
            <path d="M130 15 145 9H229L248 15" stroke={steel} strokeWidth="3" fill="none" />
          )}
          <path
            d={`M18 81V${raised ? "59Q20 48 86 45" : "65Q21 54 86 50"}${profile.roof}V69l3 4-3 10-25 6H40L17 86Z`}
            fill={`url(#${id})`}
            stroke={steel}
            strokeWidth="1.5"
          />
          <path d={profile.glass} fill={ink} stroke={chrome} strokeWidth="2" />
          <g clipPath={`url(#${glass})`}>
            <path d="M86 25 275 9V23L99 48Z" fill={steel} />
            <path d="M114 50 210 14H231L129 50ZM178 52 247 17H262V31Z" fill={light} opacity=".1" />
            <path
              d={coupe ? "M169 28H173L184 50H177Z" : "M149 8H154L159 50H150ZM203 8H208L217 48H209Z"}
              fill={ink}
            />
          </g>
          <path d="M96 82 211 63 191 79Z" fill={chrome} opacity=".7" />
          <path d={`M93 87H${rear - 25}`} stroke={ink} strokeWidth={raised ? 5 : 2} />
          <path d="M20 74H36L30 84H17Z" fill={ink} />
          {key === "pickup" && <path d="M196 42V78M199 43H287" stroke={steel} strokeWidth="2" />}
          <g transform={raised ? "translate(0 -5)" : undefined}>
            <path d={`M22 62Q43 56 93 57T${tail} 51Q168 65 22 62`} fill={light} />
            <path
              d={
                coupe
                  ? "M101 50Q94 66 101 84M180 48L172 84"
                  : "M101 50Q94 66 101 84M155 48L153 84M202 47V66"
              }
              stroke={steel}
              fill="none"
              opacity=".45"
            />
            <path d={coupe ? "M156 55h14" : "M134 55h12m32-1h12"} stroke={ink} strokeWidth="2" />
            <path d="M18 65 55 58 42 66H18Z" fill={ink} />
            <path d="M22 64 45 61 37 64Z" fill={light} />
            <path d={`M${tail} 54l-38 1 14 6 24 1Z`} fill={ink} />
            <path d={`M${tail} 56l-26 1 15 1h11Z`} fill={light} />
            <path d="M102 48q-2-8 12-6l4 4-6 3H99Z" fill={ink} stroke={chrome} />
          </g>
          <g transform="translate(68 84)">{wheel}</g>
          <g transform={`translate(${rear} 84)`}>{wheel}</g>
        </g>
      ) : (
        <g fill={ink}>
          <path d="M91 79h18v21H91Zm100 0h18v21h-18ZM102 46 78 42 81 50H102ZM198 46 222 42 219 50H198Z" />
          <path
            d="M88 91V60L99 49 111 21Q150 14 189 21L201 49 212 60V91Z"
            fill={`url(#${id})`}
            stroke={steel}
            strokeWidth="2"
          />
          <path d="M105 47 115 25Q150 20 185 25L195 47ZM93 59 125 65 116 70 93 66ZM207 59 175 65 184 70 207 66ZM109 87 122 74H178L191 87Z" />
          <path d="M108 45 116 26Q150 21 169 24ZM114 85 122 77H178L186 85Z" fill={steel} />
          <path d="M96 62 116 66 96 65ZM204 62 184 66 204 65Z" fill={light} />
        </g>
      )}
    </svg>
  );
};

export default TypeIllustration;
