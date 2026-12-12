import { auth } from "~/auth";
import { cache } from "react";

// React shares this promise within a server render, never across requests/users.
export const currentSession = cache(async () => auth());

export const currentUser = cache(async () => {
  const session = await currentSession();

  return session?.user;
});

export async function currentRole() {
  const user = await currentUser();
  return user?.role;
}
