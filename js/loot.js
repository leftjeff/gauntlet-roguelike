'use strict';

// ===== LOOT GENERATION =====
function generateLoot(x, y, floorNum) {
  let rarityRoll = Math.random();
  let rarity;
  if (rarityRoll < 0.55) rarity = 'common';
  else if (rarityRoll < 0.82) rarity = 'uncommon';
  else if (rarityRoll < 0.95) rarity = 'rare';
  else rarity = 'legendary';
  const type = LOOT_TYPES[Math.floor(Math.random() * LOOT_TYPES.length)];
  const ri = RARITY_NAMES.indexOf(rarity);
  const name = LOOT_NAMES[type][ri];
  const mult = RARITY_MULT[rarity];
  const baseVal = 3 + floorNum * 1.5;
  let bonus = Math.round(baseVal * mult);
  return { x, y, type, rarity, name, bonus, collected: false, w: TILE * 0.6, h: TILE * 0.6 };
}

// ===== SHOP GENERATION =====
function generateShop() {
  shopItems = [];
  for (let i = 0; i < 6; i++) {
    const type = LOOT_TYPES[i % 4];
    let rarityRoll = Math.random();
    let rarity;
    if (rarityRoll < 0.3) rarity = 'uncommon';
    else if (rarityRoll < 0.7) rarity = 'rare';
    else rarity = 'legendary';
    const ri = RARITY_NAMES.indexOf(rarity);
    const name = LOOT_NAMES[type][ri];
    const mult = RARITY_MULT[rarity];
    const baseVal = 5 + floor * 2;
    let bonus = Math.round(baseVal * mult);
    let cost = Math.round(bonus * 8 + ri * 30 + floor * 10);
    shopItems.push({ type, rarity, name, bonus, cost, bought: [false, false, false, false] });
  }
  const healthCost = 50 + floor * 15;
  shopItems.push({ type: 'food', rarity: 'uncommon', name: 'Hearty Meal', bonus: 200, cost: healthCost, bought: [false, false, false, false] });
  shopItems.push({ type: 'potion', rarity: 'rare', name: 'Mega Potion', bonus: 1, cost: healthCost + 30, bought: [false, false, false, false] });
}
