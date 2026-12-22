import { getSession } from "../../../lib/session";

export default function handler(req, res) {
  const user = getSession(req);
  if (!user || (user.exp && user.exp < Date.now())) {
    return res.status(401).json({ authed: false });
  }
  return res.status(200).json({ authed: true, user });
}
