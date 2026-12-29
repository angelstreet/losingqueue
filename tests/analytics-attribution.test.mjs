import test from 'node:test';
import assert from 'node:assert/strict';
import { shareAttribution } from '../src/promotion/analytics.js';

const BASE = 'https://example.test/';
const attribution = query => shareAttribution(`${BASE}${query}`);

test('keeps every allowed source', () => {
  for (const source of ['x', 'youtube', 'reddit', 'discord', 'whatsapp', 'facebook']) {
    assert.equal(attribution(`?utm_source=${source}`).source, source);
  }
});

test('falls back to direct for an unknown, empty or missing source', () => {
  for (const query of ['?utm_source=tiktok', '?utm_source=', '?utm_source', '?utm_campaign=player_share']) {
    assert.equal(attribution(query).source, 'direct', query);
  }
});

test('keeps the allowed campaigns', () => {
  for (const campaign of ['player_share', 'official_daily']) {
    assert.equal(attribution(`?utm_campaign=${campaign}`).campaign, campaign);
  }
});

test('falls back to unknown for an unknown, empty or missing campaign', () => {
  for (const query of ['?utm_campaign=spring_sale', '?utm_campaign=', '?utm_campaign', '?utm_source=x']) {
    assert.equal(attribution(query).campaign, 'unknown', query);
  }
});

test('maps source and campaign together, ignoring other parameters and the fragment', () => {
  assert.deepEqual(attribution('?ref=a&utm_campaign=official_daily&utm_source=reddit#top'), { source: 'reddit', campaign: 'official_daily' });
});

test('uses both fallbacks for URLs without a query string', () => {
  for (const url of ['https://example.test', BASE, `${BASE}path/page`, `${BASE}?`, `${BASE}#utm_source=x&utm_campaign=player_share`]) {
    assert.deepEqual(shareAttribution(url), { source: 'direct', campaign: 'unknown' }, url);
  }
});

test('matches values case-sensitively', () => {
  for (const query of ['?utm_source=X&utm_campaign=PLAYER_SHARE', '?utm_source=YouTube&utm_campaign=Official_Daily']) {
    assert.deepEqual(attribution(query), { source: 'direct', campaign: 'unknown' }, query);
  }
});

test('matches parameter names case-sensitively', () => {
  assert.deepEqual(attribution('?UTM_SOURCE=x&Utm_Campaign=player_share'), { source: 'direct', campaign: 'unknown' });
});

test('ignores scheme and host casing', () => {
  assert.deepEqual(shareAttribution('HTTPS://EXAMPLE.TEST/?utm_source=x&utm_campaign=player_share'), { source: 'x', campaign: 'player_share' });
});

test('does not trim padded values', () => {
  assert.deepEqual(attribution('?utm_source=%20x&utm_campaign=player_share+'), { source: 'direct', campaign: 'unknown' });
});

test('uses the first value of a repeated parameter', () => {
  assert.equal(attribution('?utm_source=x&utm_source=reddit').source, 'x');
  assert.equal(attribution('?utm_source=tiktok&utm_source=reddit').source, 'direct');
});
