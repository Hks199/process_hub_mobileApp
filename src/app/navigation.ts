/** Presentation only. The backend authorizes every request. */
export function navigationFor(role: string): string[] {
  if (!['MD', 'PC', 'AH', 'AE', 'BH', 'BE', 'OH', 'OE', 'VDR', 'DISCOM'].includes(role)) return [];
  return [
    'PIPELINE',
    ...(['MD', 'PC', 'AH'].includes(role) ? ['CUSTOMERS'] : []),
    ...(role === 'MD' ? ['TEAM', 'VALUES'] : []),
    'DASHBOARD',
    ...(['MD', 'PC'].includes(role) ? ['MASTER'] : []),
    'NOTIFICATIONS',
    'PROFILE',
  ];
}
