import assert from 'node:assert/strict';
import { quotationDefaults, refreshQuotationDefaults } from '../src/features/cases/quotationDefaults.ts';

const customer = { customerName: 'Customer', mobileNumber: '9999999999', requiredCapacityKW: 3, systemType: 'On Grid', phase: 'Single', category: 'Residential', rate: '150000.50', panelBrand: 'Brand', panelQuantity: '6', panelCapacity: '550', panelTechnology: 'Mono', directInverter: 'Yes', batteryInverter: 'No', paymentMode: 'Cash', salesPersonName: 'Advisor', salesPersonMobile: '8888888888', remark: 'Contact first' };
const defaults = quotationDefaults(customer, 'Current user');
assert.equal(defaults.price, '150000.50');
assert.equal(defaults.phase, 'Single');
assert.equal(defaults.category, 'Residential');
assert.equal(defaults.panel, 'Brand 6 x 550 Mono');
assert.equal(defaults.inverter, 'Rhino Solar Direct Inverter');
assert.equal(defaults.advisor, 'Advisor');
assert.equal(defaults.advisorPhone, '8888888888');
const next = quotationDefaults({ ...customer, phase: 'Three', rate: '175000' }, 'Current user');
const refreshed = refreshQuotationDefaults({ ...defaults, price: '155000' }, defaults, next);
assert.equal(refreshed.phase, 'Three');
assert.equal(refreshed.price, '155000');
assert.equal(quotationDefaults({ ...customer, rate: undefined }, 'Current user').price, '');
