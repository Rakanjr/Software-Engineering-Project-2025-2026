import type { ReactNode } from "react";

export function PageTitle({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return <h1 className={`text-2xl font-bold ${className}`}>{children}</h1>;
}

export function PageSubtitle({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return <p className={`text-sm text-gray-600 ${className}`}>{children}</p>;
}

export function SectionTitle({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return (
		<h3 className={`font-semibold text-lg mb-1 ${className}`}>{children}</h3>
	);
}

export function BodyText({
	children,
	className = "",
}: {
	children: ReactNode;
	className?: string;
}) {
	return <p className={`text-sm text-gray-600 ${className}`}>{children}</p>;
}
