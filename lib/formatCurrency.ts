export function formatMMK(amount: number): string {
  return `${new Intl.NumberFormat('en-US').format(amount)} Ks`;
}