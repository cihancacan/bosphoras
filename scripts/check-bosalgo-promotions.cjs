const {test}=require('node:test');
const assert=require('node:assert/strict');
const {promotionLabel,promotionLocales,validateCustomLabels}=require('../lib/travel/bosAlgoPromotions');
test('BosAlgo detected badge has a translation for every locale',()=>{for(const locale of promotionLocales)assert.ok(promotionLabel('bosalgo_detected',locale));assert.equal(promotionLabel('bosalgo_detected','fr'),'Prix détecté par BosAlgo™');});
test('custom translations require all locales and exact source',()=>{const labels=Object.fromEntries(promotionLocales.map(locale=>[locale,'Offer '+locale]));labels.fr='Offre spéciale';assert.deepEqual(validateCustomLabels(labels,'Offre spéciale'),labels);assert.equal(validateCustomLabels(labels,'Autre offre'),null);delete labels.en;assert.equal(validateCustomLabels(labels,'Offre spéciale'),null);assert.equal(promotionLabel('custom','en','Offre spéciale'), '');assert.equal(promotionLabel('custom','en','Offre spéciale',{en:'Special offer'}),'Special offer');});
