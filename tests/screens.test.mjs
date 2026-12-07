import test from 'node:test';
import assert from 'node:assert/strict';
import { filterLoadedCases } from '../src/features/cases/pipeline.ts';
import { dashboardFilterFields } from '../src/features/dashboard/filters.ts';

test('pipeline searches only loaded cases and applies the stage filter', () => {
  const cases = [
    { _id: '1', status: 'BANK_LOAN', customer: { customerName: 'Asha', customerCode: 'PH-01', mobileNumber: '98765' } },
    { _id: '2', status: 'ADMIN_REVIEW', customer: { customerName: 'Asha Patel', customerCode: 'PH-02', mobileNumber: '12345' } },
    { _id: '3', status: 'BANK_LOAN', customer: null },
  ];
  assert.deepEqual(filterLoadedCases(cases, ' ASHA ', 'BANK_LOAN').map(item => item._id), ['1']);
  assert.deepEqual(filterLoadedCases(cases, 'ph-02', 'ALL').map(item => item._id), ['2']);
  assert.deepEqual(filterLoadedCases(cases, '987', 'ALL').map(item => item._id), ['1']);
  assert.deepEqual(filterLoadedCases(cases, '', 'BANK_LOAN').map(item => item._id), ['1', '3']);
  assert.deepEqual(filterLoadedCases(cases, 'missing', 'ALL'), []);
});

test('finance filters are shown only to backend-authorized roles', () => {
  for (const role of ['MD', 'PC', 'AH', 'BH', 'BE']) assert(dashboardFilterFields(role).some(([key]) => key === 'disbursement'));
  for (const role of ['AE', 'OH', 'OE', 'VDR', 'DISCOM', 'UNKNOWN']) assert(!dashboardFilterFields(role).some(([key]) => key === 'disbursement'));
});
