export type ClassValue = string | false | null | undefined;

/** 조건부 className 합치기 */
export function cx(...values: ClassValue[]): string {
  return values.filter(Boolean).join(' ');
}
