#!/usr/bin/env node
// Fails unless the PR's package.json version is a higher semver than the base branch's.
// Usage: node check-version-bump.js <base-version> <head-version>

const [base, head] = process.argv.slice(2);

function parse(v) {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(v || '');
  if (!m) {
    console.error(`::error::"${v}" is not a MAJOR.MINOR.PATCH version.`);
    process.exit(1);
  }
  return m.slice(1).map(Number);
}

const b = parse(base);
const h = parse(head);
const cmp = h.map((n, i) => n - b[i]).find((d) => d !== 0) || 0;

if (cmp > 0) {
  console.log(`Version bumped: ${base} -> ${head}`);
} else {
  console.error(
    `::error file=package.json::Version must be bumped above ${base} (found ${head}). ` +
      'Update "version" in package.json before merging to main.'
  );
  process.exit(1);
}
