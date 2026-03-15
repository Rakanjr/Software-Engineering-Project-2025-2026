import { ArrowLeft, ArrowRight } from "lucide-react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";

interface ReportModalFooterProps {
	step: 1 | 2;
	onNext: () => void;
	onBack: () => void;
}

export function ReportModalFooter({
	step,
	onNext,
	onBack,
}: ReportModalFooterProps) {
	return (
		<div className="p-4 border-t-2 border-foreground bg-muted shrink-0 rounded-b-lg flex justify-between gap-4">
			{step === 1 ? (
				<PrimaryButton type="button" onClick={onNext} className="w-full">
					Next Step
					<ArrowRight className="w-5 h-5" />
				</PrimaryButton>
			) : (
				<>
					<SecondaryButton type="button" onClick={onBack} className="flex-1">
						<ArrowLeft className="w-5 h-5" />
						Back
					</SecondaryButton>
					<PrimaryButton type="submit" form="report-form" className="flex-1">
						Submit Report
					</PrimaryButton>
				</>
			)}
		</div>
	);
}
