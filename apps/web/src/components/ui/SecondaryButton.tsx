import { cn } from "@/lib/utils";

interface SecondaryButtonProps
	extends React.ButtonHTMLAttributes<HTMLButtonElement> {
	children: React.ReactNode;
}

export function SecondaryButton({
	className,
	children,
	...props
}: SecondaryButtonProps) {
	return (
		<button
			className={cn(
				"flex items-center justify-center gap-2 px-6 py-3 font-bold bg-background text-foreground border-2 border-border rounded-md hover:bg-accent transition-colors cursor-pointer",
				className,
			)}
			{...props}
		>
			{children}
		</button>
	);
}
