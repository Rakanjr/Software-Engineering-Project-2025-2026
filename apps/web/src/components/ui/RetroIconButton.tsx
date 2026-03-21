import { cn } from "@/lib/utils";

interface RetroIconButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	children: React.ReactNode;
}
export function RetroIconButton({
	children,
	className,
	disabled,
	...props
}: RetroIconButtonProps) {
	return (
		<button
			disabled={disabled}
			className={cn(
				"relative inline-flex flex-row items-center justify-center rounded-md",
				"h-10 min-w-10 px-2",
				"border-2 border-border bg-background shadow-retro transition-all",
				"after:absolute after:-inset-2 after:content-['']",

				disabled
					? "cursor-not-allowed opacity-50"
					: "cursor-pointer hover:-translate-y-1 hover:shadow-retro-big hover:bg-accent",

				className,
			)}
			{...props}
		>
			<span className="relative z-20 flex items-center gap-2">{children}</span>
		</button>
	);
}
