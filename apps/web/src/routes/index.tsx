import { SignInButton } from "@clerk/clerk-react";
import { createFileRoute } from "@tanstack/react-router";
import { api } from "@urban-fix/backend/convex/_generated/api";
import {
    Authenticated,
    AuthLoading,
    Unauthenticated,
    useQuery,
} from "convex/react";
import { ManagementDashboard } from "@/components/ManagementDashboard";
import { SyncUser } from "@/components/SyncUser";
import { ViewContainer } from "@/components/ViewContainer";
import { ViewModeProvider, useViewMode } from "@/hooks/useViewMode";

export const Route = createFileRoute("/")({
    component: RouteComponent,
});

function RouteComponent() {
    return (
        <ViewModeProvider>
            <AppContent />
        </ViewModeProvider>
    );
}

function AppContent() {
    const currentUser = useQuery(api.users.getCurrentUser);
    const { viewMode } = useViewMode();

    return (
        <>
            <Authenticated>
                <SyncUser />
                {currentUser?.role === "manager" && viewMode === "manager" ? (
                    <ManagementDashboard />
                ) : (
                    <ViewContainer />
                )}
            </Authenticated>

            <Unauthenticated>
                <div className="flex flex-col items-center justify-center min-h-screen bg-background p-4 text-center">
                    <h1 className="text-4xl font-black uppercase tracking-tighter mb-4">
                        Welcome to Urban Fix!
                    </h1>
                    <p className="mb-8 font-bold text-muted-foreground">
                        Please Sign in to use the app.
                    </p>
                    <div className="px-8 py-4 border-4 border-border shadow-retro-big bg-primary text-primary-foreground font-black uppercase hover-retro-lift hover:shadow-retro-big transition-all cursor-pointer dark:hover:bg-accent dark:hover:text-accent-foreground">
                        <SignInButton mode="modal" />
                    </div>
                </div>
            </Unauthenticated>

            <AuthLoading>
                <div className="flex items-center justify-center min-h-screen bg-background">
                    <div className="animate-bounce font-black text-2xl uppercase">
                        Loading Urban Fix...
                    </div>
                </div>
            </AuthLoading>
        </>
    );
}