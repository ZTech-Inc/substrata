import { CollectionsListSkeleton } from "./CollectionsClient";

/*
  Route-level loading UI: Next renders this while the server page awaits the
  adapter. The AdminShell (sidebar + topbar) is static chrome and paints
  instantly; the data canvas shows paper-toned skeleton rows that settle (no
  shimmer), per briefs/admin-collections.md §6 "Loading".
*/
export default function Loading() {
  return <CollectionsListSkeleton />;
}
