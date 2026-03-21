import { cn } from "@/lib/utils";

interface PrimaryButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	children: React.ReactNode;
}

export function PrimaryButton({
	className,
	children,
	...props
}: PrimaryButtonProps) {
	return (
		<button
			className={cn(
				"flex items-center justify-center gap-2 px-6 py-3 font-bold bg-primary text-primary-foreground rounded-md border-2 border-border shadow-retro hover-retro-lift hover:shadow-retro-accent active:translate-y-0 active:shadow-none transition-all hover:bg-primary-accent hover:text-primary-accent-foreground cursor-pointer",
				"disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none disabled:shadow-none disabled:translate-y-0",
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}
