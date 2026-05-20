"use client";

import { QueryClient, QueryClientProvider, HydrationBoundary } from "@tanstack/react-query";
import { useState } from "react";
import type { DehydratedState } from "@tanstack/react-query";

export default function Providers({
    children,
    dehydratedState,
}: {
    children: React.ReactNode;
    dehydratedState?: DehydratedState;
}) {
    const [queryClient] = useState(() => new QueryClient());

    return (
        <QueryClientProvider client={queryClient}>
            <HydrationBoundary state={dehydratedState}>
                {children}
            </HydrationBoundary>
        </QueryClientProvider>
    );
}
