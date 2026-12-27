/**
 * V5 原创矢量图标集（零系统 Emoji）
 * 12 枚切片贴纸图标 + 20 枚答题选项图标（全部内联 <svg>，墨线描边 + 朱红/钴蓝/暖赭点彩）
 */
(function (global) {
  'use strict';

  function svg(inner, sizeAttr) {
    return '<svg class="v5-ico" ' + (sizeAttr || '') + ' viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="#1A1B1E" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + inner + '</svg>';
  }

  var RAW = {
    'slice_water': '<rect x="18" y="5" width="12" height="5" rx="1.5" fill="#1E4D8C"/><path d="M16 11h16l2 27a4 4 0 0 1-4 4H18a4 4 0 0 1-4-4l2-27Z" fill="#F5EFE4"/><path d="M14.9 23c3-2 6 2 9 0s6-2 9.2 0L34.3 38a3.8 3.8 0 0 1-3.8 4H17.5a3.8 3.8 0 0 1-3.8-4l1.2-15Z" fill="#4E8FD6"/><path d="M18 17h4M18 20h4M26 45v-6" stroke-width="1.8"/>',
    'slice_sleep': '<path d="M8 29c0-4 3-7 7-7 1-4 5-7 9-7 5 0 9 4 9 9 0 1 0 2-.5 3 3 1 5 3 5 6 0 4-3 6-7 6H14c-4 0-6-2-6-5v-5Z" fill="#F8F3EA"/><path d="M14 27c2-2 5-2 7 0" stroke-width="2"/><path d="M30 7h8l-8 10h8M21 4h6l-6 8h6" stroke="#1E4D8C" stroke-width="2.2"/>',
    'slice_coffee': '<path d="M14 15h20l-2 26a4 4 0 0 1-4 3.5H20a4 4 0 0 1-4-3.5L14 15Z" fill="#F5EFE4"/><path d="M16 23h16l-1.3 18H17.3L16 23Z" fill="#8A5A3C"/><rect x="13" y="11" width="22" height="4.5" rx="2" fill="#1A1B1E"/><path d="M30 5l-3 10" stroke-width="2.6" stroke="#DC4A2D"/><rect x="19" y="26" width="4" height="4" transform="rotate(12 19 26)" fill="#CFE6FF" stroke-width="1.4"/><rect x="25" y="32" width="4" height="4" transform="rotate(-10 25 32)" fill="#CFE6FF" stroke-width="1.4"/><path d="M8 18v8M5 20v4M40 18v8M43 20v4" stroke-width="1.8" stroke="#1E4D8C"/>',
    'slice_game': '<rect x="5" y="21" width="38" height="15" rx="7.5" fill="#F5EFE4"/><path d="M14 25v7M10.5 28.5h7" stroke-width="2.6"/><circle cx="31" cy="27" r="2.6" fill="#DC4A2D" stroke="none"/><circle cx="35.5" cy="31" r="2.6" fill="#1E4D8C" stroke="none"/><circle cx="35" cy="10" r="7" fill="#F8F3EA"/><path d="M35 6v4l3 2" stroke-width="2"/>',
    'slice_opc': '<path d="M24 4c5 5 7 11 7 18l-7 5-7-5c0-7 2-13 7-18Z" fill="#F5EFE4"/><path d="M24 4c3 5 4 11 4 18h-8c0-7 1-13 4-18Z" fill="#DC4A2D" stroke="none"/><circle cx="24" cy="16" r="3" fill="#CFE6FF"/><path d="M17 25l-5 6 8-2M31 25l5 6-8-2"/><path d="M16 34h16v5a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4v-5Z" fill="#D99B26"/><circle cx="20" cy="42" r="2" fill="#1A1B1E" stroke="none"/><circle cx="28" cy="42" r="2" fill="#1A1B1E" stroke="none"/>',
    'slice_token': '<path d="M11 21h26v11a8 8 0 0 1-8 8h-10a8 8 0 0 1-8-8V21Z" fill="#D99B26"/><path d="M9 21h30" stroke-width="3"/><path d="M9 20c0-3 4-3 4 0M35 20c0-3 4-3 4 0"/><rect x="18" y="7" width="12" height="12" rx="2" fill="#DC4A2D" transform="rotate(12 24 13)"/><path d="M15 13c1-3 3-5 5-6M30 11c2 1 3 3 4 5" stroke="#6B46C1" stroke-width="2.2"/><path d="M17 31h14" stroke-width="2"/>',
    'slice_report': '<path d="M24 4l15 6v12c0 10-7 17-15 21-8-4-15-11-15-21V10l15-6Z" fill="#F5EFE4"/><rect x="14" y="16" width="20" height="14" rx="2" fill="#CFE6FF"/><path d="M18 21h8M18 25h12" stroke-width="2"/><path d="M34 6l-8 17 5-1-3 10 11-15-5 1 4-12Z" fill="#DC4A2D" stroke-width="1.8"/>',
    'slice_watch': '<path d="M13 16c0-4 3-7 7-7h8c4 0 7 3 7 7v2c3 1 5 4 5 8v12a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V26c0-4 2-7 5-8v-2Z" fill="#D99B26"/><rect x="14" y="22" width="20" height="12" rx="2" fill="#F5EFE4"/><path d="M24 10l2 4 4.5.6-3.2 3.2.8 4.5-4.1-2.1-4.1 2.1.8-4.5-3.2-3.2L22 14l2-4Z" fill="#DC4A2D" stroke-width="1.6"/><path d="M9 30v6M39 32v5" stroke-width="2"/>',
    'slice_build': '<path d="M14 8h20v10c0 8-4 12-10 13-6-1-10-5-10-13V8Z" fill="#D99B26"/><path d="M14 11H8c0 7 3 10 8 10M34 11h6c0 7-3 10-8 10"/><path d="M24 31v6M16 39h16v4H16z" fill="#F5EFE4"/><path d="M24 14l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7L24 14Z" fill="#FFF6DC" stroke-width="1.8"/><path d="M36 33l5 5M41 33l-5 5" stroke-width="2.2" stroke="#1E4D8C"/>',
    'slice_body': '<rect x="5" y="19" width="7" height="10" rx="2" fill="#1E4D8C"/><rect x="36" y="19" width="7" height="10" rx="2" fill="#1E4D8C"/><rect x="12" y="16" width="5" height="16" rx="1.5" fill="#DC4A2D"/><rect x="31" y="16" width="5" height="16" rx="1.5" fill="#DC4A2D"/><rect x="17" y="21" width="14" height="6" fill="#F5EFE4"/><path d="M24 5v5M11 8l3 3M37 8l-3 3" stroke="#D99B26" stroke-width="2.4"/>',
    'slice_survive': '<path d="M24 4l15 6v12c0 10-7 17-15 21-8-4-15-11-15-21V10l15-6Z" fill="#F5EFE4"/><circle cx="24" cy="21" r="10" fill="#DC4A2D" stroke="none"/><text x="24" y="25" text-anchor="middle" font-size="11" font-weight="900" fill="#FFF6DC" stroke="none" font-family="Arial, Helvetica, sans-serif">100</text><path d="M16 36l5-5M32 36l-5-5" stroke-width="2"/>',
    'slice_explore': '<path d="M24 12c-7 0-12 5-12 12 0 4 2 7 5 9v5h14v-5c3-2 5-5 5-9 0-7-5-12-12-12Z" fill="#FFF6DC"/><path d="M20 38h8v3h-8zM21 41v2h6v-2" fill="#5A554E"/><path d="M24 21c-4-3-7-2-8-1 2 0 5 1 6 5M24 21c4-3 7-2 8-1-2 0-5 1-6 5" stroke="#1E4D8C" stroke-width="2.2"/><path d="M24 18v8" stroke-width="2"/><circle cx="37" cy="12" r="5" fill="#F5EFE4"/><path d="M37 8l2 4-2 4-2-4 2-4Z" fill="#DC4A2D" stroke-width="1.4"/>',

    'mantra_noburn': '<path d="M24 41C12 33 7 26 7 18a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 8-5 15-17 23Z" fill="#F5EFE4"/><path d="M17 22l5 5 9-10" stroke="#1E4D8C" stroke-width="3"/><path d="M33 7c1 3 4 3 4 6s-3 5-5 3c-2 2-4-1-3-4 1-2 3-3 4-5Z" fill="#DC4A2D" stroke-width="1.6"/>',
    'mantra_holdon': '<circle cx="24" cy="24" r="18" fill="#F5EFE4"/><path d="M15 22h5M28 22h5" stroke-width="2.6"/><path d="M18 31c4 1 8 1 12 0" stroke-width="2.4"/><path d="M36 9c1 2 3 3 3 5s-2 3-3 3-2-1-2-3 1-3 2-5Z" fill="#1E4D8C" stroke="none"/><path d="M8 12l3 1M40 13l-3 1" stroke-width="2"/>',
    'mantra_hang': '<path d="M24 3l5 9 10-2-5 9 7 7-10 1-2 10-7-7-7 7-2-10-10-1 7-7-5-9 10 2 5-9Z" fill="#D99B26" stroke-width="2"/><path d="M24 14l10 9h-6v11h-8V23h-6l10-9Z" fill="#FFF6DC" stroke-width="2"/>',
    'mantra_love': '<path d="M24 40C12 32 7 25 7 17a9 9 0 0 1 17-4 9 9 0 0 1 17 4c0 8-5 15-17 23Z" fill="#F7A8CE"/><path d="M24 30c-5-4-8-7-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 4-3 7-8 11Z" fill="#DC4A2D" stroke-width="1.8"/><path d="M6 24c2 6 6 10 10 13M42 24c-2 6-6 10-10 13" stroke-width="2.2" stroke="#1E4D8C"/>',
    'gacha_pity': '<circle cx="24" cy="27" r="15" fill="#D99B26"/><path d="M18 6c2-3 10-3 12 0M24 5v4" stroke-width="2.4"/><path d="M22 14l-3 8 6 1-4 8 9-10-6-1 4-6" stroke="#1A1B1E" stroke-width="2.2"/>',
    'gacha_lucky': '<path d="M24 4l5.5 13.5L43 23l-13.5 5.5L24 42l-5.5-13.5L5 23l13.5-5.5L24 4Z" fill="#D99B26"/><path d="M24 14l3 7 7 2-7 2-3 7-3-7-7-2 7-2 3-7Z" fill="#FFF6DC" stroke-width="1.6"/><path d="M38 5l1.5 3.5L43 10l-3.5 1.5L38 15l-1.5-3.5L33 10l3.5-1.5L38 5Z" fill="#DC4A2D" stroke-width="1.4"/>',
    'gacha_short': '<rect x="10" y="8" width="28" height="32" rx="4" fill="#F5EFE4"/><rect x="15" y="15" width="18" height="4" rx="2" fill="#CFE6FF"/><rect x="15" y="23" width="14" height="4" rx="2" fill="#DC4A2D"/><path d="M15 31h6" stroke-width="2"/><path d="M36 11c1.5 2 4 3.5 4 6s-2.5 4-4 4-4-1.5-4-4 2.5-4 4-6Z" fill="#1E4D8C" stroke="none"/>',
    'gacha_f2p': '<path d="M9 36c10 2 22-4 28-22-12-1-26 4-28 22Z" fill="#9CCB7A"/><path d="M9 36c8-8 16-14 24-18" stroke-width="2"/><circle cx="33" cy="33" r="9" fill="#D99B26"/><path d="M33 27v12M29.5 30.5c2-1.5 7-1.5 7 1s-7 1-7 3.5 5 2.5 7 1" stroke-width="1.8" stroke="#FFF6DC"/>',
    'recharge_gym': '<g transform="rotate(-32 24 24)"><rect x="4" y="20" width="6" height="9" rx="2" fill="#1E4D8C"/><rect x="38" y="20" width="6" height="9" rx="2" fill="#1E4D8C"/><rect x="10" y="17" width="5" height="15" rx="1.5" fill="#DC4A2D"/><rect x="33" y="17" width="5" height="15" rx="1.5" fill="#DC4A2D"/><rect x="15" y="22" width="18" height="5" fill="#F5EFE4"/></g>',
    'recharge_bed': '<rect x="6" y="22" width="30" height="12" rx="4" fill="#F5EFE4"/><path d="M8 34v6M34 34v6M6 30h34v8" stroke-width="2.4"/><rect x="10" y="17" width="12" height="8" rx="3" fill="#CFE6FF"/><path d="M36 7c4 1 6 4 5 8-3 0-6-2-7-5" fill="#D99B26"/><path d="M39 5l-5 10" stroke-width="2"/>',
    'recharge_snack': '<path d="M8 24h32c0 10-7 16-16 16S8 34 8 24Z" fill="#DC4A2D"/><path d="M10 30c5 2 9-2 14 0s9 2 14 0" stroke="#FFF6DC" stroke-width="2"/><path d="M14 18c3-2 5 2 8 0s5-2 8 0 5 2 8 0" stroke-width="2.2"/><path d="M21 6l14 6-14 6V6Z" fill="#1E4D8C" stroke-width="1.6"/>',
    'recharge_grind': '<rect x="5" y="20" width="38" height="18" rx="3" fill="#F5EFE4"/><path d="M10 25h4M17 25h4M24 25h4M31 25h4M13 30h4M20 30h4M27 30h4M34 30h2" stroke-width="2"/><path d="M37 6c4 1 6 4 5 8-3 0-6-2-7-5" fill="#D99B26"/><path d="M40 4l-5 10" stroke-width="2"/>',
    'meeting_applause': '<path d="M13 26l6-11c1-2 4-1 3 1l-3 7 9-12c2-2 4 0 3 2l-8 12" stroke-width="2.4"/><path d="M18 31l8-11c2-2 4 0 3 2l-6 10" stroke-width="2.4"/><path d="M27 35l7-9c2-2 4 0 3 2l-6 10" stroke-width="2.4"/><path d="M22 41c7 1 14-3 18-10" stroke-width="2.4"/><path d="M33 11l3-3M39 16l4-1M38 23h4" stroke="#DC4A2D" stroke-width="2.4"/>',
    'meeting_shield': '<path d="M24 5l14 5v11c0 9-6 16-14 20-8-4-14-11-14-20V10l14-5Z" fill="#F5EFE4"/><path d="M18 23c0-4 3-6 6-6s6 2 6 6-3 6-6 6" stroke="#1E4D8C" stroke-width="2.4"/><path d="M24 17v12M18 23h12" stroke-width="2.2"/>',
    'meeting_ddl': '<circle cx="24" cy="27" r="14" fill="#F5EFE4"/><path d="M20 5h8M24 5v6M36 13l3-3" stroke-width="2.4"/><path d="M25 15l-6 13h6l-2 11 9-14h-6l3-10Z" fill="#DC4A2D" stroke-width="1.8"/>',
    'meeting_sunday': '<rect x="7" y="10" width="34" height="31" rx="4" fill="#F5EFE4"/><path d="M7 18h34M15 6v7M33 6v7" stroke-width="2.4"/><path d="M17 29c2-3 6-3 8 0 2-3 6-3 8 0" stroke="#1E4D8C" stroke-width="2.4"/><circle cx="35" cy="10" r="4" fill="#DC4A2D"/>',
    'wish_rich': '<path d="M17 14c-2-3 1-6 4-6h6c3 0 6 3 4 6l-3 5h-8l-3-5Z" fill="#D99B26"/><path d="M14 19h20l4 14c1 5-3 9-8 9H18c-5 0-9-4-8-9l4-14Z" fill="#D99B26"/><path d="M24 24l2 5 5 .5-4 3.5 1 5-4-2.8-4 2.8 1-5-4-3.5 5-.5 2-5Z" fill="#FFF6DC" stroke-width="1.6"/><path d="M10 10l2 4 4 .5-3 2.5 1 4-4-2.2-3 2.2 1-4-3-2.5 4-.5 1-4Z" fill="#DC4A2D" stroke-width="1.4"/>',
    'wish_peace': '<path d="M32 6c-12 2-20 10-20 21 0 8 6 14 14 14 3 0 6-1 8-2-10-1-15-7-15-15 0-7 5-13 13-18Z" fill="#F5EFE4"/><path d="M28 30c2-4 8-4 10 0 3 0 5 2 5 5H20c0-3 3-5 8-5Z" fill="#CFE6FF"/><path d="M9 14l2 3 3 .5M13 8l4 3" stroke="#D99B26" stroke-width="2"/>',
    'wish_fit': '<path d="M24 42c-8-6-12-11-12-17 0-4 3-7 6-7 3 0 4 2 6 4 2-2 3-4 6-4 3 0 6 3 6 7 0 6-4 11-12 17Z" fill="#DC4A2D"/><path d="M24 14c0-4 3-7 6-8 0 4-2 6-6 8Z" fill="#D99B26" stroke-width="1.8"/><path d="M8 22c1 5 4 9 8 12M40 22c-1 5-4 9-8 12" stroke-width="2.2" stroke="#1E4D8C"/>',
    'wish_free': '<path d="M6 22L42 8 30 40l-8-10-6 6 1-9L6 22Z" fill="#CFE6FF"/><path d="M17 27L42 8" stroke-width="2"/>',
    'wish_koi': '<path d="M6 24c8-12 22-14 32-8 4 2 6 2 8 0-1 6-4 10-8 12-10 6-22 4-32-4Z" fill="#DC4A2D"/><path d="M14 22c5-4 11-5 16-3" stroke="#FFF6DC" stroke-width="2.2"/><path d="M38 16l6-4M38 32l6 4" stroke-width="2.2" stroke="#1E4D8C"/><circle cx="18" cy="23" r="2.4" fill="#FFF6DC" stroke="none"/><path d="M27 11l3 5-5-1 2-4Z" fill="#D99B26" stroke-width="1.6"/><path d="M9 34c3-2 6-2 9 0M12 39c3-2 6-2 9 0" stroke="#1E4D8C" stroke-width="2" stroke="#56F0FF"/>'
  };

  // 选项 key → 贴纸图标别名（避免重复绘制）
  var ALIAS = {
    'fuel-water': 'slice_water', 'fuel-sleep': 'slice_sleep', 'fuel-coffee': 'slice_coffee', 'fuel-game': 'slice_game',
    'ai-opc': 'slice_opc', 'ai-token': 'slice_token', 'ai-report': 'slice_report', 'ai-watch': 'slice_watch',
    'win-build': 'slice_build', 'win-body': 'slice_body', 'win-survive': 'slice_survive', 'win-explore': 'slice_explore'
  };
  var CACHE = {};
  Object.keys(RAW).forEach(function (k) { CACHE[k] = svg(RAW[k]); });
  Object.keys(ALIAS).forEach(function (k) { CACHE[k] = CACHE[ALIAS[k]]; });

  var FALLBACK = svg('<path d="M24 6l5 13 13 5-13 5-5 13-5-13-13-5 13-5 5-13Z" fill="#D99B26"/>');

  function resolve(id) {
    if (CACHE[id]) return CACHE[id];
    var norm = String(id || '').replace(/-/g, '_');
    if (CACHE[norm]) return CACHE[norm];
    if (norm === 'win_build') return CACHE['slice_build'];
    if (norm === 'win_body') return CACHE['slice_body'];
    if (norm === 'win_survive') return CACHE['slice_survive'];
    if (norm === 'win_explore') return CACHE['slice_explore'];
    return FALLBACK;
  }

  function getRawSvg(id) {
    var norm = String(id || '').replace(/-/g, '_');
    if (ALIAS[norm]) norm = ALIAS[norm];
    if (ALIAS[id]) norm = ALIAS[id];
    var inner = RAW[norm] || RAW['slice_water'];
    return svg(inner, 'width="48" height="48"');
  }

  global.GachaEmblems = {
    getSvg: resolve,
    getSliceSvg: resolve,
    getRawSvg: getRawSvg
  };
})(window);
