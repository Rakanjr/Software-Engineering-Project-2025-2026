import { X } from "lucide-react";

interface ReportModalHeaderProps {
	step: 1 | 2;
	onClose: () => void;
}

export function ReportModalHeader({ step, onClose }: ReportModalHeaderProps) {
	return (
		<div className="flex items-center justify-between p-4 border-b-2 border-foreground shrink-0">
			<div>
				<h2 className="text-xl font-bold">Create Report</h2>
				<p className="text-sm font-semibold text-muted-foreground">
					Step {step} of 2
				</p>
			</div>
			<button
				onClick={onClose}
				className="p-1 border-2 border-transparent rounded-md hover:border-foreground transition-colors cursor-pointer"
			>
				<X className="w-5 h-5" />
			</button>
		</div>
	);
}
