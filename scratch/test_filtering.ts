import { filterMockProducts } from '../src/services/mockData.js';

console.log('--- TEST 1: NBFC ---');
const nbfcResult = filterMockProducts('give me best nbfc to invest in with high rates');
console.log('NBFC results (expected type NBFC):');
console.log(nbfcResult.slice(0, 3).map(p => ({ name: p.name, type: p.type, rates: p.rates_range })));

console.log('\n--- TEST 2: BANK ---');
const bankResult = filterMockProducts('show me best banks');
console.log('Bank results (expected type BANK):');
console.log(bankResult.slice(0, 3).map(p => ({ name: p.name, type: p.type, rates: p.rates_range })));

console.log('\n--- TEST 3: Specific Brand ---');
const bajajResult = filterMockProducts('tell me about bajaj finance');
console.log('Bajaj result (expected Bajaj Finance Ltd):');
console.log(bajajResult.map(p => ({ name: p.name, type: p.type })));
