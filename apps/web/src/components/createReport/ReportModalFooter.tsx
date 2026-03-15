import { ArrowLeft, ArrowRight } from "lucide-react";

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
				<button
					type="button"
					onClick={onNext}
					className="w-full flex items-center justify-center gap-2 p-3 font-bold bg-primary text-primary-foreground border-2 border-foreground rounded-md shadow-retro hover:translate-y-[2px] hover:shadow-none transition-all"
				>
					Next Step
					<ArrowRight className="w-5 h-5" />
				</button>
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
					<button
						type="submit"
						form="report-form"
						className="flex-1 flex items-center justify-center gap-2 p-3 font-bold bg-primary text-primary-foreground border-2 border-foreground rounded-md shadow-retro hover:translate-y-[2px] hover:shadow-none transition-all"
					>
						Submit Report
					</button>
				</>
			)}
		</div>
	);
}
