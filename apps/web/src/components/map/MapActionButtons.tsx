import { Plus, X } from "lucide-react";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";

interface MapActionButtonsProps {
	hasPinnedCoords: boolean;
	onClearPin: () => void;
	onCreateReport: () => void;
}

export function MapActionButtons({
	hasPinnedCoords,
	onClearPin,
	onCreateReport,
}: MapActionButtonsProps) {
	return (
		<div className="absolute bottom-10 right-6 z-10 flex gap-4">
			{/* Only show this button if the user has manually dropped a pin */}
			{hasPinnedCoords && (
				<SecondaryButton
					onClick={onClearPin}
					className="flex items-center gap-2 shadow-retro border-border transition-all hover:-translate-y-1 hover:shadow-retro-big active:translate-y-0 active:shadow-none dark:hover:bg-accent"
				>
					<X className="h-5 w-5" />
					Clear Pin
				</SecondaryButton>
			)}

			<PrimaryButton onClick={onCreateReport}>
				<Plus className="h-5 w-5" />
				Create Report
			</PrimaryButton>
		</div>
	);
}
