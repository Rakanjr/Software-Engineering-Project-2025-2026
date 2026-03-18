export const ERRORS = {
	UNAUTHENTICATED: "UNAUTHENTICATED",
	UNAUTHORIZED: "UNAUTHORIZED",
	USER_NOT_FOUND: "USER_NOT_FOUND",
	REPORT_NOT_FOUND: "REPORT_NOT_FOUND",
	MISSING_USER_DATA: "MISSING_USER_DATA",
	VALIDATION_ERROR: "VALIDATION_ERROR",
	NOT_ADMIN: "NOT_ADMIN",
	SERVER_ERROR: "SERVER_ERROR",
	INVALID_ARGUMENT: "INVALID_ARGUMENT",
} as const;

export type ConvexErrors = keyof typeof ERRORS;

const ERROR_MESSAGES: Record<ConvexErrors, string> = {
	UNAUTHENTICATED: "You must be logged in to do this.",
	UNAUTHORIZED: "You do not have permission to perform this action.",
	USER_NOT_FOUND: "We could not find your user profile.",
	REPORT_NOT_FOUND: "We could not find your report",
	MISSING_USER_DATA: "Some required user information is missing.",
	VALIDATION_ERROR: "The information provided is invalid.",
	NOT_ADMIN: "This action requires administrator privileges.",
	SERVER_ERROR: "An unexpected server error occurred. Please try again later.",
	INVALID_ARGUMENT: "The provided input is invalid.",
};

export const getMessage = (error: unknown): string => {
	if (error instanceof Error) {
		if (Object.values(ERRORS).includes(error.message as ConvexErrors)) {
			return ERROR_MESSAGES[error.message as ConvexErrors];
		}
		return error.message;
	}

	if (typeof error === "string") {
		return error;
	}

	return "An unknown error occurred";
};
