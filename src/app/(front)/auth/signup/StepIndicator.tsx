const StepIndicator = ({
  step,
  isSubmitted = false,
}: {
  step: number;
  isSubmitted?: boolean;
}) => {
  return (
    <div className="flex flex-row justify-center items-center gap-2" dir="ltr">
      <div
        className={`w-8 h-8 rounded-full flex justify-center items-center font-vazir text-[13px] font-bold transition ${
          step === 1
            ? "border-2 border-black bg-white text-black"
            : "bg-black text-white"
        }`}
      >
        {step === 1 ? "1" : "✓"}
      </div>
      <div
        className={`w-14 h-[2px] rounded-full transition ${
          step === 2 ? "bg-black" : "bg-gray-200"
        }`}
      />
      <div
        className={`w-8 h-8 rounded-full flex justify-center items-center font-vazir text-[13px] font-bold transition ${
          isSubmitted
            ? "bg-black text-white"
            : step === 2
              ? "border-2 border-black bg-white text-black"
              : "border border-gray-300 bg-gray-50 text-gray-400"
        }`}
      >
        {isSubmitted ? "✓" : "2"}
      </div>
    </div>
  );
};

export default StepIndicator;
