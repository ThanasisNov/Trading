import { SEEDED_POSITIONS } from "@/lib/data/mock-data";
import type { Position } from "@/lib/domain/types";

export async function getOpenPositions(): Promise<Position[]> {
  return SEEDED_POSITIONS;
}
