#!/usr/bin/env node
/**
 * App Store Connect API로 Hangul Step IAP 상품 3개를 자동 생성합니다.
 *
 * Usage:
 *   node scripts/create-iap.mjs
 *
 * 필요한 .env 키:
 *   APP_STORE_CONNECT_KEY_ID
 *   APP_STORE_CONNECT_ISSUER_ID
 *   APP_STORE_CONNECT_API_KEY_PATH
 */

import fs from 'node:fs/promises';
import path from 'node:path';
import url from 'node:url';
import { createSign } from 'node:crypto';

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));

// ── 환경변수 로드 ─────────────────────────────────────────────────────────────
async function loadEnv() {
  const envPath = path.resolve(__dirname, '../.env');
  const raw = await fs.readFile(envPath, 'utf8');
  for (const line of raw.split('\n')) {
    const m = line.match(/^([^#=]+)=(.*)$/);
    if (m) process.env[m[1].trim()] = m[2].trim();
  }
}

// ── JWT 생성 (ES256) ──────────────────────────────────────────────────────────
async function makeJwt() {
  const keyId      = process.env.APP_STORE_CONNECT_KEY_ID;
  const issuerId   = process.env.APP_STORE_CONNECT_ISSUER_ID;
  const p8Path     = `/Users/chriskim/Desktop/Total/api키/apple connect api fastlane/AuthKey_RWM8WTKAA2.p8`;
  const privateKey = await fs.readFile(p8Path, 'utf8');

  const header  = Buffer.from(JSON.stringify({ alg: 'ES256', kid: keyId, typ: 'JWT' })).toString('base64url');
  const now     = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ iss: issuerId, iat: now, exp: now + 1200, aud: 'appstoreconnect-v1' })).toString('base64url');
  const data    = `${header}.${payload}`;
  const sign    = createSign('SHA256');
  sign.update(data);
  const sig = sign.sign({ key: privateKey, dsaEncoding: 'ieee-p1363' }).toString('base64url');
  return `${data}.${sig}`;
}

// ── API 호출 ──────────────────────────────────────────────────────────────────
async function api(jwt, method, endpoint, body) {
  const res = await fetch(`https://api.appstoreconnect.apple.com/v1${endpoint}`, {
    method,
    headers: {
      Authorization: `Bearer ${jwt}`,
      'Content-Type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) {
    const msg = json.errors?.[0]?.detail ?? JSON.stringify(json);
    throw new Error(`${method} ${endpoint} → ${res.status}: ${msg}`);
  }
  return json;
}

// ── 앱 ID 조회 ────────────────────────────────────────────────────────────────
async function getAppId(jwt) {
  const data = await api(jwt, 'GET', '/apps?filter[bundleId]=com.cykinter.hangulstep');
  const app  = data.data?.[0];
  if (!app) throw new Error('App not found. App Store Connect에 앱이 등록됐는지 확인하세요.');
  console.log(`✅ 앱 확인: ${app.attributes.name} (${app.id})`);
  return app.id;
}

// ── 구독 그룹 생성 ────────────────────────────────────────────────────────────
async function createSubscriptionGroup(jwt, appId) {
  console.log('📦 구독 그룹 생성 중...');
  const data = await api(jwt, 'POST', '/subscriptionGroups', {
    data: {
      type: 'subscriptionGroups',
      attributes: { referenceName: 'Hangul Step Premium' },
      relationships: { app: { data: { type: 'apps', id: appId } } },
    },
  });
  console.log(`✅ 구독 그룹 생성: ${data.data.id}`);
  return data.data.id;
}

// ── 구독 상품 생성 ────────────────────────────────────────────────────────────
async function createSubscription(jwt, groupId, { productId, name, period }) {
  console.log(`  ➕ ${name} 생성 중...`);
  const data = await api(jwt, 'POST', '/subscriptions', {
    data: {
      type: 'subscriptions',
      attributes: {
        productId,
        name,
        subscriptionPeriod: period,
        reviewNote: 'Korean language learning app subscription.',
      },
      relationships: { group: { data: { type: 'subscriptionGroups', id: groupId } } },
    },
  });
  const subId = data.data.id;

  // 가격 설정
  await api(jwt, 'POST', '/subscriptionPrices', {
    data: {
      type: 'subscriptionPrices',
      attributes: { startDate: null, preserveCurrentPrice: false },
      relationships: {
        subscription:   { data: { type: 'subscriptions', id: subId } },
        subscriptionPricePoint: { data: { type: 'subscriptionPricePoints', id: period === 'ONE_MONTH' ? '1' : '2' } },
      },
    },
  }).catch(() => {}); // 가격 포인트 API는 별도 설정 필요 — 무시하고 수동 설정 안내

  console.log(`  ✅ ${name} 생성 완료 (Product ID: ${productId})`);
  return subId;
}

// ── Non-Consumable IAP 생성 ───────────────────────────────────────────────────
async function createNonConsumable(jwt, appId) {
  console.log('  ➕ Lifetime IAP 생성 중...');
  const res = await fetch(`https://api.appstoreconnect.apple.com/v2/inAppPurchases`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${jwt}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      data: {
        type: 'inAppPurchases',
        attributes: {
          productId: 'hangul_step_lifetime',
          name: 'Hangul Step Lifetime',
          inAppPurchaseType: 'NON_CONSUMABLE',
          reviewNote: 'One-time purchase for lifetime premium access.',
        },
        relationships: { app: { data: { type: 'apps', id: appId } } },
      },
    }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(`POST /v2/inAppPurchases → ${res.status}: ${data.errors?.[0]?.detail ?? JSON.stringify(data)}`);
  console.log(`  ✅ Lifetime IAP 생성 완료 (Product ID: hangul_step_lifetime)`);
  return data.data.id;
}

// ── 메인 ──────────────────────────────────────────────────────────────────────
async function main() {
  await loadEnv();
  console.log('🔑 JWT 생성 중...');
  const jwt   = await makeJwt();
  const appId = await getAppId(jwt);

  // Monthly, Annual은 이미 생성됨 — Lifetime만 생성
  await createNonConsumable(jwt, appId);

  console.log();
  console.log('🎉 완료! App Store Connect에서 확인하세요:');
  console.log('   Monetization → Subscriptions (Monthly, Annual)');
  console.log('   Monetization → In-App Purchases (Lifetime)');
  console.log();
  console.log('⚠️  가격은 App Store Connect에서 각 상품 → Pricing에서 직접 설정하세요:');
  console.log('   Monthly: $6.99 / Annual: $39.99 / Lifetime: $89.99');
}

main().catch((err) => {
  console.error('❌', err.message);
  process.exit(1);
});
