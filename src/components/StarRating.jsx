import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarOutline } from '@heroicons/react/24/outline';

export default function StarRating({ rating = 0, onChange, size = 'md' }) {
  const sizeClass = size === 'sm' ? 'w-4 h-4' : 'w-5 h-5';
  const interactive = !!onChange;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(rating);
        return (
          <button
            key={star}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange(star)}
            className={`${interactive ? 'cursor-pointer hover:scale-110' : 'cursor-default'} transition`}
            aria-label={`${star} star${star > 1 ? 's' : ''}`}
          >
            {filled ? (
              <StarIcon className={`${sizeClass} text-amber-400`} />
            ) : (
              <StarOutline className={`${sizeClass} text-gray-300`} />
            )}
          </button>
        );
      })}
    </div>
  );
}
