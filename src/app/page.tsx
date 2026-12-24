import Studio from "@/components/studio";
import { auth } from "@/lib/auth";
import "./studio.css";

export default async function Home() {
  let signedIn = false;
  if (process.env.AUTH_SECRET) {
    try {
      signedIn = Boolean((await auth())?.user);
    } catch {
      /* The local workspace works offline from auth. */
    }
  }
  return <Studio signedIn={signedIn} />;
}
