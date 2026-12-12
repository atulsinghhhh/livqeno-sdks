/**
 * Environment variables the CLI reads, with their earlier names.
 *
 * The product is Livqeno, so `LIVQENO_*` is the name to set. `SWALVO_*` (the
 * name the CLI shipped with) keeps working and is not deprecated: existing
 * CI jobs need no change. `RAVEN_*` is the oldest name; it still works, but
 * using one prints a single deprecation notice to stderr per process.
 * Precedence: LIVQENO_* > SWALVO_* > RAVEN_*.
 */
export const ENV_VARS = {
  token: ['LIVQENO_TOKEN', 'SWALVO_TOKEN', 'RAVEN_TOKEN'],
  apiUrl: ['LIVQENO_API_URL', 'SWALVO_API_URL', 'RAVEN_API_URL'],
  configDir: ['LIVQENO_CONFIG_DIR', 'SWALVO_CONFIG_DIR', 'RAVEN_CONFIG_DIR'],
  dashboardUrl: ['LIVQENO_DASHBOARD_URL', 'SWALVO_DASHBOARD_URL', 'RAVEN_DASHBOARD_URL'],
} as const;

export type EnvVarKey = keyof typeof ENV_VARS;

let warnedLegacyEnv = false;

/** The value and the name it was found under, or undefined when none is set (blank counts as unset). */
export function readEnvWithName(key: EnvVarKey): { name: string; value: string } | undefined {
  const [primary, ...legacy] = ENV_VARS[key];
  for (const name of [primary, ...legacy]) {
    const value = process.env[name];
    if (value === undefined || value.trim() === '') continue;
    if (name.startsWith('RAVEN_') && !warnedLegacyEnv) {
      warnedLegacyEnv = true;
      process.stderr.write(`Warning: $${name} is deprecated; set $${primary} instead.\n`);
    }
    return { name, value };
  }
  return undefined;
}

export function readEnv(key: EnvVarKey): string | undefined {
  return readEnvWithName(key)?.value;
}

/** For tests: lets the one-per-process deprecation notice fire again. */
export function resetLegacyEnvWarning(): void {
  warnedLegacyEnv = false;
}
