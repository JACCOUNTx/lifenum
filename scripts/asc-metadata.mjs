#!/usr/bin/env node
/**
 * Pushes App Store Connect metadata for a prepared version WITHOUT submitting it.
 *
 *   node scripts/asc-metadata.mjs store/metadata/1.2.0.json
 *   node scripts/asc-metadata.mjs store/metadata/1.2.0.json --dry-run
 *
 * Creates the version when missing, then writes version localizations
 * (description / keywords / promotional text / what's new), the app-info
 * name + subtitle and the App Review Notes with the demo account.
 * Screenshots and the build are left untouched so they can be replaced or
 * attached before `release:submit` runs.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const KEY_PATH =
  process.env.ASC_KEY_PATH ?? path.join(ROOT, '.keys', 'ios', 'AuthKey_QND8GYRV9M.p8');
const KEY_ID = process.env.ASC_KEY_ID ?? 'QND8GYRV9M';
const ISSUER = process.env.ASC_ISSUER_ID ?? '9fe22de0-d888-402a-ba6b-a6ef13e0d6e7';
const APP_ID = process.env.ASC_APP_ID ?? '6825182736';

const args = process.argv.slice(2);
const file = args.find((arg) => !arg.startsWith('--'));
const dryRun = args.includes('--dry-run');

if (!file) {
  console.error('Usage: node scripts/asc-metadata.mjs <metadata.json> [--dry-run]');
  process.exit(1);
}

function fail(message) {
  console.error(`\n✖ ${message}\n`);
  process.exit(1);
}

function jwt() {
  if (!fs.existsSync(KEY_PATH)) fail(`App Store Connect API key not found: ${KEY_PATH}`);
  const key = fs.readFileSync(KEY_PATH, 'utf8');
  const now = Math.floor(Date.now() / 1000);
  const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
  const data = `${b64({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' })}.${b64({
    iss: ISSUER,
    iat: now,
    exp: now + 900,
    aud: 'appstoreconnect-v1',
  })}`;
  return `${data}.${crypto
    .sign('sha256', Buffer.from(data), { key, dsaEncoding: 'ieee-p1363' })
    .toString('base64url')}`;
}

async function api(pathname, options = {}) {
  const response = await fetch(`https://api.appstoreconnect.apple.com${pathname}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${jwt()}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    body = text;
  }
  return { status: response.status, ok: response.status < 300, body };
}

async function apiOrFail(pathname, options = {}, context = '') {
  const result = await api(pathname, options);
  if (!result.ok) {
    fail(`${context || pathname} failed (${result.status}):\n${JSON.stringify(result.body).slice(0, 900)}`);
  }
  return result.body;
}

const meta = JSON.parse(fs.readFileSync(path.resolve(ROOT, file), 'utf8'));
const targetVersion = meta.version;
const locales = Object.keys(meta.locales ?? {});

const LIMITS = { description: 4000, keywords: 100, promotionalText: 170, whatsNew: 4000 };
for (const locale of locales) {
  const copy = meta.locales[locale];
  for (const [field, limit] of Object.entries(LIMITS)) {
    const value = copy[field];
    if (value === undefined) continue;
    if ([...value].length > limit) {
      fail(`${locale}.${field} is ${[...value].length} characters, limit is ${limit}`);
    }
  }
  if (copy.appInfo?.subtitle && [...copy.appInfo.subtitle].length > 30) {
    fail(`${locale} subtitle exceeds 30 characters`);
  }
  if (copy.appInfo?.name && [...copy.appInfo.name].length > 30) {
    fail(`${locale} name exceeds 30 characters`);
  }
}

console.log(`Metadata file: ${file}`);
console.log(`Target version: ${targetVersion}`);
console.log(`Locales: ${locales.join(', ')}`);
if (dryRun) console.log('DRY RUN — nothing will be written.\n');

const versions = await apiOrFail(
  `/v1/apps/${APP_ID}/appStoreVersions?limit=50&fields[appStoreVersions]=versionString,appStoreState,createdDate`,
  {},
  'read app versions',
);
const existingVersions = versions.data ?? [];
const previous = existingVersions
  .filter((item) => item.attributes.versionString !== targetVersion)
  .sort((a, b) => (b.attributes.createdDate ?? '').localeCompare(a.attributes.createdDate ?? ''))[0];
let version = existingVersions.find((item) => item.attributes.versionString === targetVersion);

if (version) {
  console.log(`Version exists: ${version.id} (${version.attributes.appStoreState})`);
} else if (dryRun) {
  console.log(`Version ${targetVersion} would be created.`);
} else {
  const created = await api('/v1/appStoreVersions', {
    method: 'POST',
    body: JSON.stringify({
      data: {
        type: 'appStoreVersions',
        attributes: {
          platform: 'IOS',
          versionString: targetVersion,
          copyright: meta.copyright ?? `${new Date().getFullYear()} MARLLEE CONCEPT LIMITED`,
          releaseType: meta.releaseType ?? 'AFTER_APPROVAL',
        },
        relationships: { app: { data: { type: 'apps', id: APP_ID } } },
      },
    }),
  });
  if (!created.ok && created.status === 409) {
    const inReview = existingVersions.find((item) =>
      ['WAITING_FOR_REVIEW', 'IN_REVIEW'].includes(item.attributes.appStoreState),
    );
    fail(
      `App Store Connect will not create ${targetVersion} yet because ` +
        `${inReview ? `${inReview.attributes.versionString} (${inReview.attributes.appStoreState}) ` : 'another version '}` +
        'is still in review.\n' +
        'Only one version can be editable at a time. Re-run this command once that review finishes\n' +
        '(approved or rejected) — the metadata file and this script are ready.',
    );
  }
  if (!created.ok) fail(`create app store version failed (${created.status}): ${JSON.stringify(created.body).slice(0, 700)}`);
  version = { id: created.data.id, attributes: { appStoreState: 'PREPARE_FOR_SUBMISSION' } };
  console.log(`Created version ${targetVersion} (${version.id})`);
}

if (dryRun) {
  for (const locale of locales) {
    const copy = meta.locales[locale];
    console.log(
      `  ${locale}: description ${[...copy.description].length}ch, keywords ${[...copy.keywords].length}ch, promo ${[...copy.promotionalText].length}ch, whatsNew ${[...copy.whatsNew].length}ch`,
    );
  }
  console.log(`  review notes: ${[...meta.reviewNotes].length}ch`);
  console.log('\nDry run complete. Nothing written.');
  process.exit(0);
}

// ---- version localization: description / keywords / promo / whats new ----
const localizationBody = await apiOrFail(
  `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=50`,
  {},
  'read version localizations',
);
const existingLocales = new Map(
  (localizationBody.data ?? []).map((item) => [item.attributes.locale, item.id]),
);

console.log('\nVersion localizations');
for (const locale of locales) {
  const copy = meta.locales[locale];
  const attributes = {
    description: copy.description,
    keywords: copy.keywords,
    promotionalText: copy.promotionalText,
    supportUrl: copy.supportUrl,
    whatsNew: copy.whatsNew,
  };
  const id = existingLocales.get(locale);
  if (id) {
    const baseAttributes = {
      description: copy.description,
      keywords: copy.keywords,
      promotionalText: copy.promotionalText,
      supportUrl: copy.supportUrl,
    };
    let patched = await api(`/v1/appStoreVersionLocalizations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        data: {
          type: 'appStoreVersionLocalizations',
          id,
          attributes: { ...baseAttributes, whatsNew: copy.whatsNew },
        },
      }),
    });
    if (!patched.ok && patched.status === 409 && JSON.stringify(patched.body).includes('whatsNew')) {
      // Apple locks "What's New" until the app has at least one approved version;
      // the first release never displays it, so update the rest and move on.
      patched = await api(`/v1/appStoreVersionLocalizations/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          data: { type: 'appStoreVersionLocalizations', id, attributes: baseAttributes },
        }),
      });
      console.log(`  ${locale}: whatsNew locked (first release) — other fields updated`);
    }
    console.log(
      `  ${locale}: ${patched.ok ? 'updated' : `failed ${patched.status} ${JSON.stringify(patched.body).slice(0, 400)}`}`,
    );
  } else {
    const created = await api('/v1/appStoreVersionLocalizations', {
      method: 'POST',
      body: JSON.stringify({
        data: {
          type: 'appStoreVersionLocalizations',
          attributes: { locale, ...attributes },
          relationships: {
            appStoreVersion: { data: { type: 'appStoreVersions', id: version.id } },
          },
        },
      }),
    });
    console.log(`  ${locale}: ${created.ok ? 'created' : `failed ${created.status} ${JSON.stringify(created.body).slice(0, 400)}`}`);
  }
}

// ---- app info: name + subtitle (app-level, may be locked while in review) ----
console.log('\nApp info (name / subtitle)');
const infos = await apiOrFail(
  `/v1/apps/${APP_ID}/appInfos?limit=5`,
  {},
  'read app infos',
);
const info = (infos.data ?? [])[0];
if (!info) {
  console.log('  ! no app info found');
} else {
  console.log(`  app info state: ${info.attributes.appStoreState}`);
  const infoLocs = await apiOrFail(
    `/v1/appInfos/${info.id}/appInfoLocalizations?limit=20`,
    {},
    'read app info localizations',
  );
  const infoLocales = new Map(
    (infoLocs.data ?? []).map((item) => [item.attributes.locale, item.id]),
  );
  for (const locale of locales) {
    const copy = meta.locales[locale].appInfo;
    if (!copy) continue;
    const id = infoLocales.get(locale);
    if (!id) {
      const created = await api('/v1/appInfoLocalizations', {
        method: 'POST',
        body: JSON.stringify({
          data: {
            type: 'appInfoLocalizations',
            attributes: { locale, name: copy.name, subtitle: copy.subtitle },
            relationships: { appInfo: { data: { type: 'appInfos', id: info.id } } },
          },
        }),
      });
      console.log(`  ${locale}: ${created.ok ? 'created' : `failed ${created.status} ${JSON.stringify(created.body).slice(0, 300)}`}`);
      continue;
    }
    const patched = await api(`/v1/appInfoLocalizations/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({
        data: { type: 'appInfoLocalizations', id, attributes: { name: copy.name, subtitle: copy.subtitle } },
      }),
    });
    if (patched.ok) {
      console.log(`  ${locale}: updated`);
    } else if (patched.status === 409) {
      console.log(
        `  ${locale}: locked (version in review) — change name/subtitle after 1.1.0 is approved`,
      );
    } else {
      console.log(`  ${locale}: failed ${patched.status} ${JSON.stringify(patched.body).slice(0, 300)}`);
    }
  }
}

// ---- review notes ----
console.log('\nApp Review Notes');
const contact = await readContact(previous?.id);
const detailBody = await api(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`);
const reviewAttributes = {
  notes: meta.reviewNotes,
  demoAccountRequired: meta.demoAccount?.required ?? true,
  ...(meta.demoAccount?.name ? { demoAccountName: meta.demoAccount.name } : {}),
  ...(meta.demoAccount?.password ? { demoAccountPassword: meta.demoAccount.password } : {}),
  ...contact,
};
if (detailBody.ok && detailBody.body?.data) {
  const id = detailBody.body.data.id;
  const patched = await api(`/v1/appStoreReviewDetails/${id}`, {
    method: 'PATCH',
    body: JSON.stringify({ data: { type: 'appStoreReviewDetails', id, attributes: reviewAttributes } }),
  });
  console.log(`  ${patched.ok ? `updated ${id}` : `failed ${patched.status} ${JSON.stringify(patched.body).slice(0, 400)}`}`);
} else {
  const created = await api('/v1/appStoreReviewDetails', {
    method: 'POST',
    body: JSON.stringify({
      data: {
        type: 'appStoreReviewDetails',
        attributes: reviewAttributes,
        relationships: {
          appStoreVersion: { data: { type: 'appStoreVersions', id: version.id } },
        },
      },
    }),
  });
  console.log(`  ${created.ok ? 'created' : `failed ${created.status} ${JSON.stringify(created.body).slice(0, 400)}`}`);
}

// ---- verify ----
const verify = await apiOrFail(
  `/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=50`,
  {},
  'verify localizations',
);
console.log('\nVerification');
for (const item of verify.data ?? []) {
  const a = item.attributes;
  console.log(
    `  ${a.locale}: desc ${(a.description ?? '').length}ch | keywords ${(a.keywords ?? '').length}ch | promo ${(a.promotionalText ?? '').length}ch | whatsNew ${(a.whatsNew ?? '').length}ch | support ${a.supportUrl ? 'y' : 'n'}`,
  );
}
const verifyDetail = await api(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`);
const savedNotes = verifyDetail.body?.data?.attributes?.notes ?? '';
console.log(`  review notes: ${savedNotes.length}ch, demo ${verifyDetail.body?.data?.attributes?.demoAccountName ?? '—'}`);
console.log(`  version state: ${version.attributes.appStoreState ?? 'PREPARE_FOR_SUBMISSION'}`);
console.log('\nNothing was submitted. Replace screenshots, attach the build, then run release:submit.\n');

async function readContact(versionId) {
  if (!versionId) return {};
  const detail = await api(`/v1/appStoreVersions/${versionId}/appStoreReviewDetail`);
  const source = detail.body?.data?.attributes;
  if (!source) return {};
  return {
    ...(source.contactFirstName ? { contactFirstName: source.contactFirstName } : {}),
    ...(source.contactLastName ? { contactLastName: source.contactLastName } : {}),
    ...(source.contactPhone ? { contactPhone: source.contactPhone } : {}),
    ...(source.contactEmail ? { contactEmail: source.contactEmail } : {}),
  };
}
