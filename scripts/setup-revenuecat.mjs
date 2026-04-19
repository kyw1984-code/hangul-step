#!/usr/bin/env node
/**
 * RevenueCat 프로젝트에 Entitlement + Products를 자동 설정합니다.
 *
 * Usage:
 *   node scripts/setup-revenuecat.mjs
 */

const RC_SECRET = 'sk_DFZDXStkepBJOXyVrmceCzdNjSFIJ';
const BASE = 'https://api.revenuecat.com/v2';

const PRODUCTS = [
  { store: 'app_store',  storeId: 'hangul_step_monthly',  type: 'subscription' },
  { store: 'app_store',  storeId: 'hangul_step_annual',   type: 'subscription' },
  { store: 'app_store',  storeId: 'hangul_step_lifetime', type: 'non_consumable' },
  { store: 'play_store', storeId: 'hangul_step_monthly',  type: 'subscription' },
  { store: 'play_store', storeId: 'hangul_step_annual',   type: 'subscription' },
  { store: 'play_store', storeId: 'hangul_step_lifetime', type: 'non_consumable' },
];

async function rc(method, path, body) {
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${RC_SECRET}`,
      'Content-Type': 'application/json',
      'X-Is-Internal': 'true',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json();
  if (!res.ok) {
    const msg = json.message ?? json.error ?? JSON.stringify(json);
    throw new Error(`${method} ${path} → ${res.status}: ${msg}`);
  }
  return json;
}

async function main() {
  // 1. 프로젝트 목록 조회
  console.log('🔍 RevenueCat 프로젝트 조회 중...');
  const projects = await rc('GET', '/projects');
  const project = projects.items?.[0];
  if (!project) throw new Error('프로젝트가 없습니다. RevenueCat 대시보드에서 프로젝트를 먼저 생성하세요.');
  const projectId = project.id;
  console.log(`✅ 프로젝트: ${project.name} (${projectId})`);

  // 2. 앱 목록 조회
  const apps = await rc('GET', `/projects/${projectId}/apps`);
  const iosApp     = apps.items?.find(a => a.type === 'app_store');
  const androidApp = apps.items?.find(a => a.type === 'play_store');
  console.log(`✅ iOS 앱: ${iosApp?.name ?? '없음'} (${iosApp?.id ?? '-'})`);
  console.log(`✅ Android 앱: ${androidApp?.name ?? '없음'} (${androidApp?.id ?? '-'})`);

  // 3. Entitlement 생성
  console.log('\n📋 Entitlement 생성 중...');
  let entitlement;
  try {
    entitlement = await rc('POST', `/projects/${projectId}/entitlements`, {
      lookup_key: 'premium',
      display_name: 'Hangul Step Premium',
    });
    console.log(`✅ Entitlement 생성: premium (${entitlement.id})`);
  } catch (e) {
    if (e.message.includes('409') || e.message.toLowerCase().includes('already')) {
      const list = await rc('GET', `/projects/${projectId}/entitlements`);
      entitlement = list.items?.find(e => e.lookup_key === 'premium');
      console.log(`ℹ️  Entitlement 이미 존재: premium (${entitlement?.id})`);
    } else throw e;
  }

  // 4. 상품 생성 + Entitlement 연결
  console.log('\n🛒 상품 등록 중...');
  for (const p of PRODUCTS) {
    const appId = p.store === 'app_store' ? iosApp?.id : androidApp?.id;
    if (!appId) { console.log(`  ⚠️  ${p.store} 앱 없음 — ${p.storeId} 스킵`); continue; }

    let product;
    try {
      product = await rc('POST', `/projects/${projectId}/products`, {
        store_identifier: p.storeId,
        type: p.type,
        app_id: appId,
      });
      console.log(`  ✅ [${p.store}] ${p.storeId} 생성 (${product.id})`);
    } catch (e) {
      if (e.message.includes('409') || e.message.toLowerCase().includes('already')) {
        const list = await rc('GET', `/projects/${projectId}/products?store_identifier=${p.storeId}&app_id=${appId}`);
        product = list.items?.[0];
        console.log(`  ℹ️  [${p.store}] ${p.storeId} 이미 존재 (${product?.id})`);
      } else { console.warn(`  ❌ [${p.store}] ${p.storeId}: ${e.message}`); continue; }
    }

    // Entitlement에 연결
    if (product?.id && entitlement?.id) {
      try {
        await rc('POST', `/projects/${projectId}/entitlements/${entitlement.id}/products`, {
          data: [{ type: 'products', id: product.id }],
        });
        console.log(`     └─ premium entitlement 연결 완료`);
      } catch (e) {
        if (e.message.includes('409') || e.message.toLowerCase().includes('already')) {
          console.log(`     └─ 이미 연결됨`);
        } else console.warn(`     └─ 연결 실패: ${e.message}`);
      }
    }
  }

  console.log('\n🎉 RevenueCat 설정 완료!');
  console.log('   대시보드에서 확인: Products · Entitlements · Offerings');
}

main().catch(err => { console.error('❌', err.message); process.exit(1); });
