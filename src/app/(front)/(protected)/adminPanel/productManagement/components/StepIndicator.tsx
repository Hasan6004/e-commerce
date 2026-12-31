import { Fragment } from "react";

const StepIndicator = ({
  numOfSteps,
  step,
}: {
  numOfSteps: number;
  step: number;
}) => {
  return (
    <div className="flex flex-row justify-center items-center gap-2 mb-4" dir="rtl">
      {Array.from({ length: numOfSteps }).map((_, index) => {
        const stepNumber = index + 1;
        const isCompleted = stepNumber < step;
        const isCurrent = stepNumber === step;

        return (
          <Fragment key={stepNumber}>
            <div
              className={`w-8 h-8 rounded-full flex justify-center items-center font-vazir text-[13px] font-bold transition ${
                isCompleted
                  ? "bg-black text-white shadow-xs"
                  : isCurrent
                    ? "border-2 border-black dark:border-slate-200 bg-white text-black shadow-xs"
                    : "border border-gray-300 bg-gray-50 text-gray-400"
              }`}
            >
              {isCompleted ? "✓" : stepNumber}
            </div>
            {index !== numOfSteps - 1 && (
              <div
                className={`w-12 h-[2px] rounded-full transition ${
                  isCompleted ? "bg-black" : "bg-gray-200 dark:bg-slate-700"
                }`}
              />
            )}
          </Fragment>
        );
      })}
    </div>
  );
};

export default StepIndicator;
