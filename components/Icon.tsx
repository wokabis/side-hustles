const P = { fill: "none", stroke: "#1d2a4a", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export default function Icon({ name, className = "" }: { name: string; className?: string }) {
  const c = { viewBox: "0 0 64 56", className, "aria-hidden": true as const, ...P };
  switch (name) {
    case "laptop": return (<svg {...c}><rect x="10" y="6" width="44" height="30" rx="3" fill="#fff" /><path d="M4 42h56l-4 8H8z" fill="#cfd8e3" /><circle cx="32" cy="21" r="6" stroke="#f58a2d" /><path d="M32 12v3M32 27v3M23 21h3M38 21h3" stroke="#f58a2d" /></svg>);
    case "cart": return (<svg {...c}><path d="M4 8h8l7 28h28l7-20H16" fill="#fff" /><circle cx="24" cy="46" r="4" fill="#fff" /><circle cx="44" cy="46" r="4" fill="#fff" /><circle cx="40" cy="14" r="9" fill="#4aa3d8" /><path d="M31 14h18M40 5c-5 5-5 13 0 18M40 5c5 5 5 13 0 18" /></svg>);
    case "book": return (<svg {...c}><path d="M8 20c8-3 16-3 24 2 8-5 16-5 24-2v28c-8-3-16-3-24 2-8-5-16-5-24-2z" fill="#fff" /><path d="M32 22v28M14 18c0-12 8-14 18-14s18 2 18 14" /><rect x="10" y="14" width="6" height="10" rx="3" fill="#f58a2d" /><rect x="48" y="14" width="6" height="10" rx="3" fill="#f58a2d" /></svg>);
    case "camera": return (<svg {...c}><rect x="4" y="14" width="56" height="36" rx="6" fill="#f59a63" /><path d="M20 14l4-8h16l4 8" /><circle cx="32" cy="32" r="13" fill="#fff" /><path d="M28 25l11 7-11 7z" fill="#e8603c" /></svg>);
    case "bone": return (<svg {...c}><path d="M20 6c-8 0-6 12 2 12h20c8 0 10-12 2-12-3 0-5 2-6 4H26c-1-2-3-4-6-4z" transform="translate(0 14) rotate(-20 32 20)" fill="#fff" /><path d="M10 12c8 10 14 4 14-4" stroke="#e8603c" /></svg>);
    case "car": return (<svg {...c}><rect x="34" y="4" width="22" height="22" fill="#e9c58f" /><path d="M4 40c0-6 4-8 8-8l8-10h20l8 10c5 0 8 3 8 8v4H4z" fill="#f08a5d" /><path d="M22 24h18l5 8H16z" fill="#8cc4e8" /><circle cx="18" cy="46" r="6" fill="#fff" /><circle cx="46" cy="46" r="6" fill="#fff" /></svg>);
    default: return (<svg {...c}><circle cx="32" cy="28" r="18" fill="#fff" /><path d="M32 18v20M24 28h16" /></svg>);
  }
}
