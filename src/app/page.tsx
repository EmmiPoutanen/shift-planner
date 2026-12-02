/** App Router entry point for the scheduling demo. */
import { Workspace } from "@/features/scheduling/workspace";

/** Mount the client workspace, which owns session loading and interactions. */
export default function Page() {
  return <Workspace />;
}
