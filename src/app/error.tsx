/** App Router error boundary for unexpected rendering failures. */
"use client";

import { Button } from "@/components/ui/button";

/** Offer a retry that asks Next.js to render the failed route segment again. */
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="m-auto pt-6 pb-5 px-9 max-w-workspace wide:py-8 wide:px-11 compact:p-6 phone:py-4 phone:px-3">
      <section className="py-18 px-5 text-center text-muted">
        <h1>Työvuoroja ei voitu näyttää</h1>
        <p className="mt-3 mb-6 text-xs">
          Tapahtui odottamaton virhe. Lataa näkymä uudelleen.
        </p>
        <Button onClick={reset}>Yritä uudelleen</Button>
      </section>
    </main>
  );
}
