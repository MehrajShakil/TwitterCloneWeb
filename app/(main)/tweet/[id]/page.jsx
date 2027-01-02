import { Suspense } from "react";
import TweetView from "@/components/tweet/TweetView";

export const metadata = {
  title: "Tweet",
};

// /tweet/<id>. The id is only known per request, so <TweetView /> reads the
// params inside <Suspense> and the rest of the page can still be prerendered.
export default function TweetPage({ params, searchParams }) {
  return (
    <Suspense fallback={null}>
      <TweetView params={params} searchParams={searchParams} />
    </Suspense>
  );
}
