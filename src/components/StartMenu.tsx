import { useState } from 'react';
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Gift,
  Hammer,
  Lock,
  Palette,
  Play,
  Puzzle,
  Settings,
  Shield,
  ShoppingBag,
  Snowflake,
  Sparkles,
  Swords,
  Trophy,
  Zap,
} from 'lucide-react';
import { ACHIEVEMENTS_TOTAL } from '../game/achievements';
import {
  BaseState,
  PIXAR_MODELS,
  computeBaseSummary,
  getStageBaseRequirement,
} from '../game/base';
import { FishProfileState } from '../game/fishProfile';
import { getTranslations } from '../game/i18n';
import {
  StageProgressionState,
  isStageCleared,
  isStageUnlocked,
} from '../game/progression';
import {
  PUZZLE_5X5_TOTAL_PIECES,
  PUZZLE_TOTAL_PIECES,
  PuzzleAlbumId,
} from '../game/puzzle';
import { ShopState } from '../game/shop';
import { soundEngine } from '../game/sound';
import { GameOptions, StageNumber } from '../game/types';
import { BaseHubTab } from './BaseHubModal';
import { FishPreviewCanvas } from './FishPreviewCanvas';
import { GoldCoinIcon, PearlIcon, ShellIcon, SilverCoinIcon } from './ShopModal';

interface StartMenuProps {
  options: GameOptions;
  fishProfile: FishProfileState;
  progression: StageProgressionState;
  shop: ShopState;
  base: BaseState;
  bestScore: number;
  puzzleCount: number;
  puzzle5x5Count: number;
  achievementCount: number;
  hasUnseenAchievement: boolean;
  onPlayStage: (stage: StageNumber) => void;
  onPlayFreeRoam: () => void;
  onPlayEndlessWaves: () => void;
  onPlayWinterEvent: () => void;
  onOpenHolidayShop: () => void;
  onOpenBase: (tab?: BaseHubTab) => void;
  onOpenTutorial: () => void;
  onOpenShop: () => void;
  onOpenPuzzle: (album?: PuzzleAlbumId) => void;
  onOpenAchievements: () => void;
  onOpenCustomize: () => void;
  onOpenRanking: () => void;
  onOpenOptions: () => void;
}

const PIXAR_ART = {
  cover: '/src/assets/images/pixar_cover_hero_1796124238570.jpg',
  stage1: '/src/assets/images/pixar_stage1_fortress_1796124239693.jpg',
  stage2: '/src/assets/images/pixar_stage2_shipwreck_1796124243291.jpg',
  stage3: '/src/assets/images/pixar_stage3_volcano_1796124241931.jpg',
  stage4: '/src/assets/images/pixar_stage4_kelp_1796124242011.jpg',
};

/**
 * 2026 Disney/Pixar Theatrical 3D CGI Underwater Start Menu.
 * Features sunlit volumetric ocean art, translucent pearl-glass surfaces,
 * live Silver/Gold Shop access, sequential 1 -> 10 stage unlocking, and Free-Roam Map.
 */
export function StartMenu({
  options,
  fishProfile,
  progression,
  shop,
  base,
  bestScore,
  puzzleCount,
  puzzle5x5Count,
  achievementCount,
  hasUnseenAchievement,
  onPlayStage,
  onPlayFreeRoam,
  onPlayEndlessWaves,
  onPlayWinterEvent,
  onOpenHolidayShop,
  onOpenBase,
  onOpenTutorial,
  onOpenShop,
  onOpenPuzzle,
  onOpenAchievements,
  onOpenCustomize,
  onOpenRanking,
  onOpenOptions,
}: StartMenuProps) {
  const t = getTranslations(options.language);
  const [campaign, setCampaign] = useState<'classic' | 'dory' | 'chase'>('classic');
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const isPl = options.language === 'pl';
  const baseSummary = computeBaseSummary(base);

  const markFailed = (key: string) => {
    setFailedImages((prev) => ({ ...prev, [key]: true }));
  };

  const activeAlbum: PuzzleAlbumId =
    campaign === 'classic' ? 'dory10x10' : 'doryFriends5x5';

  const stageCards: {
    stage: StageNumber;
    imgKey: keyof typeof PIXAR_ART;
    imgClass?: string;
    title: string;
    sub: string;
    badgeBg: string;
    subColor: string;
    fallbackBg: string;
    isChase?: boolean;
    isHybridFinal?: boolean;
  }[] =
    campaign === 'classic'
      ? [
          {
            stage: 1,
            imgKey: 'stage1',
            title: t.stages[1].shortTitle,
            sub: t.stage1Sub,
            badgeBg: 'bg-gradient-to-r from-emerald-300 to-teal-300',
            subColor: 'text-cyan-100',
            fallbackBg: 'from-sky-500 to-cyan-700',
          },
          {
            stage: 2,
            imgKey: 'stage2',
            title: t.stages[2].shortTitle,
            sub: t.stage2Sub,
            badgeBg: 'bg-gradient-to-r from-teal-300 to-cyan-300',
            subColor: 'text-teal-100',
            fallbackBg: 'from-teal-600 to-sky-900',
          },
          {
            stage: 3,
            imgKey: 'stage3',
            title: t.stages[3].shortTitle,
            sub: t.stage3Sub,
            badgeBg: 'bg-gradient-to-r from-amber-300 to-orange-400',
            subColor: 'text-amber-100',
            fallbackBg: 'from-orange-700 to-slate-900',
          },
        ]
      : campaign === 'dory'
      ? [
          {
            stage: 4,
            imgKey: 'stage4',
            title: t.stages[4].shortTitle,
            sub: t.stage4Sub,
            badgeBg: 'bg-gradient-to-r from-emerald-300 to-lime-300',
            subColor: 'text-emerald-100',
            fallbackBg: 'from-emerald-600 to-sky-900',
          },
          {
            stage: 5,
            imgKey: 'stage1',
            imgClass: 'object-top saturate-125 hue-rotate-[-12deg] brightness-105',
            title: t.stages[5].shortTitle,
            sub: t.stage5Sub,
            badgeBg: 'bg-gradient-to-r from-amber-200 to-yellow-400',
            subColor: 'text-amber-100',
            fallbackBg: 'from-sky-600 to-blue-900',
          },
          {
            stage: 6,
            imgKey: 'stage2',
            imgClass: 'object-right saturate-125 hue-rotate-[22deg] brightness-110',
            title: t.stages[6].shortTitle,
            sub: t.stage6Sub,
            badgeBg: 'bg-gradient-to-r from-sky-300 to-cyan-300',
            subColor: 'text-cyan-100',
            fallbackBg: 'from-cyan-600 to-blue-950',
          },
        ]
      : [
          {
            stage: 7,
            imgKey: 'stage4',
            imgClass: 'object-top saturate-150 hue-rotate-[32deg] brightness-110',
            title: t.stages[7].shortTitle,
            sub: t.stage7Sub,
            badgeBg: 'bg-gradient-to-r from-cyan-300 to-sky-400',
            subColor: 'text-cyan-100',
            fallbackBg: 'from-sky-500 to-blue-900',
            isChase: true,
          },
          {
            stage: 8,
            imgKey: 'stage2',
            imgClass: 'object-left contrast-110 saturate-125',
            title: t.stages[8].shortTitle,
            sub: t.stage8Sub,
            badgeBg: 'bg-gradient-to-r from-amber-300 to-orange-400',
            subColor: 'text-orange-100',
            fallbackBg: 'from-teal-700 to-slate-900',
            isChase: true,
          },
          {
            stage: 9,
            imgKey: 'stage3',
            imgClass: 'object-bottom saturate-140 brightness-110',
            title: t.stages[9].shortTitle,
            sub: t.stage9Sub,
            badgeBg: 'bg-gradient-to-r from-rose-300 to-orange-400',
            subColor: 'text-rose-100',
            fallbackBg: 'from-rose-700 to-slate-900',
            isChase: true,
          },
          {
            stage: 10,
            imgKey: 'cover',
            imgClass: 'object-right saturate-125 contrast-110',
            title: t.stages[10].shortTitle,
            sub: t.stage10Sub,
            badgeBg: 'bg-gradient-to-r from-[#fde047] via-[#fb923c] to-[#f43f5e]',
            subColor: 'text-cyan-100',
            fallbackBg: 'from-indigo-900 via-fuchsia-900 to-slate-950',
            isHybridFinal: true,
          },
        ];

  const unlockedInActiveCampaign = stageCards
    .map((c) => c.stage)
    .filter((st) => isStageUnlocked(progression, st));
  const primaryPlayStage: StageNumber =
    unlockedInActiveCampaign.length > 0
      ? unlockedInActiveCampaign[unlockedInActiveCampaign.length - 1]
      : progression.maxUnlockedStage;

  const doryCampaignUnlocked = isStageUnlocked(progression, 4);
  const chaseCampaignUnlocked = isStageUnlocked(progression, 7);

  return (
    <div className="comic-joy-bg absolute inset-0 z-30 flex items-start md:items-center justify-center overflow-y-auto md:overflow-hidden p-2 sm:p-4 safe-bottom">
      <div className="comic-halftone-light pointer-events-none fixed inset-0 opacity-65" />

      {/* Mobile-First Comic Book Page Spread */}
      <div className="relative z-10 flex w-full max-w-5xl md:h-full md:max-h-[720px] flex-col gap-2 sm:gap-2.5 pb-3 md:pb-0">
        {/* TOP COMIC ROW: Splash Cover + Hero & Shop/Action Dock */}
        <div className="grid md:min-h-0 md:flex-[1.35] grid-cols-12 gap-2 sm:gap-3">
          {/* PANEL 1: MAIN PIXAR 2026 HERO SPLASH COVER */}
          <div className="comic-panel relative col-span-12 md:col-span-8 flex min-h-[165px] sm:min-h-[210px] md:min-h-0 flex-col justify-between overflow-hidden rounded-3xl bg-[#06355a]">
            {!failedImages.cover ? (
              <img
                src={PIXAR_ART.cover}
                alt={t.title}
                referrerPolicy="no-referrer"
                onError={() => markFailed('cover')}
                className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
              />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-sky-400 via-cyan-500 to-blue-700" />
            )}

            <div className="pointer-events-none absolute inset-0 comic-halftone opacity-55" />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#031c36]/90 via-[#052c4e]/25 to-[#38bdf8]/10" />

            {/* Top Pixar Cinema Status Strip */}
            <div className="relative z-10 flex items-start justify-between gap-2 p-2.5 sm:p-4">
              <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                <div className="comic-caption inline-block rounded-xl bg-gradient-to-r from-amber-200 to-amber-300 px-2.5 py-1 text-[10px] sm:text-xs font-extrabold tracking-wide text-slate-950 truncate max-w-full">
                  {isPl
                    ? `ETAP ${progression.maxUnlockedStage}/10`
                    : `STAGE ${progression.maxUnlockedStage}/10`}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    soundEngine.playUiClick();
                    onOpenTutorial();
                  }}
                  className="comic-btn inline-flex items-center gap-1 rounded-md bg-[#bae6fd] px-2 py-0.5 sm:py-1 text-[10px] sm:text-xs font-black text-slate-950 hover:bg-sky-300 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <BookOpen className="h-3 w-3 shrink-0" />
                  <span>{t.tutorialQuickBtn}</span>
                </button>
                {shop.armedBoosts.length > 0 && (
                  <span className="animate-comic-burst comic-caption inline-flex items-center gap-1 rounded-md bg-[#4ade80] px-2 py-0.5 text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                    <Sparkles className="h-3 w-3 shrink-0" />
                    +{shop.armedBoosts.length} {isPl ? 'MOC' : 'BOOST'}
                  </span>
                )}
              </div>

              <div className="comic-caption inline-block rounded-xl bg-white/90 px-2.5 py-1 font-mono-tabular text-[10px] sm:text-[11px] font-extrabold text-slate-900 backdrop-blur-md shrink-0 whitespace-nowrap">
                {t.bestScore}: {bestScore.toLocaleString()}
              </div>
            </div>

            {/* Bottom Splash Lockup — Responsive Non-Clipping Button Grid */}
            <div className="relative z-10 flex flex-col gap-2 p-2.5 sm:p-4">
              <div className="min-w-0">
                <h1
                  className="comic-title-ink font-display text-2xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#fef3c7] leading-none"
                  style={{ textWrap: 'balance' }}
                >
                  {t.title}
                </h1>
                <p className="mt-1 hidden sm:line-clamp-2 max-w-md text-xs sm:text-[13px] font-bold leading-snug text-white drop-shadow-[0_2px_3px_rgba(2,6,23,0.95)]">
                  {t.description}
                </p>
              </div>

              <div className="grid w-full grid-cols-2 sm:flex sm:flex-wrap items-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => onPlayStage(primaryPlayStage)}
                  className="comic-btn col-span-2 sm:col-span-1 inline-flex h-10 sm:h-11 items-center justify-center gap-1.5 sm:gap-2 rounded-xl bg-gradient-to-b from-[#fef08a] via-[#fde047] to-[#facc15] px-3.5 sm:px-5 font-display text-sm sm:text-base font-black tracking-wide text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <Play className="h-4 w-4 sm:h-5 sm:w-5 fill-slate-950 shrink-0" />
                  {isPl
                    ? primaryPlayStage === 10
                      ? 'Finał 10!'
                      : primaryPlayStage >= 7
                      ? `Pościg ${primaryPlayStage}!`
                      : `Graj Etap ${primaryPlayStage}!`
                    : primaryPlayStage === 10
                    ? 'Finale 10!'
                    : primaryPlayStage >= 7
                    ? `Chase ${primaryPlayStage}!`
                    : `Play Stage ${primaryPlayStage}!`}
                </button>

                <button
                  type="button"
                  onClick={onPlayEndlessWaves}
                  title={
                    isPl
                      ? 'Obrona Bazy: Nieskończone Fale wrogów i bossów — wytrzymaj jak najdłużej do rankingu!'
                      : 'Base Defense: Endless Waves of enemies and bosses — survive as long as possible for the leaderboard!'
                  }
                  className="comic-btn inline-flex h-10 sm:h-11 min-w-0 items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#fb7185] via-[#f97316] to-[#ea580c] px-2.5 sm:px-3.5 font-display text-[11px] sm:text-sm font-black tracking-wide text-white drop-shadow-[0_1px_2px_rgba(2,6,23,0.65)] cursor-pointer whitespace-nowrap"
                >
                  <Swords className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="truncate">{isPl ? 'Nieskończone Fale' : 'Endless Waves'}</span>
                </button>

                <button
                  type="button"
                  onClick={onPlayFreeRoam}
                  title={t.freeRoamSubtitle}
                  className="comic-btn inline-flex h-10 sm:h-11 min-w-0 items-center justify-center gap-1 rounded-xl bg-gradient-to-b from-[#6ee7b7] via-[#34d399] to-[#10b981] px-2.5 sm:px-3.5 font-display text-[11px] sm:text-sm font-black tracking-wide text-slate-950 cursor-pointer whitespace-nowrap"
                >
                  <Compass className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0" />
                  <span className="truncate">{t.freeRoamBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Full-width stacked cards on narrow mobile (zero truncation!), 4-col side dock on desktop */}
          <div className="col-span-12 md:col-span-4 grid grid-cols-12 md:grid-cols-1 md:grid-rows-[minmax(0,1fr)_auto] gap-2 sm:gap-2.5 md:min-h-0">
            {/* PANEL 2: PIXAR 2026 HERO DOSSIER (Clickable -> Fish Personalization) */}
            <button
              type="button"
              onClick={onOpenCustomize}
              className="comic-panel group relative col-span-12 sm:col-span-5 md:col-span-1 flex flex-row sm:flex-col items-center justify-between gap-2 overflow-hidden rounded-2xl bg-gradient-to-br from-[#0284c7] via-[#0369a1] to-[#082f49] px-3 py-2 sm:p-2.5 text-left transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer"
            >
              <img
                src={PIXAR_MODELS.heroFish}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-30 transition-transform duration-500 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#042442]/40 via-transparent to-[#031930]/80" />

              <div className="relative z-10 flex sm:w-full flex-col sm:flex-row items-start sm:items-center justify-between gap-1 shrink-0">
                <span className="comic-caption -rotate-1 rounded bg-[#fffdf0] px-1.5 py-0.5 text-[10px] font-black text-slate-950 whitespace-nowrap">
                  LVL {fishProfile.level}
                </span>
                {fishProfile.skillPoints > 0 ? (
                  <span className="animate-comic-burst comic-caption inline-flex items-center gap-0.5 rounded bg-[#4ade80] px-1.5 py-0.5 text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                    +{fishProfile.skillPoints} {isPl ? 'PKT' : 'PTS'}
                  </span>
                ) : (
                  <span className="comic-caption inline-flex items-center gap-0.5 rounded bg-[#fde047] px-1.5 py-0.5 text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                    <Palette className="h-3 w-3 shrink-0" />
                    <span>{isPl ? 'Profil' : 'Profile'}</span>
                  </span>
                )}
              </div>

              <div className="animate-comic-float relative z-10 my-auto flex items-center justify-center py-0.5 scale-90 sm:scale-100">
                <FishPreviewCanvas appearance={options.fish} size="sm" />
              </div>

              <div className="relative z-10 flex flex-col sm:flex-row sm:w-full items-end sm:items-center justify-between gap-1 sm:border-t sm:border-white/25 sm:pt-1 min-w-0">
                <span className="font-display text-xs sm:text-sm font-black text-white truncate drop-shadow-[0_1.5px_2px_rgba(2,6,23,0.9)]">
                  {options.playerName || 'Strażnik'}
                </span>
                <span className="comic-caption rounded bg-[#fef08a] px-1.5 py-0.2 text-[9px] font-black text-slate-950 whitespace-nowrap shrink-0">
                  {t.fishSpecies[options.fish.species ?? 'guardian'].name}
                </span>
              </div>
            </button>

            {/* PANEL 3: BASE HUB + ALLEGRO SHOP + ACTION DOCK */}
            <div className="comic-speech col-span-12 sm:col-span-7 md:col-span-1 flex flex-col justify-between gap-1.5 rounded-2xl p-2">
              {/* Featured Full-Width BAZA RAFY (BASE HUB) Button */}
              <button
                type="button"
                onClick={() => onOpenBase('grid')}
                className="comic-btn flex min-h-[40px] w-full items-center justify-between gap-1.5 rounded-xl bg-gradient-to-r from-[#6ee7b7] via-[#34d399] to-[#38bdf8] px-2.5 text-slate-950 cursor-pointer"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/85 border border-slate-900/30">
                    <Hammer className="h-3.5 w-3.5 shrink-0 text-emerald-700" />
                  </span>
                  <span className="font-display text-xs sm:text-sm font-black tracking-tight uppercase truncate">
                    {isPl ? `Baza Rafy · P${base.baseLevel}` : `Reef Base · L${base.baseLevel}`}
                  </span>
                </span>
                <span className="flex items-center gap-1 shrink-0">
                  {base.equippedAllies.slice(0, 3).map((aId) => (
                    <img
                      key={aId}
                      src={PIXAR_MODELS.allies[aId]}
                      alt=""
                      className="hidden sm:block h-5 w-5 rounded-full border border-white object-cover"
                    />
                  ))}
                  <span className="inline-flex items-center gap-0.5 rounded bg-white/85 px-1 py-0.2 font-mono-tabular text-[10px] font-black">
                    <ShellIcon className="h-3 w-3 text-[7px]" />
                    {base.shells}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-fuchsia-100 px-1 py-0.2 font-mono-tabular text-[10px] font-black">
                    <PearlIcon className="h-3 w-3 text-[7px]" />
                    {base.pearls}
                  </span>
                </span>
              </button>

              {/* Featured Full-Width SHOP Button with Live Silver & Gold Coins */}
              <button
                type="button"
                onClick={onOpenShop}
                className="comic-btn flex min-h-[36px] w-full items-center justify-between gap-1.5 rounded-xl bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#fb923c] px-2.5 text-slate-950 cursor-pointer"
              >
                <span className="flex items-center gap-1.5 min-w-0">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-white/80 border border-slate-900/25">
                    <ShoppingBag className="h-3.5 w-3.5 shrink-0" />
                  </span>
                  <span className="font-display text-xs sm:text-sm font-black tracking-tight uppercase truncate">
                    {t.shopBtn}
                  </span>
                </span>
                <span className="flex items-center gap-1.5 shrink-0">
                  <span className="inline-flex items-center gap-0.5 rounded bg-white/85 px-1 py-0.2 font-mono-tabular text-[10px] font-black">
                    <SilverCoinIcon className="h-3.5 w-3.5 text-[8px]" />
                    {shop.silverCoins}
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded bg-amber-100 px-1 py-0.2 font-mono-tabular text-[10px] font-black">
                    <GoldCoinIcon className="h-3.5 w-3.5 text-[8px]" />
                    {shop.goldCoins}
                  </span>
                </span>
              </button>

              <div className="grid grid-cols-2 gap-1.5">
                {/* Puzzle Button */}
                <button
                  type="button"
                  onClick={() => onOpenPuzzle(activeAlbum)}
                  className="comic-btn flex min-h-[34px] w-full items-center justify-between gap-1 rounded-xl bg-gradient-to-b from-[#bae6fd] to-[#38bdf8] px-2 text-slate-950 cursor-pointer"
                >
                  <span className="flex items-center gap-1 min-w-0">
                    <Puzzle className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-display text-[11px] font-black truncate">
                      {t.puzzleBtn}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[10px] font-black shrink-0">
                    {campaign !== 'classic'
                      ? `${puzzle5x5Count}/${PUZZLE_5X5_TOTAL_PIECES}`
                      : `${puzzleCount}/${PUZZLE_TOTAL_PIECES}`}
                  </span>
                </button>

                {/* Achievements / Badges Button */}
                <button
                  type="button"
                  onClick={onOpenAchievements}
                  className={`comic-btn flex min-h-[34px] w-full items-center justify-between gap-1 rounded-xl bg-gradient-to-b from-[#bbf7d0] to-[#4ade80] px-2 text-slate-950 cursor-pointer ${
                    hasUnseenAchievement ? 'ring-2 ring-amber-400' : ''
                  }`}
                >
                  <span className="flex items-center gap-1 min-w-0">
                    {hasUnseenAchievement ? (
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <Award className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span className="font-display text-[11px] font-black truncate">
                      {t.achievementsBtn}
                    </span>
                  </span>
                  <span className="font-mono-tabular text-[10px] font-black shrink-0">
                    {achievementCount}/{ACHIEVEMENTS_TOTAL}
                  </span>
                </button>

                {/* Ranking Button */}
                <button
                  type="button"
                  onClick={onOpenRanking}
                  className="comic-btn flex min-h-[34px] w-full items-center justify-between gap-1 rounded-xl bg-gradient-to-b from-[#fef08a] to-[#facc15] px-2 text-slate-950 cursor-pointer"
                >
                  <span className="flex items-center gap-1 min-w-0">
                    <Trophy className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-display text-[11px] font-black truncate">
                      {t.ranking}
                    </span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                </button>

                {/* Options Button */}
                <button
                  type="button"
                  onClick={onOpenOptions}
                  className="comic-btn flex min-h-[34px] w-full items-center justify-between gap-1 rounded-xl bg-gradient-to-b from-[#fed7aa] to-[#fb923c] px-2 text-slate-950 cursor-pointer"
                >
                  <span className="flex items-center gap-1 min-w-0">
                    <Settings className="h-3.5 w-3.5 shrink-0" />
                    <span className="font-display text-[11px] font-black truncate">
                      {t.options}
                    </span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FESTIVE WINTER EVENT BANNER: "LODOWA JAZDA" */}
        <div className="comic-panel relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-r from-[#0c4a6e] via-[#0369a1] to-[#991b1b] px-3 py-2 sm:px-4 sm:py-2.5 text-white">
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_15%_30%,rgba(224,242,254,0.28),transparent_45%),radial-gradient(circle_at_85%_50%,rgba(254,240,138,0.2),transparent_40%)]" />
          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-white/60 bg-gradient-to-br from-sky-200 to-cyan-400 text-slate-950 shadow-sm">
                <Snowflake className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span className="font-display text-sm sm:text-base font-black tracking-tight text-[#fef08a]">
                    {isPl ? 'Event Zimowy: Lodowa Jazda!' : 'Winter Event: Ice Ride!'}
                  </span>
                  <span className="font-mono-tabular text-[11px] font-extrabold text-sky-100">
                    ❄ {shop.snowflakes} {isPl ? 'Śnieżynek' : 'Snowflakes'}
                    {shop.winterBestWave > 0
                      ? isPl
                        ? ` · Rekord: Fala ${shop.winterBestWave}`
                        : ` · Best: Wave ${shop.winterBestWave}`
                      : ''}
                  </span>
                </div>
                <p className="text-[11px] font-bold text-sky-100/95 truncate">
                  {isPl
                    ? 'Ślizgaj się po lodzie, odpieraj nieskończone fale i zgarniaj stroje Mikołaja!'
                    : 'Slide on ice, survive endless holiday waves & unlock Santa outfits!'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiClick();
                  onOpenHolidayShop();
                }}
                className="comic-btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#ef4444] px-3 font-display text-xs font-black text-white cursor-pointer whitespace-nowrap"
              >
                <Gift className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{isPl ? 'Sklep Świąteczny' : 'Holiday Shop'}</span>
              </button>
              <button
                type="button"
                onClick={onPlayWinterEvent}
                className="comic-btn inline-flex h-9 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#e0f2fe] via-[#7dd3fc] to-[#38bdf8] px-3 font-display text-xs font-black text-slate-950 cursor-pointer whitespace-nowrap"
              >
                <Snowflake className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{isPl ? 'Graj: Lodowa Jazda!' : 'Play: Ice Ride!'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE-FRIENDLY 3-CAMPAIGN SWITCHER BAR */}
        <div className="grid shrink-0 grid-cols-3 gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setCampaign('classic');
            }}
            className={`comic-btn flex h-9 items-center justify-between gap-1 rounded-xl px-2 sm:px-3 text-[11px] sm:text-xs font-black cursor-pointer ${
              campaign === 'classic'
                ? 'bg-gradient-to-r from-[#fef08a] via-[#fde047] to-[#4ade80] text-slate-950'
                : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
            }`}
          >
            <span className="truncate sm:hidden">{isPl ? '1–3 Ratunek' : '1–3 Rescue'}</span>
            <span className="hidden sm:inline truncate">{t.campaign1Tab}</span>
            <span className="hidden md:inline font-mono-tabular text-[10px] shrink-0">
              {puzzleCount}/{PUZZLE_TOTAL_PIECES}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setCampaign('dory');
            }}
            className={`comic-btn flex h-9 items-center justify-between gap-1 rounded-xl px-2 sm:px-3 text-[11px] sm:text-xs font-black cursor-pointer ${
              campaign === 'dory'
                ? 'bg-gradient-to-r from-[#fde047] via-[#fbbf24] to-[#fb923c] text-slate-950'
                : 'bg-[#fffdf0] text-slate-900 hover:bg-amber-100'
            }`}
          >
            <span className="flex items-center gap-1 truncate">
              {doryCampaignUnlocked ? (
                <Sparkles className="h-3 w-3 shrink-0" />
              ) : (
                <Lock className="h-3 w-3 text-slate-600 shrink-0" />
              )}
              <span className="truncate sm:hidden">{isPl ? '4–6 Dory' : '4–6 Dory'}</span>
              <span className="hidden sm:inline truncate">{t.campaign2Tab}</span>
            </span>
            <span className="hidden md:inline font-mono-tabular text-[10px] shrink-0">
              {puzzle5x5Count}/{PUZZLE_5X5_TOTAL_PIECES}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              soundEngine.playUiClick();
              setCampaign('chase');
            }}
            className={`comic-btn flex h-9 items-center justify-between gap-1 rounded-xl px-2 sm:px-3 text-[11px] sm:text-xs font-black cursor-pointer ${
              campaign === 'chase'
                ? 'bg-gradient-to-r from-[#fb7185] via-[#fb923c] to-[#fde047] text-slate-950'
                : 'bg-[#fffdf0] text-slate-900 hover:bg-orange-100'
            }`}
          >
            <span className="flex items-center gap-1 truncate">
              {chaseCampaignUnlocked ? (
                <Zap className="h-3 w-3 shrink-0" />
              ) : (
                <Lock className="h-3 w-3 text-slate-600 shrink-0" />
              )}
              <span className="truncate sm:hidden">{isPl ? '7–10 Finał' : '7–10 Finale'}</span>
              <span className="hidden sm:inline truncate">{t.campaign3Tab}</span>
            </span>
            <span className="hidden md:inline font-mono-tabular text-[10px] shrink-0">
              7–10
            </span>
          </button>
        </div>

        {/* STAGE PANELS: Clean 1-col horizontal cards on narrow mobile, 3-col (or 4-col for 7-10) strip on sm/md+ */}
        <div
          className={`grid grid-cols-1 ${
            stageCards.length === 4
              ? 'sm:grid-cols-2 lg:grid-cols-4'
              : 'sm:grid-cols-3'
          } md:min-h-0 md:flex-1 gap-2 sm:gap-3`}
        >
          {stageCards.map((card) => {
            const unlocked = isStageUnlocked(progression, card.stage);
            const cleared = isStageCleared(progression, card.stage);
            const baseReq = getStageBaseRequirement(card.stage, base);
            const baseLocked = unlocked && !baseReq.isMet;
            return (
              <button
                key={card.stage}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  if (!unlocked) return;
                  if (baseLocked) {
                    soundEngine.playUiClick();
                    onOpenBase('build');
                  } else {
                    onPlayStage(card.stage);
                  }
                }}
                className={`comic-panel group relative flex min-h-[82px] sm:min-h-[150px] md:min-h-0 flex-row sm:flex-col items-center sm:items-stretch justify-between overflow-hidden rounded-3xl bg-[#06355a] text-left transition-transform duration-200 ${
                  unlocked
                    ? 'hover:-translate-y-1 cursor-pointer'
                    : 'cursor-not-allowed'
                }`}
              >
                {!failedImages[card.imgKey] ? (
                  <img
                    src={PIXAR_ART[card.imgKey]}
                    alt={card.title}
                    referrerPolicy="no-referrer"
                    onError={() => markFailed(card.imgKey)}
                    className={`absolute inset-0 h-full w-full object-cover transition-transform duration-500 ${
                      card.imgClass ?? 'object-center'
                    } ${
                      unlocked
                        ? 'group-hover:scale-108'
                        : 'grayscale brightness-50 contrast-90'
                    }`}
                  />
                ) : (
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${card.fallbackBg} ${
                      unlocked ? '' : 'grayscale brightness-50'
                    }`}
                  />
                )}

                <div
                  className={`pointer-events-none absolute inset-0 ${
                    unlocked
                      ? 'bg-gradient-to-r sm:bg-gradient-to-t from-[#031930]/92 via-[#042442]/38 to-transparent'
                      : 'bg-slate-950/65'
                  }`}
                />

                {/* Stage Content */}
                <div className="relative z-10 flex flex-col justify-between gap-1.5 p-2.5 sm:p-2.5 sm:flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {unlocked ? (
                      <span
                        className={`comic-caption ${
                          baseLocked ? 'bg-amber-300' : card.badgeBg
                        } inline-flex items-center gap-1 rounded px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap`}
                      >
                        {baseLocked ? (
                          <Hammer className="h-3 w-3 shrink-0" />
                        ) : card.isHybridFinal ? (
                          <Swords className="h-3 w-3 shrink-0" />
                        ) : card.isChase ? (
                          <Zap className="h-3 w-3 shrink-0" />
                        ) : null}
                        {baseLocked
                          ? isPl
                            ? `ROZBUDUJ BAZĘ`
                            : `UPGRADE BASE`
                          : card.isHybridFinal
                          ? isPl
                            ? `FINAŁ 10 · GRAJ!`
                            : `FINALE 10 · PLAY!`
                          : card.isChase
                          ? isPl
                            ? `POŚCIG ${card.stage} · GRAJ!`
                            : `CHASE ${card.stage} · PLAY!`
                          : isPl
                          ? `ETAP ${card.stage} · GRAJ!`
                          : `STAGE ${card.stage} · PLAY!`}
                      </span>
                    ) : (
                      <span className="comic-caption inline-flex items-center gap-1 rounded bg-slate-200 px-2 py-0.5 text-[10px] font-black text-slate-950 whitespace-nowrap">
                        <Lock className="h-3 w-3 shrink-0" />
                        {card.isHybridFinal
                          ? t.finalChapterBadge
                          : isPl
                          ? `ETAP ${card.stage}`
                          : `STAGE ${card.stage}`}
                      </span>
                    )}

                    {card.isHybridFinal && unlocked && (
                      <span className="comic-caption inline-flex items-center gap-0.5 rounded bg-[#fde047] px-1.5 py-0.5 text-[9px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                        <Crown className="h-3 w-3 shrink-0" />
                        {t.finalChapterBadge}
                      </span>
                    )}

                    {cleared && (
                      <span className="comic-caption inline-flex items-center gap-0.5 rounded bg-[#4ade80] px-1.5 py-0.5 text-[10px] font-black text-slate-950 shrink-0 whitespace-nowrap">
                        <Check className="h-3 w-3 stroke-[3]" />
                        {t.stageClearedTag}
                      </span>
                    )}
                  </div>

                  {/* Base Requirement Notice if unlocked sequentially but Base needs upgrade */}
                  {baseLocked && (
                    <div className="hidden sm:flex mx-auto my-auto flex-col items-center gap-1 text-center">
                      <span className="inline-flex items-center gap-1 rounded-xl border border-amber-200/80 bg-slate-950/80 px-2.5 py-1 text-[10px] font-extrabold text-amber-200 backdrop-blur-sm">
                        <Shield className="h-3.5 w-3.5 text-amber-300 shrink-0" />
                        {isPl ? baseReq.reasonPl : baseReq.reasonEn}
                      </span>
                    </div>
                  )}

                  {/* Desktop center lock badge */}
                  {!unlocked && (
                    <div className="hidden sm:flex mx-auto my-auto flex-col items-center gap-1 text-center">
                      <div className="comic-panel-sm flex h-10 w-10 items-center justify-center rounded-xl bg-[#fde047] text-slate-950">
                        <Lock className="h-5 w-5 stroke-[2.5]" />
                      </div>
                      <span className="comic-caption rounded bg-[#fffdf0] px-2 py-0.5 text-[10px] sm:text-[11px] font-black text-slate-950 whitespace-nowrap">
                        {t.stageLockedHint(card.stage - 1)}
                      </span>
                    </div>
                  )}

                  <div className="min-w-0">
                    <p
                      className={`comic-title-ink font-display text-sm sm:text-lg font-black leading-tight truncate ${
                        unlocked ? 'text-white' : 'text-slate-300'
                      }`}
                    >
                      {card.title}
                    </p>
                    <p
                      className={`mt-0.5 text-[11px] sm:text-xs font-bold truncate ${
                        baseLocked
                          ? 'text-amber-200'
                          : unlocked
                          ? card.subColor
                          : 'text-slate-400'
                      }`}
                    >
                      {baseLocked
                        ? isPl
                          ? baseReq.reasonPl
                          : baseReq.reasonEn
                        : card.stage >= 7 && unlocked && baseSummary.defensePower < baseReq.recommendedPower
                        ? `${card.sub} · ${isPl ? `Zalecana Moc: ${baseReq.recommendedPower}` : `Rec. Power: ${baseReq.recommendedPower}`}`
                        : card.sub}
                    </p>
                  </div>
                </div>

                {/* Mobile right-side Play / Lock indicator */}
                <div className="relative z-10 pr-2.5 sm:hidden shrink-0">
                  {unlocked ? (
                    <span className="comic-panel-sm flex h-10 w-10 items-center justify-center rounded-xl bg-[#fde047] text-slate-950">
                      <Play className="h-5 w-5 fill-slate-950" />
                    </span>
                  ) : (
                    <span className="comic-caption inline-flex items-center gap-1 rounded-lg bg-[#fffdf0] px-2 py-1 text-[10px] font-black text-slate-950 whitespace-nowrap">
                      <Lock className="h-3 w-3 text-rose-600" />
                      {t.stageLockedHint(card.stage - 1)}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
