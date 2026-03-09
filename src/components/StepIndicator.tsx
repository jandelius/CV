import { Check } from 'lucide-react';
import { Step } from '../types';

interface StepIndicatorProps {
  currentStep: Step;
  setStep: (step: Step) => void;
}

const steps = [
  { num: 1, label: 'Ladda upp' },
  { num: 2, label: 'Analysera' },
  { num: 3, label: 'Optimera' },
  { num: 4, label: 'Exportera' },
];

export default function StepIndicator({ currentStep, setStep }: StepIndicatorProps) {
  return (
    <div className="w-full py-6 mb-8 border-b border-zinc-800">
      <div className="max-w-4xl mx-auto px-4 flex justify-between items-center">
        {steps.map((step, index) => {
          const isActive = currentStep === step.num;
          const isCompleted = currentStep > step.num;

          return (
            <div key={step.num} className="flex items-center">
              <div
                onClick={() => isCompleted && setStep(step.num as Step)}
                className={`flex flex-col items-center relative ${
                  isCompleted ? 'cursor-pointer' : ''
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-emerald-500 text-zinc-950 ring-4 ring-emerald-500/20'
                      : isCompleted
                      ? 'bg-zinc-800 text-emerald-400 hover:bg-zinc-700'
                      : 'bg-zinc-900 text-zinc-500 border border-zinc-800'
                  }`}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : step.num}
                </div>
                <span
                  className={`absolute top-12 text-xs font-medium whitespace-nowrap ${
                    isActive ? 'text-emerald-500' : isCompleted ? 'text-zinc-300' : 'text-zinc-600'
                  }`}
                >
                  {step.label}
                </span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-24 sm:w-32 md:w-48 h-[2px] mx-4 rounded-full ${
                    isCompleted ? 'bg-emerald-500/50' : 'bg-zinc-800'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
