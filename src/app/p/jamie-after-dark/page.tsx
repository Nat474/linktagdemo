import GamingIdentity from "@/components/demo/GamingIdentity";
import ProfileHeader from "@/components/ProfileChrome";
import { SiteFooter } from "@/components/SiteChrome";
import { publicProfileUrl } from "@/data/directory";

const publicPath = "/p/jamie-after-dark";
const identity = {
  name: "Jamie After Dark", initials: "JP", role: "Gaming profile", location: "Philippines",
  bio: "Co-op nights, cozy games, and a growing collection of pixel art.", email: "jamie@jamiepark.example", availability: "Open to co-op invites",
};

export const metadata = {
  title: "Jamie After Dark · LinkTag",
  description: identity.bio,
  alternates: { canonical: publicProfileUrl(publicPath) },
};

export default function JamieAfterDark() {
  return <div className="linktag-page"><a className="skip-link" href="#gaming-profile">Skip to profile</a><ProfileHeader mode="public" title={identity.name} identity={identity} publicPath={publicPath} /><main id="gaming-profile" tabIndex={-1}><GamingIdentity /></main><SiteFooter /></div>;
}
