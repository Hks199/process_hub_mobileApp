/** Presentation only. The backend authorizes every request. */
export function navigationFor(role: string): string[] {
  if (!['MD', 'PC', 'AH', 'AE', 'BH', 'BE', 'OH', 'OE', 'VDR', 'DISCOM', 'CP', 'RM'].includes(role)) return [];
  return [
    'PIPELINE',
    ...(['MD', 'PC', 'AH'].includes(role) ? ['CUSTOMERS'] : []),
    ...(role === 'MD' ? ['TEAM'] : []),
    'DASHBOARD',
    ...(['MD', 'PC'].includes(role) ? ['MASTER'] : []),
    'QUERIES',
    'NOTIFICATIONS',
    'PROFILE',
  ];
}
