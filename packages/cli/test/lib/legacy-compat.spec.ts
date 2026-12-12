import { jest } from '@jest/globals';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os, { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readCliConfig, updateCliConfig } from '../../src/lib/cli-config.js';
import { clearCredentials, credentialsFromEnv, readCredentials } from '../../src/lib/auth-store.js';
import { readProjectConfig } from '../../src/lib/project-config.js';
import { livqenoHomeDir } from '../../src/lib/paths.js';
import { resetLegacyEnvWarning } from '../../src/lib/env.js';

/**
 * The CLI was `raven` before the Livqeno rename. Everything a pre-rename
 * install relied on (env vars, ~/.raven, raven.json) must keep working.
 */
describe('pre-rename (raven) compatibility', () => {
  let home: string;
  let stderr: string[];
  let stderrSpy: ReturnType<typeof jest.spyOn>;
  let homeSpy: ReturnType<typeof jest.spyOn>;

  beforeEach(async () => {
    home = await mkdtemp(join(tmpdir(), 'livqeno-cli-legacy-'));
    homeSpy = jest.spyOn(os, 'homedir').mockReturnValue(home);
    for (const name of [
      'SWALVO_CONFIG_DIR',
      'RAVEN_CONFIG_DIR',
      'SWALVO_TOKEN',
      'RAVEN_TOKEN',
      'SWALVO_API_URL',
      'RAVEN_API_URL',
      'LIVQENO_API_URL',
      'LIVQENO_TOKEN',
      'LIVQENO_CONFIG_DIR',
    ]) {
      delete process.env[name];
    }
    resetLegacyEnvWarning();
    stderr = [];
    stderrSpy = jest.spyOn(process.stderr, 'write').mockImplementation((chunk: unknown) => {
      stderr.push(String(chunk));
      return true;
    });
  });

  afterEach(async () => {
    stderrSpy.mockRestore();
    homeSpy.mockRestore();
    for (const name of ['RAVEN_CONFIG_DIR', 'RAVEN_TOKEN', 'RAVEN_API_URL', 'LIVQENO_API_URL', 'SWALVO_API_URL']) {
      delete process.env[name];
    }
    await rm(home, { recursive: true, force: true });
  });

  it('defaults to ~/.livqeno', () => {
    expect(livqenoHomeDir()).toBe(join(home, '.livqeno'));
  });

  it('reads ~/.raven files when ~/.livqeno has none, and writes to ~/.livqeno without touching ~/.raven', async () => {
    await mkdir(join(home, '.raven'));
    await writeFile(
      join(home, '.raven', 'config.json'),
      JSON.stringify({ apiUrl: 'https://old.example', currentProject: 'p1' }),
    );
    await writeFile(
      join(home, '.raven', 'credentials.json'),
      JSON.stringify({ token: 't', email: 'a@example.com', apiUrl: 'https://old.example', createdAt: 'x' }),
    );

    expect(await readCliConfig()).toEqual({ apiUrl: 'https://old.example', currentProject: 'p1' });
    expect((await readCredentials())?.email).toBe('a@example.com');

    await updateCliConfig({ currentProject: 'p2' });
    expect(JSON.parse(await readFile(join(home, '.livqeno', 'config.json'), 'utf8')).currentProject).toBe('p2');
    expect(JSON.parse(await readFile(join(home, '.raven', 'config.json'), 'utf8')).currentProject).toBe('p1');
    expect((await readCliConfig()).currentProject).toBe('p2');
    // Credentials are still found in ~/.raven after config moved over.
    expect((await readCredentials())?.email).toBe('a@example.com');

    await clearCredentials();
    expect(await readCredentials()).toBeUndefined();
  });

  it('reads ~/.swalvo files (the previous name) when ~/.livqeno has none, and prefers them over ~/.raven', async () => {
    await mkdir(join(home, '.swalvo'));
    await mkdir(join(home, '.raven'));
    await writeFile(join(home, '.swalvo', 'config.json'), JSON.stringify({ apiUrl: 'https://swalvo.example' }));
    await writeFile(join(home, '.raven', 'config.json'), JSON.stringify({ apiUrl: 'https://raven.example' }));
    await writeFile(
      join(home, '.swalvo', 'credentials.json'),
      JSON.stringify({ token: 't', email: 's@example.com', apiUrl: 'https://swalvo.example', createdAt: 'x' }),
    );

    expect((await readCliConfig()).apiUrl).toBe('https://swalvo.example');
    expect((await readCredentials())?.email).toBe('s@example.com');

    await clearCredentials();
    expect(await readCredentials()).toBeUndefined();
  });

  it('honours $RAVEN_CONFIG_DIR with one deprecation notice', () => {
    process.env.RAVEN_CONFIG_DIR = join(home, 'custom');
    expect(livqenoHomeDir()).toBe(join(home, 'custom'));
    expect(livqenoHomeDir()).toBe(join(home, 'custom'));
    expect(stderr.filter((line) => line.includes('RAVEN_CONFIG_DIR is deprecated'))).toHaveLength(1);
  });

  it('reads the older names, with $LIVQENO_* > $LIVQENO_* > $RAVEN_* precedence', async () => {
    process.env.RAVEN_TOKEN = 'raven-token';
    expect(credentialsFromEnv('http://api')?.token).toBe('raven-token');
    process.env.SWALVO_TOKEN = 'livqeno-token';
    expect(credentialsFromEnv('http://api')?.token).toBe('livqeno-token');
    process.env.LIVQENO_TOKEN = 'livqeno-token';
    expect(credentialsFromEnv('http://api')?.token).toBe('livqeno-token');

    process.env.RAVEN_API_URL = 'https://raven.example';
    expect((await readCliConfig()).apiUrl).toBe('https://raven.example');
    process.env.SWALVO_API_URL = 'https://livqeno.example';
    expect((await readCliConfig()).apiUrl).toBe('https://livqeno.example');
    process.env.LIVQENO_API_URL = 'https://livqeno.example';
    expect((await readCliConfig()).apiUrl).toBe('https://livqeno.example');
  });

  it('warns about $RAVEN_* once, and never about $LIVQENO_* or $LIVQENO_*', () => {
    process.env.LIVQENO_TOKEN = 'a';
    process.env.SWALVO_API_URL = 'https://livqeno.example';
    expect(credentialsFromEnv('http://api')?.token).toBe('a');
    expect(stderr.join('')).toBe('');

    delete process.env.LIVQENO_TOKEN;
    process.env.RAVEN_TOKEN = 'old';
    credentialsFromEnv('http://api');
    credentialsFromEnv('http://api');
    const warnings = stderr.join('').split('\n').filter(Boolean);
    expect(warnings).toEqual(['Warning: $RAVEN_TOKEN is deprecated; set $LIVQENO_TOKEN instead.']);
  });

  it('falls back to a raven.json project link, preferring livqeno.json', async () => {
    await writeFile(join(home, 'raven.json'), JSON.stringify({ project: 'legacy' }));
    expect(await readProjectConfig(home)).toEqual({ project: 'legacy' });
    await writeFile(join(home, 'livqeno.json'), JSON.stringify({ project: 'current' }));
    expect(await readProjectConfig(home)).toEqual({ project: 'current' });
  });

  it('falls back to a swalvo.json project link, ahead of raven.json', async () => {
    await writeFile(join(home, 'raven.json'), JSON.stringify({ project: 'raven' }));
    await writeFile(join(home, 'swalvo.json'), JSON.stringify({ project: 'swalvo' }));
    expect(await readProjectConfig(home)).toEqual({ project: 'swalvo' });
  });
});
