import { motion } from 'framer-motion';
import { CheckIcon } from '@heroicons/react/24/solid';

const STEPS = ['Shipped', 'Out for Delivery', 'Delivered'];

export default function FulfillmentTracker({ currentStatus }) {
  const currentIndex = STEPS.indexOf(currentStatus);

  return (
    <div className="flex items-center w-full max-w-md mx-auto">
      {STEPS.map((step, i) => {
        const isCompleted = i <= currentIndex && currentIndex >= 0;
        const isActive = i === currentIndex;
        return (
          <div key={step} className="flex items-center flex-1 last:flex-none">
            {/* Step circle */}
            <motion.div
              initial={false}
              animate={{
                scale: isActive ? 1.1 : 1,
                backgroundColor: isCompleted ? '#4f46e5' : '#e5e7eb',
              }}
              className="relative w-8 h-8 rounded-full flex items-center justify-center shrink-0"
            >
              {isCompleted ? (
                <CheckIcon className="w-4 h-4 text-white" />
              ) : (
                <span className="w-2 h-2 rounded-full bg-gray-400" />
              )}
              <span
                className={`absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] whitespace-nowrap font-medium
                  ${isCompleted ? 'text-indigo-600' : 'text-gray-400'}`}
              >
                {step}
              </span>
            </motion.div>

            {/* Connector line */}
            {i < STEPS.length - 1 && (
              <div className="flex-1 h-0.5 mx-1">
                <motion.div
                  initial={false}
                  animate={{ scaleX: i < currentIndex ? 1 : 0 }}
                  style={{ transformOrigin: 'left' }}
                  transition={{ duration: 0.4 }}
                  className="h-full bg-indigo-600"
                />
                <div className="h-full bg-gray-200 -mt-0.5" style={{ zIndex: -1 }} />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
