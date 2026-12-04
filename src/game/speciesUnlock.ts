import {
  SPECIES_REQUIRED_STAGE,
  StageProgressionState,
  isStageCleared,
} from './progression';
import { FishSpeciesId, StageNumber } from './types';

export const ALL_FISH_SPECIES: FishSpeciesId[] = [
  'guardian',
  'carp',
  'catfish',
  'dolphin',
];

export interface SpeciesUnlockInfo {
  id: FishSpeciesId;
  unlocked: boolean;
  requiredStage: StageNumber | null;
  progressRatio: number;
  current: number;
  target: number;
}

export function isSpeciesUnlocked(
  species: FishSpeciesId,
  progression: StageProgressionState
): boolean {
  const req = SPECIES_REQUIRED_STAGE[species];
  if (req === null) return true;
  return isStageCleared(progression, req);
}

export function getSpeciesUnlockInfo(
  species: FishSpeciesId,
  progression: StageProgressionState
): SpeciesUnlockInfo {
  const req = SPECIES_REQUIRED_STAGE[species];
  if (req === null) {
    return {
      id: species,
      unlocked: true,
      requiredStage: null,
      progressRatio: 1,
      current: 1,
      target: 1,
    };
  }

  const unlocked = isStageCleared(progression, req);
  const highestClearedBeforeOrAt = progression.clearedStages.filter(
    (s) => s <= req
  ).length;
  const current = unlocked ? req : Math.min(req - 1, highestClearedBeforeOrAt);

  return {
    id: species,
    unlocked,
    requiredStage: req,
    progressRatio: unlocked ? 1 : Math.min(1, current / req),
    current,
    target: req,
  };
}
