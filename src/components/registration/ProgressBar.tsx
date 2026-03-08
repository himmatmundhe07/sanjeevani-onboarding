import { STEPS } from '@/types/registration';
import { Check } from 'lucide-react';

interface ProgressBarProps {
  currentStep: number;
}

const ProgressBar = ({ currentStep }: ProgressBarProps) => {
  const progress = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="mb-8">
      {/* Mobile step indicator */}
      <div className="flex lg:hidden items-center justify-between mb-3">
        {STEPS.map((step) => {
          const isActive = currentStep === step.number;
          const isCompleted = currentStep > step.number;
          return (
            <div key={step.number} className="flex flex-col items-center flex-1">
              <span
                className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold mb-1 ${
                  isCompleted
                    ? 'bg-primary text-primary-foreground'
                    : isActive
                    ? 'bg-saffron text-saffron-foreground'
                    : 'bg-muted text-muted-foreground'
                }`}
              >
                {isCompleted ? <Check className="w-4 h-4" /> : step.number}
              </span>
              <span className={`text-[10px] text-center ${isActive ? 'text-foreground font-medium' : 'text-muted-foreground'}`}>
                {step.title}
              </span>
            </div>
          );
        })}
      </div>

      {/* Progress bar */}
      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-primary to-saffron rounded-full transition-all duration-500 ease-out"
          style={{ width: `${progress}%` }}
        />
      </div>
      <p className="text-xs text-muted-foreground mt-2 hidden lg:block">
        Step {currentStep} of {STEPS.length} — {STEPS[currentStep - 1].description}
      </p>
    </div>
  );
};

export default ProgressBar;
