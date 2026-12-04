/* /versiune.json – numărul publicării curente (vezi src/lib/versiune.js). */
import { VERSIUNE } from "../lib/versiune.js";

export function GET() {
  return new Response(JSON.stringify({ v: VERSIUNE }), {
    headers: { "Content-Type": "application/json" },
  });
}
