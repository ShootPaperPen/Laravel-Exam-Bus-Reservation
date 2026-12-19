import { cn } from '@/lib/utils';

interface StepIndicatorProps {
    currentStep: 1 | 2 | 3;
    steps: readonly { label: string }[];
    className?: string;
}

export function StepIndicator({ currentStep, steps, className }: StepIndicatorProps) {
    return (
        <div className={cn('flex items-center gap-2', className)}>
            {steps.map((step, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === currentStep;
                const isCompleted = stepNumber < currentStep;

                return (
                    <div key={stepNumber} className="flex items-center gap-2">
                        <div
                            className={cn(
                                'flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold transition',
                                isActive
                                    ? 'bg-primary text-primary-foreground shadow-sm'
                                    : isCompleted
                                      ? 'bg-emerald-50 text-emerald-700'
                                      : 'bg-slate-100 text-slate-400'
                            )}
                        >
                            {isCompleted ? (
                                <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                    <path d="M20 6L9 17l-5-5" />
                                </svg>
                            ) : (
                                stepNumber.toString().padStart(2, '0')
                            )}
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={cn(
                                    'h-0.5 w-16 transition',
                                    isCompleted ? 'bg-emerald-200' : 'bg-slate-200'
                                )}
                            />
                        )}
                    </div>
                );
            })}
            <div className="ml-2 flex flex-wrap items-center gap-1 text-xs text-slate-500">
                {steps.map((step, index) => (
                    <span
                        key={index + 1}
                        className={cn(
                            'font-medium',
                            index + 1 === currentStep ? 'text-slate-900' : 'text-slate-500'
                        )}
                    >
                        {step.label}
                    </span>
                ))}
            </div>
        </div>
    );
}