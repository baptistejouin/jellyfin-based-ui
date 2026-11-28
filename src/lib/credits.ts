import type { CrewGroup } from '../domain/media';

export function primaryCredit(crew: CrewGroup[], limit?: number) {
  for (const [role, label] of [
    ['Director', 'Directed by'],
    ['Creator', 'Created by'],
  ] as const) {
    const names = crew.find((group) => group.role === role)?.people.map((person) => person.name);
    if (names?.length) return { label, names: names.slice(0, limit) };
  }
  return undefined;
}
