import { z } from "zod";

// The Content-Security-Policy blocks eval. Without this, Zod probes for it with
// new Function("") the first time it validates a form; Zod catches the error, but
// the browser still reports a CSP violation. Jitless mode skips the probe.
z.config({ jitless: true });

export { z };
