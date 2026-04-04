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
                    ${isActive ? "bg-[#F5A623] text-[#1a1a2e] shadow-lg shadow-yellow-400/30" : ""}
                    ${!isCompleted && !isActive ? "bg-gray-200 text-gray-500" : ""}
                  `}
                >
                  {isCompleted ? <Check size={16} /> : step.number}
                </div>
                <span
                  className={`mt-1.5 text-xs font-medium text-center hidden sm:block
                    ${isActive ? "text-[#4B2D83]" : ""}
                    ${isCompleted ? "text-green-600" : ""}
                    ${!isCompleted && !isActive ? "text-gray-400" : ""}
                  `}
                >
                  {step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className={`h-1 flex-1 mx-1 rounded transition-all
                    ${currentStep > step.number ? "bg-green-400" : "bg-gray-200"}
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
