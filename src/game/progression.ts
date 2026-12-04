import { FishSpeciesId, StageNumber } from './types';

const PROGRESSION_STORAGE_KEY = 'coral_bastion_progression_v1';

export interface StageProgressionState {
  maxUnlockedStage: StageNumber;
  clearedStages: StageNumber[];
}

export interface StageClearResult {
  state: StageProgressionState;
  newlyUnlockedStage: StageNumber | null;
  newlyUnlockedSpecies: FishSpeciesId | null;
}

export const SPECIES_REQUIRED_STAGE: Record<FishSpeciesId, StageNumber | null> = {
  guardian: null,
  carp: 1,
  catfish: 3,
  dolphin: 6,
};

function isValidStageNumber(val: unknown): val is StageNumber {
  return typeof val === 'number' && Number.isInteger(val) && val >= 1 && val <= 10;
}

export function createInitialProgression(): StageProgressionState {
  return {
    maxUnlockedStage: 1,
    clearedStages: [],
  };
}

export function loadProgression(): StageProgressionState {
  try {
    const raw = window.localStorage.getItem(PROGRESSION_STORAGE_KEY);
    if (!raw) return createInitialProgression();
    const parsed = JSON.parse(raw) as Partial<StageProgressionState>;
    const clearedSet = new Set<StageNumber>();
    if (Array.isArray(parsed.clearedStages)) {
      for (const s of parsed.clearedStages) {
        if (isValidStageNumber(s)) clearedSet.add(s);
      }
    }
    const clearedStages = Array.from(clearedSet).sort((a, b) => a - b);
    // Recompute sequential unlock strictly from cleared stages (1 is always unlocked)
    let sequentialMax: number = 1;
    for (let st = 1; st <= 9; st++) {
      if (clearedSet.has(st as StageNumber)) {
        sequentialMax = Math.max(sequentialMax, st + 1);
      }
    }
    const storedMax = isValidStageNumber(parsed.maxUnlockedStage)
      ? parsed.maxUnlockedStage
      : 1;
    const maxUnlockedStage = Math.min(
      10,
      Math.max(1, Math.min(storedMax, sequentialMax))
    ) as StageNumber;

    return {
      maxUnlockedStage,
      clearedStages,
    };
  } catch {
    return createInitialProgression();
  }
}

export function saveProgression(state: StageProgressionState): void {
  try {
    window.localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}

export function isStageUnlocked(
  progression: StageProgressionState,
  stage: StageNumber
): boolean {
  return stage <= progression.maxUnlockedStage;
}

export function isStageCleared(
  progression: StageProgressionState,
  stage: StageNumber
): boolean {
  return progression.clearedStages.includes(stage);
}

export function recordStageClear(
  prev: StageProgressionState,
  stage: StageNumber
): StageClearResult {
  const alreadyCleared = prev.clearedStages.includes(stage);
  const clearedSet = new Set<StageNumber>(prev.clearedStages);
  clearedSet.add(stage);
  const clearedStages = Array.from(clearedSet).sort((a, b) => a - b);

  const candidateMax = Math.min(
    10,
    Math.max(prev.maxUnlockedStage, stage + 1)
  ) as StageNumber;

  const newlyUnlockedStage: StageNumber | null =
    candidateMax > prev.maxUnlockedStage ? candidateMax : null;

  let newlyUnlockedSpecies: FishSpeciesId | null = null;
  if (!alreadyCleared) {
    if (stage === 1) newlyUnlockedSpecies = 'carp';
    else if (stage === 3) newlyUnlockedSpecies = 'catfish';
    else if (stage === 6) newlyUnlockedSpecies = 'dolphin';
  }

  const state: StageProgressionState = {
    maxUnlockedStage: candidateMax,
    clearedStages,
  };
  saveProgression(state);

  return {
    state,
    newlyUnlockedStage,
    newlyUnlockedSpecies,
  };
}
