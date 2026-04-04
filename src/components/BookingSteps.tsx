import { Check } from "lucide-react";

type Step = {
  number: number;
  label: string;
};

const STEPS: Step[] = [
  { number: 1, label: "Select Room & Time" },
  { number: 2, label: "Your Details" },
  { number: 3, label: "Payment" },
  { number: 4, label: "Confirmation" },
];

type Props = {
  currentStep: number;
};

export default function BookingSteps({ currentStep }: Props) {
  return (
    <div className="w-full max-w-2xl mx-auto mb-8">
      <div className="flex items-center">
        {STEPS.map((step, index) => {
          const isCompleted = currentStep > step.number;
          const isActive = currentStep === step.number;

          return (
            <div key={step.number} className="flex-1 flex items-center">
              <div className="flex flex-col items-center flex-1">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all
                    ${isCompleted ? "bg-green-500 text-white" : ""}
                    ${isActive ? "bg-[#FEF300] text-[#1E1E1C] shadow-lg shadow-[#FEF300]/30" : ""}
                    ${!isCompleted && !isActive ? "bg-[#3a3a38] text-[#A6A8AB]" : ""}
                  `}
                >
                  {isCompleted ? <Check size={16} /> : step.number}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium text-center hidden sm:block
                    ${isActive ? "text-[#FEF300]" : ""}
                    ${isCompleted ? "text-green-400" : ""}
                    ${!isCompleted && !isActive ? "text-[#A6A8AB]" : ""}
                  `}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-1 rounded transition-all
                    ${currentStep > step.number ? "bg-green-400" : "bg-[#3a3a38]"}
                  `}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
