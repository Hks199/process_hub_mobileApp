import { roleActivity } from '../src/features/cases/activityScope.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import { filterLoadedCases } from '../src/features/cases/pipeline.ts';
import { dashboardFilterFields } from '../src/features/dashboard/filters.ts';
import { stageCounts, workflowStages } from '../src/features/cases/stages.ts';
import { presetCaseDates, validateCaseDates, casePageQuery } from '../src/features/cases/dateFilter.ts';

test('stage overview counts the current page and retains new server stages', () => {
  const counts = stageCounts([{status:'BANK_LOAN'}, {status:'BANK_LOAN'}, {status:'FUTURE_STAGE'}]);
  assert.equal(counts.length, workflowStages.length + 2);
  assert.equal(counts.find(item => item.status === 'BANK_LOAN').count, 2);
  assert.equal(counts.find(item => item.status === 'ADMIN_REVIEW').count, 0);
  assert.equal(counts.find(item => item.status === 'FUTURE_STAGE').count, 1);
});

test('stage overview uses role-visible stages and includes visible legacy cases', () => {
  const counts = stageCounts([{status:'BANK_LOAN'}], ['BANK_LOAN_DONE', 'DISBURSEMENT_SUBMITTED']);
  assert.deepEqual(counts.map(item=>item.status), ['BANK_LOAN_DONE','DISBURSEMENT_SUBMITTED','BANK_LOAN']);
  assert.ok(!counts.some(item=>item.status==='INSTALLATION_DONE'));
});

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
  for (const role of ['MD', 'PC', 'AH', 'BH', 'BE', 'DISCOM']) assert(dashboardFilterFields(role).some(([key]) => key === 'disbursement'));
  for (const role of ['AE', 'OH', 'OE', 'VDR', 'UNKNOWN']) assert(!dashboardFilterFields(role).some(([key]) => key === 'disbursement'));
});

test('date presets use inclusive UTC days and keep filters on subsequent pages', () => {
  const now=new Date('2026-01-01T00:01:00Z');
  assert.deepEqual(presetCaseDates('today',now),{from:'2026-01-01',to:'2026-01-01'});
  assert.deepEqual(presetCaseDates('week',now),{from:'2025-12-26',to:'2026-01-01'});
  assert.deepEqual(presetCaseDates('month',now),{from:'2025-12-03',to:'2026-01-01'});
  assert.equal(validateCaseDates({from:'2026-02-30',to:''}),'Enter valid calendar dates.');
  assert.equal(validateCaseDates({from:'2026-02-02',to:'2026-02-01'}),'From date must not be after to date.');
  const params=new URLSearchParams(casePageQuery({from:'2026-01-01',to:'2026-01-10'},'test-cursor','vendor-id'));
  assert.equal(params.get('from'),'2026-01-01');assert.equal(params.get('to'),'2026-01-10');assert.equal(params.get('cursor'),'test-cursor');assert.equal(params.get('vendor'),'vendor-id');
});

test('activity history shows role stages, assignments and related-role work', () => {
  const entries = [
    {kind:'STATUS',fromStatus:'ADMIN_REVIEW',toStatus:'NAME_CHANGE',actorRole:'AE'},
    {kind:'NOTE',actorRole:'AH'},
    {kind:'STATUS',fromStatus:'SEND_TO_VENDOR',toStatus:'MATERIAL_DISPATCHED',actorRole:'VDR'},
    {kind:'ASSIGNMENT',actorRole:'BH',after:{role:'BE'}},
    {kind:'NOTE',actorRole:'DISCOM'},
    {kind:'NOTE',actorRole:'OE'}
  ];
  assert.deepEqual(roleActivity(entries,'MD',[]),entries);
  assert.deepEqual(roleActivity(entries,'PC',[]),entries);
  assert.deepEqual(roleActivity(entries,'BE',['NAME_CHANGE']),[entries[0],entries[1],entries[3]]);
  assert.deepEqual(roleActivity(entries,'BH',['NAME_CHANGE']),[entries[0],entries[1],entries[3],entries[4]]);
  assert.deepEqual(roleActivity(entries,'DISCOM',['NAME_CHANGE']),[entries[0],entries[1],entries[3],entries[4]]);
  assert.deepEqual(roleActivity(entries,'OE',['MATERIAL_DISPATCHED']),[entries[2],entries[3],entries[4],entries[5]]);
});
