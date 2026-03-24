import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Triangle } from "lucide-react";
import "@testing-library/jest-dom/vitest";
import { StatCard, FilterCheckbox } from "@/components/ManagementDashboard"; 

describe("Dashboard UI Components", () => {
    describe("StatCard", () => {
        it("renders the correct title and count", () => {
            render(<StatCard title="Resolved Issues" count={42} bgClass="bg-green-100" />);
            
            expect(screen.getByText("Resolved Issues")).toBeDefined();
            expect(screen.getByText("42")).toBeDefined();
        });

        it("applies the background class", () => {
            const { container } = render(
                <StatCard title="Test" count={1} bgClass="bg-blue-500" />
            );
            expect(container.firstChild!).toHaveClass("bg-blue-500");
        });
    });

    describe("FilterCheckbox", () => {
        it("renders the label and icon", () => {
            render(
                <FilterCheckbox 
                    label="Hazard" 
                    icon={<Triangle data-testid="triangle-icon" />} 
                />
            );
            
            expect(screen.getByText("Hazard")).toBeDefined();
            expect(screen.getByTestId("triangle-icon")).toBeDefined();
        });
    });
});