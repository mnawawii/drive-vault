import { requireSession } from "../../lib/session.js";

export default function handler(req, res) {
  const session = requireSession(req, res);
  if (!session) return; // requireSession already sent 401
  res.status(200).json({ email: session.email });
}
