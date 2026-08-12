export function getGreeting(name: string): string {
  const hour = new Date().getHours();
  let greet = 'Good Evening';
  if (hour < 12) greet = 'Good Morning';
  else if (hour < 17) greet = 'Good Afternoon';
  return `${greet}, ${name}`;
}

export function filterByAdvanced<
  T extends {
    age: number;
    height?: string;
    religion: string;
    caste: string;
    education: string;
    profession: string;
    salary?: string;
    city: string;
    state?: string;
    country?: string;
    language?: string;
    diet?: string;
    manglik?: boolean;
    divorcee?: boolean;
    nri?: boolean;
    distanceKm?: number;
  },
>(
  list: T[],
  filters: {
    ageMin: number;
    ageMax: number;
    height?: string;
    religion?: string;
    caste?: string;
    education?: string;
    profession?: string;
    salary?: string;
    city?: string;
    state?: string;
    country?: string;
    language?: string;
    diet?: string;
    manglik?: boolean | null;
    divorcee?: boolean | null;
    nri?: boolean | null;
    nearbyOnly?: boolean;
  },
): T[] {
  return list.filter((p) => {
    if (p.age < filters.ageMin || p.age > filters.ageMax) return false;
    if (filters.religion && p.religion !== filters.religion) return false;
    if (filters.caste && !p.caste.toLowerCase().includes(filters.caste.toLowerCase()))
      return false;
    if (
      filters.education &&
      !p.education.toLowerCase().includes(filters.education.toLowerCase())
    )
      return false;
    if (
      filters.profession &&
      !p.profession.toLowerCase().includes(filters.profession.toLowerCase())
    )
      return false;
    if (filters.city && !p.city.toLowerCase().includes(filters.city.toLowerCase()))
      return false;
    if (filters.state && p.state && !p.state.toLowerCase().includes(filters.state.toLowerCase()))
      return false;
    if (
      filters.country &&
      p.country &&
      !p.country.toLowerCase().includes(filters.country.toLowerCase())
    )
      return false;
    if (
      filters.language &&
      p.language &&
      !p.language.toLowerCase().includes(filters.language.toLowerCase())
    )
      return false;
    if (filters.diet && p.diet && p.diet !== filters.diet) return false;
    if (
      filters.height &&
      p.height &&
      !p.height.toLowerCase().includes(filters.height.toLowerCase())
    )
      return false;
    if (
      filters.salary &&
      p.salary &&
      !p.salary.toLowerCase().includes(filters.salary.toLowerCase())
    )
      return false;
    if (filters.manglik != null && p.manglik !== filters.manglik) return false;
    if (filters.divorcee != null && p.divorcee !== filters.divorcee) return false;
    if (filters.nri != null && p.nri !== filters.nri) return false;
    if (filters.nearbyOnly && (p.distanceKm ?? 999) > 50) return false;
    return true;
  });
}

export function calcProfileCompletion(user: {
  name?: string;
  email?: string;
  phone?: string;
  city?: string;
  profession?: string;
  education?: string;
  religion?: string;
  about?: string;
  age?: number | null;
  image?: number | null;
  imageUri?: string | null;
}): number {
  const checks = [
    Boolean(user.name?.trim()),
    Boolean(user.email?.trim()),
    Boolean(user.phone?.trim()),
    Boolean(user.city?.trim()),
    Boolean(user.profession?.trim()),
    Boolean(user.education?.trim()),
    Boolean(user.religion?.trim()),
    Boolean(user.about?.trim()),
    Boolean(user.age),
    Boolean(user.imageUri || user.image),
  ];
  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
}

export function answerAiQuery(
  query: string,
  profiles: { name: string; city: string; profession: string; distanceKm?: number; aiScores?: { overall: number }; verified: boolean; isPremium: boolean }[],
): string {
  const q = query.toLowerCase();
  if (q.includes('near')) {
    const near = profiles
      .filter((p) => (p.distanceKm ?? 100) <= 50)
      .sort((a, b) => (a.distanceKm ?? 99) - (b.distanceKm ?? 99));
    if (!near.length) return 'No nearby matches found within 50 km right now.';
    return `I found ${near.length} matches near you:\n${near
      .map((p) => `• ${p.name} — ${p.distanceKm} km away`)
      .join('\n')}`;
  }
  if (q.includes('delhi') || q.includes('software')) {
    const eng = profiles.filter((p) =>
      p.profession.toLowerCase().includes('software') ||
      p.profession.toLowerCase().includes('engineer') ||
      p.city.toLowerCase().includes('delhi'),
    );
    return eng.length
      ? `Suggested profiles:\n${eng.map((p) => `• ${p.name} — ${p.profession}, ${p.city}`).join('\n')}`
      : 'No Software Engineers in Delhi in your current pool. Try Indore / Bhopal engineers instead.';
  }
  if (q.includes('best') || q.includes('suggest')) {
    const best = [...profiles]
      .sort((a, b) => (b.aiScores?.overall ?? 0) - (a.aiScores?.overall ?? 0))
      .slice(0, 3);
    return `Top AI-recommended profiles for you:\n${best
      .map((p) => `• ${p.name} — ${p.aiScores?.overall ?? 85}% compatible`)
      .join('\n')}`;
  }
  if (q.includes('verified') || q.includes('doctor')) {
    const docs = profiles.filter(
      (p) =>
        p.verified &&
        (p.profession.toLowerCase().includes('doctor') || q.includes('verified')),
    );
    return docs.length
      ? `Here are verified matches:\n${docs
          .slice(0, 4)
          .map((p) => `• ${p.name} — ${p.profession}`)
          .join('\n')}`
      : 'No matching verified profiles found.';
  }
  if (q.includes('premium') || q.includes('bride')) {
    const prem = profiles.filter((p) => p.isPremium);
    return `Premium members:\n${prem.map((p) => `• ${p.name} — ${p.city}`).join('\n')}`;
  }
  return `I searched for "${query}". Try: "Find matches near me", "Suggest best profiles", or "Show verified doctors in Indore".`;
}
