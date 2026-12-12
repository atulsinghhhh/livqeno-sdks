import { existsSync } from 'node:fs';
import os from 'node:os';
import { join } from 'node:path';
import { readEnv } from './env.js';

/**
 * ~/.livqeno/, or $LIVQENO_CONFIG_DIR for isolated tests and CI. The only
 * place the CLI writes anything.
 */
export function livqenoHomeDir(): string {
  return readEnv('configDir') ?? join(os.homedir(), '.livqeno');
}

/**
 * The directories the CLI kept its files in before the current name: ~/.swalvo/
 * (the previous name) and ~/.raven/ (the oldest). Only read as fallbacks
 * (logout also clears their credentials files), and only when no config dir
 * override is set.
 */
export function legacyHomeDirs(): string[] {
  if (readEnv('configDir')) return [];
  return [join(os.homedir(), '.swalvo'), join(os.homedir(), '.raven')];
}

/**
 * Where to read `name` from: ~/.livqeno/<name> when it exists, otherwise a
 * pre-rename ~/.swalvo/<name> or ~/.raven/<name> when one exists, otherwise
 * ~/.livqeno/<name>. Nothing is moved or deleted; the next write simply lands
 * in ~/.livqeno.
 */
function readPath(name: string): string {
  const current = join(livqenoHomeDir(), name);
  if (existsSync(current)) return current;
  for (const dir of legacyHomeDirs()) {
    const legacy = join(dir, name);
    if (existsSync(legacy)) return legacy;
  }
  return current;
}

/** Where credentials are written. */
export function credentialsFilePath(): string {
  return join(livqenoHomeDir(), 'credentials.json');
}

/** Where credentials are read from (falls back to a pre-rename ~/.swalvo or ~/.raven credentials.json). */
export function credentialsReadPath(): string {
  return readPath('credentials.json');
}

/** Where CLI config is written. */
export function configFilePath(): string {
  return join(livqenoHomeDir(), 'config.json');
}

/** Where CLI config is read from (falls back to a pre-rename ~/.swalvo or ~/.raven config.json). */
export function configReadPath(): string {
  return readPath('config.json');
}

/** The per-directory project link `livqeno init` creates. Safe to commit. */
export const PROJECT_CONFIG_FILENAME = 'livqeno.json';

/** The pre-rename project links, newest first. Still read when a directory has no livqeno.json. */
export const LEGACY_PROJECT_CONFIG_FILENAMES = ['swalvo.json', 'raven.json'] as const;
