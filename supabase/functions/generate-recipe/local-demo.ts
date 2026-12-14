// Local demo: run handle() on port 8787. Requires RECIPE_LOCAL_DEMO=1.
import { handle } from "./handler.ts";

Deno.serve({ port: 8787 }, handle);
