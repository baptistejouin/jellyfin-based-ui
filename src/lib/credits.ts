import type { CrewGroup } from '../domain/media';

export function primaryCredit(crew: CrewGroup[], limit?: number) {
  for (const [role, label] of [
    ['Director', 'Directed by'],
    ['Creator', 'Created by'],
  ] as const) {
    const people = crew.find((group) => group.role === role)?.people;
    if (people?.length) return { label, people: people.slice(0, limit) };
  }
  return undefined;
}
