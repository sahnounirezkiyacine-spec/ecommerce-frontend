import { Star } from 'lucide-react'
import { cn } from '@/app/lib/utils'

interface StarRatingProps {
  rating: number
  count?: number
  size?: 'sm' | 'md' | 'lg'
  interactive?: boolean
  onRate?: (rating: number) => void
}

export default function StarRating({ rating, count, size = 'md', interactive = false, onRate }: StarRatingProps) {
  const sizes = { sm: 'w-3 h-3', md: 'w-4 h-4', lg: 'w-5 h-5' }
  const textSizes = { sm: 'text-xs', md: 'text-sm', lg: 'text-base' }

  return (
    <div className="flex items-center gap-1.5">
      <div className="flex">
        {[1, 2, 3, 4, 5].map(i => (
          <Star
            key={i}
            className={cn(
              sizes[size],
              i <= Math.round(rating)
                ? 'text-yellow-400 fill-yellow-400'
                : 'text-steam-border',
              interactive && 'cursor-pointer hover:text-yellow-400 hover:fill-yellow-400 transition-colors'
            )}
            onClick={() => interactive && onRate?.(i)}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className={cn(textSizes[size], 'text-steam-muted')}>
          {rating.toFixed(1)} ({count} avis)
        </span>
      )}
    </div>
  )
}