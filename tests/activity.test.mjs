import test from 'node:test';
import assert from 'node:assert/strict';
import { activityActor, activityFields, assignmentFields } from '../src/features/cases/activity.ts';

test('activity displays names and safely formats history without database identifiers', () => {
 const id='507f1f77bcf86cd799439011';
 assert.equal(activityActor({kind:'NOTE',actor:id}),'Unknown user');
 assert.equal(activityActor({kind:'NOTE',actor:null,actorName:'Original name',actorRole:'AH'}),'Original name (Admin Head)');
 assert.equal(activityActor({kind:'NOTE',actor:null,actorName:'Bank user',actorRole:'DISCOM'}),'Bank user (Bank and Discom Head (BDH))');
 assert.deepEqual(assignmentFields({kind:'ASSIGNMENT',before:{role:'AE'},after:{role:'AE',userId:id,userName:'Anita'}}),[{label:'Previous Admin Executive',value:'Unassigned'},{label:'Assigned Admin Executive',value:'Anita'}]);
 assert.equal(assignmentFields({kind:'ASSIGNMENT',after:{role:'AE',userId:id}})[1].value,'Unknown user');
 const fields=activityFields({status:'LOAN_APPROVED',createdBy:id,document:id,material:{_id:id,name:'Panel',quantity:2},paid:true});
 assert.deepEqual(fields,[{label:'Status',value:'LOAN APPROVED'},{label:'Material ? Name',value:'Panel'},{label:'Material ? Quantity',value:'2'},{label:'Paid',value:'Yes'}]);
 assert(!JSON.stringify(fields).includes(id));
});
