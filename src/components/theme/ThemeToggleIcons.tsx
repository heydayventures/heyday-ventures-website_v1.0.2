/** Theme marks — dotted sun + moon traced from the reference artwork. */

const DOTS = 8;
const DOT_ORBIT = 8.35;
const DOT_R = 1.35;
const CORE_R = 4.35;

export function ThemeSunIcon({ className }: { className?: string }) {
  const dots = Array.from({ length: DOTS }, (_, i) => {
    const angle = ((i * 360) / DOTS - 90) * (Math.PI / 180);
    const cx = 12 + DOT_ORBIT * Math.cos(angle);
    const cy = 12 + DOT_ORBIT * Math.sin(angle);
    return (
      <circle
        key={i}
        className="theme-sun__dot"
        style={{ ["--dot-i" as string]: i }}
        cx={cx}
        cy={cy}
        r={DOT_R}
      />
    );
  });

  return (
    <svg
      className={className}
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden
    >
      <circle className="theme-sun__core" cx="12" cy="12" r={CORE_R} />
      <g className="theme-sun__dots">{dots}</g>
    </svg>
  );
}

/* Silhouette traced from the reference: crescent + two cloud waves, gaps intact. */
const MOON_PATH =
  "M31,1 30,2 29,2 28,2 27,3 26,3 25,3 24,4 23,4 22,5 21,6 20,7 19,7 18,8 18,9 17,10 16,11 15,12 15,13 14,14 14,15 13,16 13,17 13,18 13,19 12,20 12,21 12,22 12,23 12,24 12,25 13,25 14,25 15,24 16,24 17,24 18,24 19,25 20,25 21,25 22,26 23,26 24,27 25,27 26,26 27,26 28,26 29,25 30,25 31,26 32,26 33,26 34,27 35,28 36,29 36,30 37,31 37,32 37,33 37,34 37,35 38,35 39,35 40,35 41,35 42,35 43,36 44,36 45,36 46,37 47,38 48,38 49,39 50,40 50,41 51,42 52,41 53,40 53,39 54,38 55,37 56,36 56,35 57,34 57,33 57,32 58,31 58,30 58,29 57,28 56,28 55,29 54,29 53,28 52,28 51,28 50,28 49,28 48,27 47,27 46,26 45,25 44,24 43,23 42,22 41,21 41,20 40,19 40,18 39,17 39,16 39,15 39,14 39,13 39,12 39,11 39,10 40,9 40,8 40,7 41,6 42,5 42,4 42,3 42,2 41,2 40,2 39,1 38,1 37,1 36,1 35,1 34,1 33,1 32,1Z";

const CLOUD_A =
  "M15,29 14,30 13,30 12,31 11,31 10,32 9,32 8,32 7,32 6,31 5,31 4,30 3,30 2,31 1,32 1,33 2,34 3,35 4,35 5,36 6,36 7,36 8,36 9,36 10,36 11,36 12,36 13,35 14,35 15,34 16,34 17,34 18,34 19,35 20,35 21,36 22,36 23,36 24,36 25,36 26,36 27,36 28,36 29,35 30,35 31,34 32,33 32,32 31,31 30,30 29,30 28,31 27,31 26,32 25,32 24,32 23,32 22,31 21,31 20,30 19,30 18,29 17,29 16,29Z";

const CLOUD_B =
  "M20,40 19,41 18,41 17,42 16,42 15,43 14,43 13,42 12,42 11,42 10,42 9,43 9,44 9,45 10,46 11,46 12,47 13,47 14,47 15,47 16,47 17,47 18,46 19,46 20,45 21,45 22,45 23,45 24,45 25,45 26,46 27,46 28,47 29,47 30,47 31,47 32,47 33,47 34,46 35,46 36,45 37,45 38,45 39,45 40,45 41,45 42,46 43,46 44,46 45,46 46,45 46,44 46,43 45,42 44,41 43,41 42,41 41,40 40,40 39,40 38,40 37,40 36,40 35,41 34,41 33,42 32,42 31,43 30,43 29,42 28,42 27,41 26,41 25,40 24,40 23,40 22,40 21,40Z";

export function ThemeMoonIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="18"
      height="18"
      viewBox="-4 -5 68 59"
      fill="currentColor"
      aria-hidden
    >
      <path className="theme-moon__crescent" d={MOON_PATH} />
      <path className="theme-moon__cloud theme-moon__cloud--a" d={CLOUD_A} />
      <path className="theme-moon__cloud theme-moon__cloud--b" d={CLOUD_B} />
    </svg>
  );
}
