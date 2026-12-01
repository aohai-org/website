/** Details of the current build, injected by astro.config.mjs. */
export interface BuildInfo {
  version: string;
  number: string;
  commit: string;
  time: string;
}

export const build = import.meta.env.BUILD_INFO as unknown as BuildInfo;

/** e.g. "1 Dec 2026, 14:05", in Nigerian time. */
export const buildTime = new Intl.DateTimeFormat('en-NG', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Africa/Lagos',
}).format(new Date(build.time));

/** e.g. "Version 0.1.0, build 14 (8eae27e), 1 Dec 2026, 14:05" */
export const buildLabel = `Version ${build.version}, build ${build.number} (${build.commit}), ${buildTime}`;
