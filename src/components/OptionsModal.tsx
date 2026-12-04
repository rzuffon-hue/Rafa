import { useState } from 'react';
import {
  Crown,
  Disc,
  Fish,
  Flame,
  Lock,
  Orbit,
  Palette,
  Play,
  Plus,
  Puzzle,
  RotateCcw,
  Shield,
  ShieldPlus,
  Sliders,
  Snowflake,
  Sparkles,
  Swords,
  Volume2,
  X,
  Zap,
} from 'lucide-react';
import {
  ChestLootState,
  MAX_PERMANENT_UPGRADE_RANK,
  PERMANENT_UPGRADE_IDS,
  isChestCosmeticUnlocked,
} from '../game/chestLoot';
import {
  FISH_PROFILE_MAX_LEVEL,
  FISH_SKILL_IDS,
  FISH_SKILL_MAX_RANKS,
  FishProfileState,
  FishSkillId,
  getTotalSpentSkillPoints,
  getXpToNextProfileLevel,
} from '../game/fishProfile';
import { getTranslations } from '../game/i18n';
import { StageProgressionState } from '../game/progression';
import { PUZZLE_5X5_TOTAL_PIECES, PuzzleAlbumId, PuzzleProgress } from '../game/puzzle';
import {
  ShopState,
  isHolidayHatId,
  isHolidayHatUnlocked,
  isHolidayOutfitId,
  isHolidayOutfitUnlocked,
} from '../game/shop';
import { soundEngine } from '../game/sound';
import { ALL_FISH_SPECIES, getSpeciesUnlockInfo } from '../game/speciesUnlock';
import {
  FISH_COLOR_PALETTES,
  FishAppearance,
  FishColorId,
  FishHatId,
  FishOutfitId,
  FishPatternId,
  GameOptions,
  Language,
  ParticleQuality,
} from '../game/types';
import { FishPreviewCanvas, MiniFishAvatar } from './FishPreviewCanvas';

interface OptionsModalProps {
  options: GameOptions;
  fishProfile: FishProfileState;
  puzzleProgress: PuzzleProgress;
  puzzle5x5Progress: PuzzleProgress;
  chestLoot: ChestLootState;
  progression: StageProgressionState;
  shop: ShopState;
  initialTab?: 'fish' | 'audio';
  onChange: (next: GameOptions) => void;
  onSpendSkillPoint: (skillId: FishSkillId) => void;
  onResetFishSkills: () => void;
  onOpenPuzzle: (album?: PuzzleAlbumId) => void;
  onReplayIntroTutorial: () => void;
  onClose: () => void;
}

const COLOR_IDS: FishColorId[] = [
  'coral',
  'aqua',
  'royal',
  'sakura',
  'emerald',
  'obsidian',
];
const CHEST_COLOR_ITEMS: { id: FishColorId; cosmeticId: 'color_golden' | 'color_prism' }[] = [
  { id: 'golden', cosmeticId: 'color_golden' },
  { id: 'prism', cosmeticId: 'color_prism' },
];
const PATTERN_IDS: FishPatternId[] = ['stripes', 'spots', 'gradient', 'scales'];
const OUTFIT_IDS: FishOutfitId[] = [
  'none',
  'cape',
  'armor',
  'tuxedo',
  'diver',
  'royal_robe',
  'santa_suit',
  'elf_tunic',
  'winter_scarf',
];
const HAT_IDS: FishHatId[] = [
  'none',
  'crown',
  'pirate',
  'helmet',
  'shades',
  'halo',
  'trident_crown',
  'santa_hat',
  'reindeer_antlers',
  'snowman_tophat',
];

export function OptionsModal({
  options,
  fishProfile,
  puzzleProgress,
  puzzle5x5Progress,
  chestLoot,
  progression,
  shop,
  initialTab = 'fish',
  onChange,
  onSpendSkillPoint,
  onResetFishSkills,
  onOpenPuzzle,
  onReplayIntroTutorial,
  onClose,
}: OptionsModalProps) {
  const [activeTab, setActiveTab] = useState<'fish' | 'audio'>(initialTab);
  const t = getTranslations(options.language);
  const activeSpecies = options.fish.species ?? 'guardian';
  const xpNeeded = getXpToNextProfileLevel(fishProfile.level);
  const isMaxLevel = fishProfile.level >= FISH_PROFILE_MAX_LEVEL;
  const xpPercent = isMaxLevel
    ? 100
    : Math.max(0, Math.min(100, Math.round((fishProfile.xp / Math.max(1, xpNeeded)) * 100)));
  const totalSpentPoints = getTotalSpentSkillPoints(fishProfile);

  const update = (patch: Partial<GameOptions>) => {
    onChange({ ...options, ...patch });
  };

  const updateFish = (patch: Partial<FishAppearance>) => {
    soundEngine.playUiClick();
    onChange({
      ...options,
      fish: {
        ...options.fish,
        ...patch,
      },
    });
  };

  const handleTestSound = () => {
    soundEngine.applyOptions({
      muted: false,
      sfxVolume: Math.max(0.25, options.sfxVolume),
      ambienceVolume: options.ambienceVolume,
    });
    soundEngine.startAmbience();
    soundEngine.playLevelUp();
    if (options.muted) {
      update({ muted: false });
    }
  };

  const handleTestMultikill = () => {
    soundEngine.applyOptions({
      muted: false,
      sfxVolume: Math.max(0.25, options.sfxVolume),
      ambienceVolume: options.ambienceVolume,
    });
    soundEngine.playMultikill(5, 'Monster Kill!');
    if (options.muted) {
      update({ muted: false });
    }
  };

  const particleChoices: { id: ParticleQuality; label: string }[] = [
    { id: 'low', label: t.low },
    { id: 'medium', label: t.medium },
    { id: 'high', label: t.high },
  ];

  const langChoices: { id: Language; label: string }[] = [
    { id: 'pl', label: 'Polski' },
    { id: 'en', label: 'English' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-[#03263d]/55 backdrop-blur-[3px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="options-heading"
    >
      <div className="flex min-h-full items-center justify-center p-3 sm:p-4">
        <div className="comic-panel comic-joy-bg relative w-full max-w-xl overflow-hidden rounded-3xl p-4 sm:p-6">
          <div className="comic-halftone-light pointer-events-none absolute inset-0 opacity-60" />

          <div className="relative z-10">
            {/* Joyful Comic Header */}
            <div className="flex items-center justify-between gap-3 border-b-[3px] border-[#020617] pb-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="comic-caption -rotate-2 rounded-lg bg-[#fde047] px-2.5 py-0.5 font-display text-[11px] font-black uppercase text-slate-950 shrink-0">
                  STUDIO
                </span>
                <h2
                  id="options-heading"
                  className="comic-title-ink font-display text-xl sm:text-2xl font-black italic text-[#fef08a] truncate"
                >
                  {t.optionsTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                aria-label={t.done}
                className="comic-btn flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400 text-slate-950 cursor-pointer shrink-0"
              >
                <X className="h-4 w-4 stroke-[3]" />
              </button>
            </div>

            {/* Cheerful Comic Segmented Tabs */}
            <div className="mt-3.5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveTab('fish');
                }}
                className={`comic-btn flex h-10 items-center justify-center gap-1.5 rounded-xl font-display text-xs sm:text-sm font-black uppercase cursor-pointer whitespace-nowrap ${
                  activeTab === 'fish'
                    ? 'bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#fbbf24] text-slate-950'
                    : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
                }`}
              >
                <Palette className="h-4 w-4 shrink-0" />
                {t.tabFish}
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  setActiveTab('audio');
                }}
                className={`comic-btn flex h-10 items-center justify-center gap-1.5 rounded-xl font-display text-xs sm:text-sm font-black uppercase cursor-pointer whitespace-nowrap ${
                  activeTab === 'audio'
                    ? 'bg-gradient-to-r from-[#4ade80] via-[#34d399] to-[#2dd4bf] text-slate-950'
                    : 'bg-[#fffdf0] text-slate-900 hover:bg-emerald-100'
                }`}
              >
                <Sliders className="h-4 w-4 shrink-0" />
                {t.tabAudioGame}
              </button>
            </div>

            {activeTab === 'fish' ? (
              <div className="mt-4 space-y-3.5">
                {/* Live Fish Preview & Player Nickname (Cream Speech Card) */}
                <div className="comic-speech flex flex-col sm:flex-row items-center gap-3.5 rounded-2xl p-3">
                  <div className="shrink-0">
                    <FishPreviewCanvas appearance={options.fish} />
                  </div>

                  <div className="w-full space-y-2">
                    <label
                      htmlFor="player-name-input"
                      className="block font-display text-xs font-black uppercase tracking-wide text-sky-800"
                    >
                      {t.playerNameLabel}
                    </label>
                    <input
                      id="player-name-input"
                      type="text"
                      maxLength={18}
                      value={options.playerName}
                      placeholder={t.playerNamePlaceholder}
                      onChange={(e) => update({ playerName: e.target.value })}
                      className="comic-caption h-10 w-full rounded-xl bg-white px-3 font-display text-sm font-black text-slate-950 placeholder:text-slate-400 focus:outline-none"
                    />
                    <p className="text-[11px] font-black text-slate-700">
                      {t.fishSpecies[activeSpecies].name} ·{' '}
                      {t.fishColors[options.fish.bodyColor]} ·{' '}
                      {t.fishOutfits[options.fish.outfit]} ·{' '}
                      {t.fishHats[options.fish.hat]}
                    </p>
                  </div>
                </div>

                {/* Persistent Fish Profile Level & Skill Tree (Replaces random in-game upgrades!) */}
                <div className="comic-speech-yellow rounded-2xl p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="comic-caption -rotate-2 rounded-lg bg-[#0284c7] px-2 py-0.5 font-display text-xs font-black text-white shrink-0">
                        LVL {fishProfile.level}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-xs sm:text-sm font-black uppercase text-slate-950 leading-tight truncate">
                          {t.profileLevelTitle}
                        </p>
                        <p className="text-[10px] font-bold text-slate-800 leading-snug">
                          {t.profileLevelSub}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        className={`comic-caption rounded-lg px-2 py-0.5 font-mono-tabular text-[11px] font-black text-slate-950 whitespace-nowrap ${
                          fishProfile.skillPoints > 0
                            ? 'animate-comic-burst bg-[#4ade80]'
                            : 'bg-[#fffdf0]'
                        }`}
                      >
                        {t.profileSkillPointsTag(fishProfile.skillPoints)}
                      </span>
                      {totalSpentPoints > 0 && (
                        <button
                          type="button"
                          onClick={onResetFishSkills}
                          title={t.profileResetSkillsBtn}
                          className="comic-btn inline-flex h-7 items-center gap-1 rounded-lg bg-rose-300 px-2 text-[10px] font-black text-slate-950 hover:bg-rose-400 cursor-pointer whitespace-nowrap"
                        >
                          <RotateCcw className="h-3 w-3 shrink-0" />
                          <span className="hidden sm:inline">{t.profileResetSkillsBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Slow Profile XP Progress Bar */}
                  <div>
                    <div className="flex items-center justify-between text-[10px] font-black text-slate-900">
                      <span>
                        {t.level} {fishProfile.level}/{FISH_PROFILE_MAX_LEVEL}
                      </span>
                      <span className="font-mono-tabular text-sky-900">
                        {isMaxLevel
                          ? t.profileMaxLevelTag
                          : `${fishProfile.xp.toLocaleString()} / ${xpNeeded.toLocaleString()} XP (${xpPercent}%)`}
                      </span>
                    </div>
                    <div className="mt-1 h-2.5 w-full overflow-hidden rounded-full border-2 border-[#020617] bg-slate-900">
                      <div
                        className="h-full bg-gradient-to-r from-[#38bdf8] via-[#4ade80] to-[#fde047] transition-all duration-200"
                        style={{ width: `${xpPercent}%` }}
                      />
                    </div>
                  </div>

                  {/* 5 Permanent Fish Skills (All classic in-game upgrades!) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {FISH_SKILL_IDS.map((skillId) => {
                      const rank = fishProfile.skills[skillId];
                      const maxRank = FISH_SKILL_MAX_RANKS[skillId];
                      const isMaxed = rank >= maxRank;
                      const canUpgrade = fishProfile.skillPoints > 0 && !isMaxed;
                      const copy = t.profileSkills[skillId];
                      const IconComp =
                        skillId === 'rapid'
                          ? Zap
                          : skillId === 'multistream'
                          ? Sparkles
                          : skillId === 'shell'
                          ? Disc
                          : skillId === 'whirlpool'
                          ? Orbit
                          : ShieldPlus;

                      return (
                        <div
                          key={skillId}
                          className={`flex items-center justify-between gap-2 rounded-xl border-2 border-[#020617] px-2.5 py-2 ${
                            skillId === 'repair' ? 'sm:col-span-2' : ''
                          } ${rank > 0 ? 'bg-[#dcfce7]' : 'bg-[#fffdf0]'}`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <IconComp className="h-3.5 w-3.5 shrink-0 text-sky-700" />
                              <span className="font-display text-xs font-black text-slate-950 truncate">
                                {copy.title}
                              </span>
                              <span className="font-mono-tabular text-[10px] font-black text-emerald-800 shrink-0">
                                {rank}/{maxRank}
                              </span>
                            </div>
                            <p className="mt-0.5 text-[10px] font-bold text-slate-700 leading-tight">
                              {rank > 0 ? copy.effect(rank) : copy.desc}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={!canUpgrade}
                            onClick={() => canUpgrade && onSpendSkillPoint(skillId)}
                            className={`comic-btn inline-flex h-8 shrink-0 items-center justify-center gap-0.5 rounded-lg px-2.5 font-display text-xs font-black whitespace-nowrap ${
                              isMaxed
                                ? 'bg-amber-300 text-slate-950 cursor-default'
                                : canUpgrade
                                ? 'bg-[#4ade80] text-slate-950 hover:bg-emerald-300 cursor-pointer'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            {isMaxed ? (
                              'MAX'
                            ) : (
                              <>
                                <Plus className="h-3.5 w-3.5 stroke-[3]" />1
                              </>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Unlockable Comic Fish Species (Strictly Locked at Start!) */}
                <div className="comic-speech rounded-2xl p-3">
                  <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                    {t.fishSpeciesLabel}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {ALL_FISH_SPECIES.map((spId) => {
                      const unlock = getSpeciesUnlockInfo(spId, progression);
                      const active = activeSpecies === spId;
                      return (
                        <button
                          key={spId}
                          type="button"
                          disabled={!unlock.unlocked}
                          onClick={() => unlock.unlocked && updateFish({ species: spId })}
                          className={`comic-btn flex items-center gap-2 rounded-xl p-2 text-left ${
                            active
                              ? 'bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#fbbf24] text-slate-950 cursor-pointer'
                              : unlock.unlocked
                              ? 'bg-sky-100 text-slate-950 hover:bg-sky-200 cursor-pointer'
                              : 'bg-slate-200 text-slate-700 opacity-90 cursor-not-allowed'
                          }`}
                        >
                          <div className={unlock.unlocked ? '' : 'grayscale opacity-60'}>
                            <MiniFishAvatar
                              appearance={{
                                ...options.fish,
                                species: spId,
                              }}
                              width={50}
                              height={32}
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-display text-xs font-black truncate">
                                {t.fishSpecies[spId].name}
                              </span>
                              {!unlock.unlocked && (
                                <Lock className="h-3.5 w-3.5 shrink-0 text-rose-600" />
                              )}
                            </div>
                            {unlock.unlocked ? (
                              <p
                                className={`text-[10px] font-black truncate ${
                                  active ? 'text-slate-950' : 'text-emerald-700'
                                }`}
                              >
                                {active ? '★ AKTYWNA' : '✓ ODBLOKOWANA'}
                              </p>
                            ) : (
                              <>
                                <p className="text-[10px] font-black text-rose-700 leading-tight truncate">
                                  {t.fishSpecies[spId].unlockHint}
                                </p>
                                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full border border-[#020617] bg-slate-300">
                                  <div
                                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500"
                                    style={{
                                      width: `${Math.round(unlock.progressRatio * 100)}%`,
                                    }}
                                  />
                                </div>
                              </>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scale Color Palette + Secret Puzzle & Chest Skins */}
                <div className="comic-speech rounded-2xl p-3 space-y-2.5">
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.fishColorLabel}
                    </p>
                    <div className="mt-2 grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                      {COLOR_IDS.map((colorId) => {
                        const pal = FISH_COLOR_PALETTES[colorId];
                        const active = options.fish.bodyColor === colorId;
                        return (
                          <button
                            key={colorId}
                            type="button"
                            onClick={() => updateFish({ bodyColor: colorId })}
                            className={`comic-btn flex h-9 items-center justify-center gap-1.5 rounded-lg px-2 text-[11px] font-black cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#fde047] text-slate-950'
                                : 'bg-white text-slate-900 hover:bg-sky-100'
                            }`}
                          >
                            <span
                              className="h-3.5 w-3.5 rounded-full shrink-0 border-2 border-[#020617]"
                              style={{ backgroundColor: pal.swatch }}
                            />
                            <span className="truncate">{t.fishColors[colorId]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 1% Rare Boss-Chest Exclusive Scale Colors */}
                  <div className="grid grid-cols-2 gap-1.5">
                    {CHEST_COLOR_ITEMS.map(({ id, cosmeticId }) => {
                      const unlocked = isChestCosmeticUnlocked(chestLoot, cosmeticId);
                      const active = options.fish.bodyColor === id;
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => unlocked && updateFish({ bodyColor: id })}
                          title={
                            unlocked
                              ? t.chestCosmeticNames[cosmeticId].desc
                              : t.chestExclusiveLockHint
                          }
                          className={`comic-btn flex h-9 items-center justify-between gap-1.5 rounded-lg px-2.5 text-[11px] font-black ${
                            active
                              ? 'bg-[#fde047] text-slate-950 cursor-pointer'
                              : unlocked
                              ? 'bg-amber-100 text-slate-950 hover:bg-amber-200 cursor-pointer'
                              : 'bg-slate-200 text-slate-600 cursor-not-allowed opacity-85'
                          }`}
                        >
                          <span className="flex items-center gap-1.5 min-w-0">
                            <span
                              className="h-3.5 w-3.5 rounded-full shrink-0 border-2 border-[#020617]"
                              style={{
                                background:
                                  id === 'prism'
                                    ? 'linear-gradient(135deg, #a855f7, #ec4899, #facc15, #38bdf8)'
                                    : 'linear-gradient(135deg, #fef08a, #f59e0b, #92400e)',
                              }}
                            />
                            <span className="truncate">{t.fishColors[id]}</span>
                          </span>
                          {unlocked ? (
                            <Crown className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-black text-rose-700 shrink-0">
                              <Lock className="h-2.5 w-2.5" />
                              1%
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Secret Cartoon Puzzle Skins (10×10 Dory & 5×5 Nemo Clownfish) */}
                  <div className="space-y-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        if (puzzleProgress.skinUnlocked) {
                          updateFish({ bodyColor: 'dory' });
                        } else {
                          soundEngine.playUiClick();
                          onOpenPuzzle('dory10x10');
                        }
                      }}
                      className={`comic-btn flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                        options.fish.bodyColor === 'dory'
                          ? 'bg-sky-300 text-slate-950'
                          : puzzleProgress.skinUnlocked
                          ? 'bg-sky-100 text-slate-950 hover:bg-sky-200'
                          : 'bg-slate-100 text-slate-900 hover:bg-sky-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-4 w-4 rounded-full shrink-0 border-2 border-[#020617]"
                          style={{
                            background:
                              'linear-gradient(135deg, #2563eb 55%, #0f172a 55%, #0f172a 72%, #facc15 72%)',
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-black truncate flex items-center gap-1.5">
                            {t.fishColors.dory}
                            {puzzleProgress.skinUnlocked ? (
                              <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            ) : (
                              <Lock className="h-3 w-3 text-slate-500 shrink-0" />
                            )}
                          </p>
                          <p className="text-[11px] font-bold text-slate-700 truncate">
                            {puzzleProgress.skinUnlocked
                              ? t.specialSkinUnlocked
                              : t.specialSkinLocked(puzzleProgress.unlockedPieces.length)}
                          </p>
                        </div>
                      </div>

                      <span className="comic-caption inline-flex items-center gap-1 rounded-md bg-[#fde047] px-2 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                        <Puzzle className="h-3 w-3 shrink-0" />
                        {puzzleProgress.unlockedPieces.length}/100
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        if (puzzle5x5Progress.skinUnlocked) {
                          updateFish({ bodyColor: 'clownfish' });
                        } else {
                          soundEngine.playUiClick();
                          onOpenPuzzle('doryFriends5x5');
                        }
                      }}
                      className={`comic-btn flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-xs cursor-pointer ${
                        options.fish.bodyColor === 'clownfish'
                          ? 'bg-orange-300 text-slate-950'
                          : puzzle5x5Progress.skinUnlocked
                          ? 'bg-orange-100 text-slate-950 hover:bg-orange-200'
                          : 'bg-slate-100 text-slate-900 hover:bg-orange-50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-4 w-4 rounded-full shrink-0 border-2 border-[#020617]"
                          style={{
                            background:
                              'linear-gradient(135deg, #f97316 42%, #0f172a 42%, #ffffff 52%, #ffffff 68%, #0f172a 68%, #ea580c 78%)',
                          }}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-black truncate flex items-center gap-1.5">
                            {t.fishColors.clownfish}
                            {puzzle5x5Progress.skinUnlocked ? (
                              <Sparkles className="h-3.5 w-3.5 text-amber-600 shrink-0" />
                            ) : (
                              <Lock className="h-3 w-3 text-slate-500 shrink-0" />
                            )}
                          </p>
                          <p className="text-[11px] font-bold text-slate-700 truncate">
                            {puzzle5x5Progress.skinUnlocked
                              ? t.specialSkin5x5Unlocked
                              : t.specialSkin5x5Locked(
                                  puzzle5x5Progress.unlockedPieces.length
                                )}
                          </p>
                        </div>
                      </div>

                      <span className="comic-caption inline-flex items-center gap-1 rounded-md bg-orange-300 px-2 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                        <Puzzle className="h-3 w-3 shrink-0" />
                        {puzzle5x5Progress.unlockedPieces.length}/{PUZZLE_5X5_TOTAL_PIECES}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Pattern, Outfit & Hat Card */}
                <div className="comic-speech rounded-2xl p-3 space-y-3">
                  {/* Body Pattern */}
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.fishPatternLabel}
                    </p>
                    <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                      {PATTERN_IDS.map((patId) => {
                        const active = options.fish.pattern === patId;
                        return (
                          <button
                            key={patId}
                            type="button"
                            onClick={() => updateFish({ pattern: patId })}
                            className={`comic-btn h-8 rounded-lg text-xs font-black cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#38bdf8] text-slate-950'
                                : 'bg-white text-slate-900 hover:bg-sky-100'
                            }`}
                          >
                            {t.fishPatterns[patId]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Outfit / Armor */}
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.fishOutfitLabel}
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                      {OUTFIT_IDS.map((outfitId) => {
                        const isChestExclusive = outfitId === 'royal_robe';
                        const isHoliday = isHolidayOutfitId(outfitId);
                        const unlocked = isChestExclusive
                          ? isChestCosmeticUnlocked(chestLoot, 'outfit_royal_robe')
                          : isHoliday
                          ? isHolidayOutfitUnlocked(shop, outfitId)
                          : true;
                        const active = options.fish.outfit === outfitId;
                        const lockHint =
                          isChestExclusive && !unlocked
                            ? t.chestExclusiveLockHint
                            : isHoliday && !unlocked
                            ? options.language === 'pl'
                              ? 'Kup w Sklepie Świątecznym (Śnieżynki z Lodowej Jazdy)'
                              : 'Buy in Holiday Shop (Snowflakes from Ice Ride)'
                            : undefined;
                        return (
                          <button
                            key={outfitId}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => unlocked && updateFish({ outfit: outfitId })}
                            title={lockHint}
                            className={`comic-btn flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-xs font-black whitespace-nowrap ${
                              active
                                ? 'bg-[#fde047] text-slate-950 cursor-pointer'
                                : unlocked
                                ? isHoliday
                                  ? 'bg-sky-50 text-slate-900 hover:bg-sky-100 cursor-pointer'
                                  : 'bg-white text-slate-900 hover:bg-amber-100 cursor-pointer'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed opacity-80'
                            }`}
                          >
                            <span className="truncate">{t.fishOutfits[outfitId]}</span>
                            {isChestExclusive &&
                              (unlocked ? (
                                <Crown className="h-3 w-3 shrink-0 text-amber-600" />
                              ) : (
                                <Lock className="h-2.5 w-2.5 shrink-0" />
                              ))}
                            {isHoliday &&
                              (unlocked ? (
                                <Snowflake className="h-3 w-3 shrink-0 text-sky-600" />
                              ) : (
                                <Lock className="h-2.5 w-2.5 shrink-0" />
                              ))}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Hat / Accessory */}
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.fishHatLabel}
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                      {HAT_IDS.map((hatId) => {
                        const isChestExclusive = hatId === 'trident_crown';
                        const isHoliday = isHolidayHatId(hatId);
                        const unlocked = isChestExclusive
                          ? isChestCosmeticUnlocked(chestLoot, 'hat_trident_crown')
                          : isHoliday
                          ? isHolidayHatUnlocked(shop, hatId)
                          : true;
                        const active = options.fish.hat === hatId;
                        const lockHint =
                          isChestExclusive && !unlocked
                            ? t.chestExclusiveLockHint
                            : isHoliday && !unlocked
                            ? options.language === 'pl'
                              ? 'Kup w Sklepie Świątecznym (Śnieżynki z Lodowej Jazdy)'
                              : 'Buy in Holiday Shop (Snowflakes from Ice Ride)'
                            : undefined;
                        return (
                          <button
                            key={hatId}
                            type="button"
                            disabled={!unlocked}
                            onClick={() => unlocked && updateFish({ hat: hatId })}
                            title={lockHint}
                            className={`comic-btn flex h-8 items-center justify-center gap-1 rounded-lg px-2 text-xs font-black whitespace-nowrap ${
                              active
                                ? 'bg-[#4ade80] text-slate-950 cursor-pointer'
                                : unlocked
                                ? isHoliday
                                  ? 'bg-sky-50 text-slate-900 hover:bg-sky-100 cursor-pointer'
                                  : 'bg-white text-slate-900 hover:bg-emerald-100 cursor-pointer'
                                : 'bg-slate-200 text-slate-500 cursor-not-allowed opacity-80'
                            }`}
                          >
                            <span className="truncate">{t.fishHats[hatId]}</span>
                            {isChestExclusive &&
                              (unlocked ? (
                                <Crown className="h-3 w-3 shrink-0 text-amber-600" />
                              ) : (
                                <Lock className="h-2.5 w-2.5 shrink-0" />
                              ))}
                            {isHoliday &&
                              (unlocked ? (
                                <Snowflake className="h-3 w-3 shrink-0 text-sky-600" />
                              ) : (
                                <Lock className="h-2.5 w-2.5 shrink-0" />
                              ))}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Permanent Combat Upgrades won from Boss Chests (3% drop) — Includes Wingman Drone Fish! */}
                <div className="comic-speech-yellow rounded-2xl p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-display text-xs font-black uppercase text-slate-950">
                      {t.permanentUpgradesTitle}
                    </p>
                    <span className="comic-caption rounded bg-[#4ade80] px-1.5 py-0.5 font-mono-tabular text-[10px] font-black text-slate-950">
                      3% DROP
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] font-bold text-slate-800">
                    {t.permanentUpgradesSubtitle}
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {PERMANENT_UPGRADE_IDS.map((upId) => {
                      const rank = chestLoot.permanentUpgrades[upId];
                      const IconComp =
                        upId === 'damage'
                          ? Swords
                          : upId === 'fireRate'
                          ? Zap
                          : upId === 'fortressHp'
                          ? Shield
                          : upId === 'droneFish'
                          ? Fish
                          : Sparkles;
                      const isDrone = upId === 'droneFish';
                      return (
                        <div
                          key={upId}
                          className={`rounded-xl border-2 border-[#020617] px-2.5 py-1.5 ${
                            isDrone ? 'col-span-2' : ''
                          } ${rank > 0 ? 'bg-[#bbf7d0]' : 'bg-[#fffdf0]'}`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px] font-black">
                            <span className="flex items-center gap-1.5 text-slate-950 truncate">
                              <IconComp className="h-3.5 w-3.5 shrink-0 text-sky-700" />
                              <span className="truncate">
                                {t.permanentUpgrades[upId].title}
                              </span>
                            </span>
                            <span className="font-mono-tabular text-[10px] text-emerald-800 shrink-0">
                              {rank}/{MAX_PERMANENT_UPGRADE_RANK}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[10px] font-bold text-slate-700 truncate">
                            {rank > 0
                              ? t.permanentUpgrades[upId].effect(rank)
                              : t.permanentUpgrades[upId].perRank}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-3.5">
                {/* SFX & Announcer Volume */}
                <div className="comic-speech rounded-2xl p-3.5 space-y-3.5">
                  <div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <label htmlFor="sfx-slider" className="font-display font-black text-slate-950">
                        {t.sfxVolume}
                      </label>
                      <span className="font-mono-tabular font-black text-amber-700">
                        {Math.round(options.sfxVolume * 100)}%
                      </span>
                    </div>
                    <input
                      id="sfx-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(options.sfxVolume * 100)}
                      onChange={(e) =>
                        update({ sfxVolume: Number(e.target.value) / 100, muted: false })
                      }
                      className="mt-1.5 h-2.5 w-full cursor-pointer appearance-none rounded-lg border-2 border-[#020617] bg-sky-200 accent-amber-500"
                    />
                  </div>

                  {/* Ocean Ambience Volume */}
                  <div>
                    <div className="flex items-center justify-between text-xs sm:text-sm">
                      <label
                        htmlFor="ambience-slider"
                        className="font-display font-black text-slate-950"
                      >
                        {t.ambienceVolume}
                      </label>
                      <span className="font-mono-tabular font-black text-sky-700">
                        {Math.round(options.ambienceVolume * 100)}%
                      </span>
                    </div>
                    <input
                      id="ambience-slider"
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(options.ambienceVolume * 100)}
                      onChange={(e) =>
                        update({
                          ambienceVolume: Number(e.target.value) / 100,
                          muted: false,
                        })
                      }
                      className="mt-1.5 h-2.5 w-full cursor-pointer appearance-none rounded-lg border-2 border-[#020617] bg-sky-200 accent-sky-600"
                    />
                  </div>

                  {/* Mute & Test Buttons */}
                  <div className="grid grid-cols-3 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => update({ muted: !options.muted })}
                      className={`comic-btn h-9 px-2 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap ${
                        options.muted
                          ? 'bg-rose-400 text-slate-950'
                          : 'bg-slate-200 text-slate-950 hover:bg-slate-300'
                      }`}
                    >
                      {t.muteAll}: {options.muted ? t.on : t.off}
                    </button>

                    <button
                      type="button"
                      onClick={handleTestSound}
                      className="comic-btn flex h-9 items-center justify-center gap-1 rounded-xl bg-[#38bdf8] px-2 text-xs font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <Volume2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t.testSound}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleTestMultikill}
                      className="comic-btn flex h-9 items-center justify-center gap-1 rounded-xl bg-[#fde047] px-2 text-xs font-black text-slate-950 cursor-pointer whitespace-nowrap"
                    >
                      <Flame className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{t.testMultikill}</span>
                    </button>
                  </div>
                </div>

                {/* Gameplay & Graphics Controls */}
                <div className="comic-speech rounded-2xl p-3.5 space-y-3">
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.particleDensity}
                    </p>
                    <div className="mt-1.5 grid grid-cols-3 gap-2">
                      {particleChoices.map((choice) => {
                        const active = options.particleQuality === choice.id;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              update({ particleQuality: choice.id });
                            }}
                            className={`comic-btn h-9 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#38bdf8] text-slate-950'
                                : 'bg-white text-slate-900 hover:bg-sky-100'
                            }`}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Screen Shake & Auto-Fire */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        update({ screenShake: !options.screenShake });
                      }}
                      className={`comic-btn h-9 rounded-xl px-3 text-xs font-black cursor-pointer whitespace-nowrap ${
                        options.screenShake
                          ? 'bg-[#4ade80] text-slate-950'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {t.screenShake}: {options.screenShake ? t.on : t.off}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playUiClick();
                        update({ autoFire: !options.autoFire });
                      }}
                      className={`comic-btn h-9 rounded-xl px-3 text-xs font-black cursor-pointer whitespace-nowrap ${
                        options.autoFire
                          ? 'bg-[#4ade80] text-slate-950'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {t.autoFire}: {options.autoFire ? t.on : t.off}
                    </button>
                  </div>

                  {/* Language */}
                  <div>
                    <p className="font-display text-xs font-black uppercase tracking-wide text-slate-900">
                      {t.languageLabel}
                    </p>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {langChoices.map((choice) => {
                        const active = options.language === choice.id;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            onClick={() => {
                              soundEngine.playUiClick();
                              update({ language: choice.id });
                            }}
                            className={`comic-btn h-9 rounded-xl text-xs font-black cursor-pointer whitespace-nowrap ${
                              active
                                ? 'bg-[#fde047] text-slate-950'
                                : 'bg-white text-slate-900 hover:bg-amber-100'
                            }`}
                          >
                            {choice.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Replay Taken Comic Intro & Turbo Dolphin Mini-Tutorial */}
                <div className="comic-speech-yellow rounded-2xl p-3">
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <MiniFishAvatar
                        appearance={{
                          species: 'dolphin',
                          bodyColor: 'aqua',
                          pattern: 'stripes',
                          outfit: 'cape',
                          hat: 'shades',
                        }}
                        width={52}
                        height={34}
                      />
                      <div className="min-w-0">
                        <p className="font-display text-xs sm:text-sm font-black text-slate-950 leading-tight">
                          {t.replayTutorialLabel}
                        </p>
                        <p className="mt-0.5 text-[11px] font-bold text-slate-800 leading-snug">
                          {t.replayTutorialHint}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        soundEngine.playDolphinCheer();
                        onReplayIntroTutorial();
                      }}
                      className="comic-btn inline-flex h-10 w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl bg-[#4ade80] px-3.5 font-display text-xs font-black text-slate-950 hover:bg-emerald-300 cursor-pointer shrink-0 whitespace-nowrap"
                    >
                      <Play className="h-3.5 w-3.5 fill-slate-950 shrink-0" />
                      {t.replayTutorialBtn}
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-4">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onClose();
                }}
                className="comic-btn h-11 w-full rounded-xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#4ade80] font-display text-sm sm:text-base font-black uppercase text-slate-950 cursor-pointer whitespace-nowrap"
              >
                {t.done}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
