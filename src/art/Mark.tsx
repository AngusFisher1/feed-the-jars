/** The logo: the goblin looking over the rim of a jar. Drawn simply enough to read at 16px. */
export function Mark({ tile = false }: { tile?: boolean }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      width="64"
      height="64"
      aria-hidden="true"
    >
      {tile && <path d="M0 0H64V64H0Z" fill="#0e3b2c" />}
      <path d="M20 30C14 14 5 12 3 22C2 32 8 41 16 43Z" fill="#8bc34a" />
      <path d="M17 32C13 22 8 20 7 25C7 32 11 37 16 39Z" fill="#d98f73" />
      <path d="M44 29C49 11 59 8 62 18C62 25 60 32 56 36L52 33L52 40L46 43Z" fill="#5b9a4b" />
      <path d="M48 31C51 20 56 16 58 22C58 27 56 31 54 33L50 31L48 38Z" fill="#d98f73" />
      <path d="M13 48C11 22 19 11 33 11C47 11 53 24 51 48Z" fill="#8bc34a" />
      <path d="M42 14C49 18 52 30 51 48H42C46 36 46 24 42 14Z" fill="#5b9a4b" />
      <path
        d="M19 23Q22 17 28 15.6"
        fill="none"
        stroke="#b9de68"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <ellipse cx="24" cy="32" rx="8.4" ry="9" fill="#fffdf5" />
      <ellipse cx="42" cy="31" rx="6.4" ry="7.2" fill="#fffdf5" />
      <circle cx="26.4" cy="33.6" r="4.6" fill="#1b1b1b" />
      <circle cx="43.4" cy="32.4" r="3.6" fill="#1b1b1b" />
      <path d="M13 42H51V64H13Z" fill="#f2c94c" />
      <path d="M42 42H51V64H42Z" fill="#c9912f" />
      <path d="M8 41Q8 38 11 38H53Q56 38 56 41V46Q56 49 53 49H11Q8 49 8 46Z" fill="#f6f1e3" />
      <path d="M44 38H53Q56 38 56 41V46Q56 49 53 49H44Z" fill="#c3d4c9" />
      <path d="M13 55H22V60H13ZM30 55H38V60H30Z" fill="#fffdf5" />
    </svg>
  );
}
