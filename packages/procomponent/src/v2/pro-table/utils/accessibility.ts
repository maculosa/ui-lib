/**
 * 在弹层内按下 Escape 时关闭弹层，并把焦点还给触发按钮。
 * @param event 键盘事件
 * @param trigger 弹层触发按钮
 * @param close 关闭弹层的回调
 */
export function closePopoverOnEscape(
  event: KeyboardEvent,
  trigger: HTMLButtonElement | null,
  close: () => void,
): void {
  if (event.key !== 'Escape') return
  event.preventDefault()
  event.stopPropagation()
  close()
  trigger?.focus()
}
