import { render, screen, act, fireEvent } from "@testing-library/react";
import { ReportModal } from "../src/components/ReportModal";

const coords = { lat: 51.5, lng: -0.1, address: "Test Street" };

describe("Speech to text in ReportModal", () => {
	it("updates title input from speech transcript", () => {
		render(<ReportModal coords={coords} onClose={() => {}} />);

		const titleInput = screen.getByPlaceholderText(
			"E.g., Pothole on Main St"
		);

		act(() => {
			screen
				.getByTestId("titleVoice")
				?.__simulateTranscript?.("Pothole on Main St");
		});

		expect(titleInput).toHaveValue("Pothole on Main St");
	});

	it("updates description input from speech transcript", () => {
		render(<ReportModal coords={coords} onClose={() => {}} />);

		act(() => {
			fireEvent.click(screen.getByText("Next"));
		});

		const descriptionInput = screen.getByPlaceholderText(
			"Please provide details about the issue..."
		);

		act(() => {
			screen
				.getByTestId("descriptionVoice")
				?.__simulateTranscript?.("Pothole is very deep");
		});

		expect(descriptionInput).toHaveValue("Pothole is very deep");
	});
});