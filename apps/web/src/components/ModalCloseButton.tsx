import { X } from "lucide-react";
import { RetroIconButton } from "@/components/ui/RetroIconButton";
import { cn } from "@/lib/utils";

interface ModalCloseButtonProps {
	onClose: () => void;
	ariaLabel?: string;
	className?: string;
}

export function ModalCloseButton({
	onClose,
	ariaLabel = "Close modal",
	className,
}: ModalCloseButtonProps) {
	return (
		<RetroIconButton
			type="button"
			onClick={onClose}
			aria-label={ariaLabel}
			className={cn("h-10 w-10", className)}
		>
			<X className="h-5 w-5" />
		</RetroIconButton>
	);
}
