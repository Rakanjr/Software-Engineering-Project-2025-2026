import { ArrowLeft, ArrowRight } from "lucide-react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";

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
					<button
						type="button"
						onClick={onBack}
						className="flex-1 flex items-center justify-center gap-2 p-3 font-bold bg-background text-foreground border-2 border-foreground rounded-md hover:bg-accent transition-colors"
					>
						<ArrowLeft className="w-5 h-5" />
						Back
					</button>
					<PrimaryButton type="submit" form="report-form" className="flex-1">
						Submit Report
					</PrimaryButton>
				</>
			)}
		</div>
	);
}
