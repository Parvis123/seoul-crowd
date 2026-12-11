/** What VoiceOver says for a direction plate, which it reads as one thing: its line, its way, its verdict, and what is ahead when there is something to say. */
export function plateLabel({ line, way, verdict, ahead }: { line: string; way: string; verdict: string; ahead: string | null }): string {
  return [line, way, verdict, ahead].filter(Boolean).join('. ')
}
