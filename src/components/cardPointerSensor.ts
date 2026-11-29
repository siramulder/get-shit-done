import { PointerSensor, type DraggableNode, type PointerSensorOptions } from '@dnd-kit/core'
import type { PointerEvent } from 'react'

const CONTROLS = 'button, a, input, textarea, select'

// A pointer drag may start anywhere on a card except on its own controls. Two markers adjust that:
// - `[data-no-drag]`: an area being edited (the due-date editor, or the whole row while its title is edited).
//   No drag starts anywhere inside it, empty space and the drag handle included.
// - `[data-drag-surface]`: a control that still counts as card surface (the title button: press and move drags
//   the row, press and release edits the title).
// Apart from those, the drag handle is the one control a drag may start from.
export class CardPointerSensor extends PointerSensor {
  static activators = [
    {
      eventName: 'onPointerDown' as const,
      handler: (
        { nativeEvent: event }: PointerEvent,
        { onActivation }: PointerSensorOptions,
        context?: { active: DraggableNode },
      ): boolean => {
        if (!event.isPrimary || event.button !== 0) return false
        const target = event.target instanceof Element ? event.target : null
        if (target?.closest('[data-no-drag]')) return false
        const control = target?.closest(CONTROLS) ?? null
        const allowed = control === context?.active.activatorNode.current || control?.hasAttribute('data-drag-surface')
        if (control && !allowed) return false
        onActivation?.({ event })
        return true
      },
    },
  ]
}
