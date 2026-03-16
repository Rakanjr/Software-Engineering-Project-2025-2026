import { LocateFixed } from "lucide-react";
import { RetroIconButton } from "../ui/RetroIconButton";

interface MapLocateButtonProps {
	isMapReady: boolean;
	onClick: () => void;
}

export function MapLocateButton({ isMapReady, onClick }: MapLocateButtonProps) {
	return (
		<RetroIconButton
			disabled={!isMapReady}
			onClick={onClick}
			className="absolute top-4 right-4 z-10"
			aria-label="Find my location"
		>
			<LocateFixed
				className="h-5 w-5"
				strokeWidth={isMapReady ? undefined : 1.5}
			/>
		</RetroIconButton>
	);
}
