'use client'
import { useT } from '@/lib/i18n'
// components/shrine/TributeToolbar.tsx — S04 Shrine action bar

import { useState } from 'react'
import { cn, formatCount } from '@/lib/utils'

interface TributeToolbarProps {
  candleCount: number
  flowerCount: number
  giftCount: number
  guestbookCount: number
  diaryCount: number
  /** This visitor already lit today's candle (one a day, new one after midnight). */
  litToday: boolean
  onGuestbook: () => void
  onDiary: () => void
  /** Leave out to hide the keepsake button. */
  onKeepsake?: () => void
  onGift: () => void
  onShare: () => void
  onTribute?: (type: 'candle' | 'flower') => void
}

export function TributeToolbar({
  candleCount: candles,
  flowerCount: flowers,
  giftCount,
  guestbookCount,
  diaryCount,
  litToday,
  onGuestbook,
  onDiary,
  onKeepsake,
  onGift,
  onShare,
  onTribute,
}: TributeToolbarProps) {
  const t = useT()
  const [justFlowered, setJustFlowered] = useState(false)

  const lightCandle = () => {
    if (!litToday) onTribute?.('candle')
  }

  const leaveFlower = async () => {
    if (justFlowered) return
    onTribute?.('flower')
    setJustFlowered(true)
    setTimeout(() => setJustFlowered(false), 3000)
  }

  return (
    <div
      role="toolbar"
      aria-label={t('Shrine actions')}
      className="flex items-stretch gap-1 overflow-x-auto px-1 pt-3 scrollbar-none [mask-image:linear-gradient(to_right,transparent,black_12px,black_calc(100%-24px),transparent)]"
    >
      {/* Candle */}
      <TributeButton
        emoji="🕯️"
        label="Candle"
        count={candles}
        active={litToday}
        glow={litToday}
        onClick={lightCandle}
        aria-label={litToday ? t("You lit today's candle. {n} candles lit. Come back tomorrow to light another", { n: candles }) : t('Light a candle. {n} candles lit', { n: candles })}
      />

      {/* Flower */}
      <TributeButton
        emoji="🌸"
        label="Flower"
        count={flowers}
        active={justFlowered}
        onClick={leaveFlower}
        aria-label={t('Leave a flower. {n} flowers left', { n: flowers })}
      />

      {/* Treat */}
      <TributeButton
        emoji="🎁"
        label="Gift"
        count={giftCount}
        onClick={onGift}
        aria-label={t('Leave a gift. {n} gifts left', { n: giftCount })}
      />

      {/* Diary: the owner's letters */}
      <TributeButton
        emoji="📔"
        label="Diary"
        count={diaryCount || undefined}
        onClick={onDiary}
        aria-label={t('Diary')}
      />

      {/* Guestbook */}
      <TributeButton
        emoji="📖"
        label="Guestbook"
        count={guestbookCount}
        onClick={onGuestbook}
        aria-label={t('Open guestbook. {n} messages', { n: guestbookCount })}
      />

      {/* Share */}
      <TributeButton
        emoji="💌"
        label="Share"
        onClick={onShare}
        aria-label={t('Share this memorial')}
      />

      {/* Keepsake */}
      {onKeepsake && <TributeButton
        emoji="🖼️"
        label="Keepsake"
        onClick={onKeepsake}
        aria-label={t('Keepsake')}
      />}
    </div>
  )
}

interface TributeButtonProps {
  emoji: string
  label: string
  count?: number
  active?: boolean
  glow?: boolean
  highlight?: boolean
  onClick: () => void
  'aria-label'?: string
}

function TributeButton({ emoji, label, count, active, glow, highlight, onClick, 'aria-label': ariaLabel }: TributeButtonProps) {
  const t = useT()
  return (
    <button
      onClick={onClick}
      className={cn(
        'relative flex min-w-[4.75rem] flex-shrink-0 flex-col items-center gap-1 rounded-2xl border px-2 pb-1.5 pt-2 transition-all duration-150',
        'hover:bg-white/10 active:scale-95',
        highlight ? 'border-[#D9823B] bg-[#FDF0E5] text-[#C67129]' : 'border-transparent text-[#FAF7F2]',
        active && 'border-[#D9823B]/70 bg-[#D9823B]/15',
        glow && 'shadow-[0_0_20px_rgba(217,130,59,0.35)]',
      )}
      aria-label={ariaLabel ?? t(label)}
      aria-pressed={active}
    >
      <span className={cn('text-[1.9rem] leading-none', glow && 'candle-flame')} aria-hidden>{emoji}</span>
      <span className="whitespace-nowrap text-xs font-semibold">{t(label)}</span>
      {count !== undefined && count > 0 && (
        <span aria-hidden className="absolute -top-2 left-1/2 ml-1 min-w-[1.6rem] rounded-full bg-[#D9823B] px-1.5 py-0.5 text-center text-[11px] font-bold leading-none text-white shadow-md tabular-nums">
          {formatCount(count)}
        </span>
      )}
    </button>
  )
}
