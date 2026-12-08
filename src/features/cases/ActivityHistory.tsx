import React from 'react';
import { Text, View } from 'react-native';
import type { Case } from '../../types';
import { styles as s } from '../../styles';
import { label } from '../../utils/format';
import { activityActor, activityFields, assignmentFields, type ActivityField } from './activity';

function Details({ title, fields }: { title: string; fields: ActivityField[] }) {
  if (!fields.length) return null;
  return <View style={s.activityChanges}><Text style={s.teamKicker}>{title.toUpperCase()}</Text>{fields.map((field,index)=><View key={`${field.label}-${index}`} style={{marginTop:8}}><Text style={s.muted}>{field.label}</Text><Text style={s.activityValue}>{field.value}</Text></View>)}</View>;
}
export function ActivityHistory({ history }: { history: Case['history'] }) {
  return <View style={s.card}><Text style={s.teamKicker}>CASE TIMELINE</Text><Text style={s.teamCardHeading}>Activity history ({history.length})</Text><Text style={s.muted}>Review updates, assignments and changes to this case.</Text>{!history.length?<Text style={s.empty}>No activity recorded yet.</Text>:history.slice().reverse().map(entry=>{
    const assignment=assignmentFields(entry);
    return <View key={entry._id} style={s.activityEntry}><View style={s.activityHeading}><Text style={s.cardTitle}>{entry.toStatus?label(entry.toStatus):label(entry.kind)}</Text><Text style={s.muted}>{new Date(entry.at).toLocaleString()}</Text></View><Text style={s.muted}>{activityActor(entry)}</Text>{!!entry.remark&&<Text style={s.activityRemark}>{entry.remark}</Text>}{assignment?<Details title="Assignment" fields={assignment}/>:<><Details title="Before" fields={activityFields(entry.before)}/><Details title="After" fields={activityFields(entry.after)}/></>}</View>;
  })}</View>;
}
