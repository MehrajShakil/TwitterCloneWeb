import Feed from "@/components/tweet/Feed";

export const metadata = {
  title: "Home",
};

// Server Component shell. <Feed /> loads tweets from the API in the browser,
// because the access token lives in localStorage.
export default function HomePage() {
  return <Feed />;
}
