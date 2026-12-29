import { Fragment } from "react";

const StepIndicator = ({
  numOfSteps,
  step,
}: {
  numOfSteps: number;
  step: number;
}) => {
  return (
    <div className="flex flex-row justify-center items-center gap-1 mb-4">
      {Array.from({ length: numOfSteps }).map((_, index) => (
        <Fragment key={index}>
          <div
            className={`w-[30px] h-[30px] ${
              step === index + 1 ? "border-3" : "bg-black"
            } rounded-[50%] flex justify-center items-center`}
          >
            {step === index + 1 ? (
              <p className="text-black font-vazir font-bold text-[16px]">
                {index + 1}
              </p>
            ) : (
              <span className="text-white font-bold">&#10003;</span>
            )}
          </div>
          {index !== numOfSteps - 1 && (
            <div
              className={`w-[50px] ${
                step === 1 ? "h-[0.5px]" : "h-[3px]"
              } bg-black`}
            />
          )}
        </Fragment>
      ))}
    </div>
  );
};

export default StepIndicator;
