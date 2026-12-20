export * from "./errors.js";
export * from "./logger.js";

/* Notes:-
When another package writes:
import { PlutoError, createLogger } from "@pluto/shared";

Node does not scan every file in packages/shared/src/ to hunt for PlutoError. It looks at package.json ("exports": "./dist/index.js") and opens only index.js.

With index.ts: index.js re-exports PlutoError and createLogger, so the import works cleanly.
Without index.ts: There is no index.js, so Node crashes with Cannot find module.

remember:-
Yes—every package we create (@pluto/config, @pluto/agent-core, etc.) will have this exact same tiny src/index.ts front door. That way you can organize internal files however you want, and other packages only ever import from @pluto/<package-name>.
*/
