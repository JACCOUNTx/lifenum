#!/usr/bin/env node
/**
 * Read-only diagnostic for the iOS submission: prints version state, review
 * detail completeness (demo account), attached build, encryption declaration and
 * localisation completeness so a stalled review can be triaged quickly.
 *
 *   node scripts/asc-doctor.mjs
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

const key = fs.readFileSync(KEY_PATH, 'utf8');
const now = Math.floor(Date.now() / 1000);
const b64 = (value) => Buffer.from(JSON.stringify(value)).toString('base64url');
const unsigned = `${b64({ alg: 'ES256', kid: KEY_ID, typ: 'JWT' })}.${b64({
  iss: ISSUER,
  iat: now - 30,
  exp: now + 900,
  aud: 'appstoreconnect-v1',
})}`;
const signer = crypto.createSign('SHA256');
signer.update(unsigned);
const token = `${unsigned}.${signer.sign({ key, dsaEncoding: 'ieee-p1363' }).toString('base64url')}`;

async function api(pathname) {
  const res = await fetch(`https://api.appstoreconnect.apple.com${pathname}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) return { error: `${res.status} ${await res.text()}` };
  return res.json();
}

const versions = await api(
  `/v1/apps/${APP_ID}/appStoreVersions?filter[platform]=IOS&limit=5&include=build`,
);
if (versions.error) {
  console.error(versions.error);
  process.exit(1);
}

for (const version of versions.data ?? []) {
  const attrs = version.attributes;
  const build = (versions.included ?? []).find((item) => item.id === version.relationships?.build?.data?.id);
  console.log(`\n=== ${attrs.versionString} | ${attrs.appStoreState} ===`);
  console.log(`  platform=${attrs.platform} releaseType=${attrs.releaseType}`);
  console.log(`  created=${attrs.createdDate} copyState=${attrs.appVersionState ?? '-'}`);
  console.log(`  build=${build ? `${build.attributes.version} (${build.attributes.processingState})` : 'none'}`);
  console.log(`  downloadable=${attrs.downloadable} reviewType=${attrs.reviewType ?? '-'}`);

  const details = await api(`/v1/appStoreVersions/${version.id}/appStoreReviewDetail`);
  const detail = details.data;
  if (details.error) console.log(`  reviewDetail: ${details.error.slice(0, 200)}`);
  else if (!detail) console.log('  reviewDetail: MISSING');
  else {
    const d = detail.attributes;
    console.log(`  reviewDetail: demoRequired=${d.demoAccountRequired} demoUser=${d.demoAccountName || '(empty)'} demoPass=${d.demoAccountPassword ? 'set' : '(empty)'}`);
    console.log(`  contact=${d.contactFirstName ?? ''} ${d.contactLastName ?? ''} ${d.contactEmail ?? ''} ${d.contactPhone ?? ''}`);
    console.log(`  notes=${(d.notes ?? '').slice(0, 80)}`);
  }

  const locs = await api(`/v1/appStoreVersions/${version.id}/appStoreVersionLocalizations?limit=20`);
  for (const loc of locs.data ?? []) {
    const l = loc.attributes;
    console.log(`  loc ${l.locale}: desc=${l.description ? l.description.length : 0}ch keywords=${l.keywords ? l.keywords.length : 0} whatsNew=${l.whatsNew ? l.whatsNew.length : 0} support=${l.supportUrl ? 'y' : 'n'} marketing=${l.marketingUrl ? 'y' : 'n'}`);
  }
}

const builds = await api(`/v1/builds?filter[app]=${APP_ID}&limit=5&sort=-uploadedDate`);
for (const b of builds.data ?? []) {
  console.log(`build ${b.attributes.version} | ${b.attributes.processingState} | expired=${b.attributes.expired} | ${b.attributes.uploadedDate}`);
}

const appInfos = await api(`/v1/apps/${APP_ID}/appInfos?include=ageRatingDeclaration,appInfoLocalizations`);
for (const info of appInfos.data ?? []) {
  console.log(`appInfo ${info.id} state=${info.attributes.appStoreState} kids=${info.attributes.kidFriendly ?? '-'}`);
}
for (const inc of appInfos.included ?? []) {
  if (inc.type === 'ageRatingDeclaration') {
    console.log(`ageRating: ${JSON.stringify(inc.attributes).slice(0, 400)}`);
  }
}
