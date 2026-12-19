import { useEffect, useRef } from 'react';

export function ModalDialog({
  open,
  onClose,
  labelledBy,
  className,
  closeOnBackdrop = true,
  children,
}: {
  open: boolean;
  onClose: () => void;
  labelledBy: string;
  className: string;
  closeOnBackdrop?: boolean;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const invokerRef = useRef<HTMLElement | null>(null);
  const pressedOutsideRef = useRef(false);
  const dragRef = useRef<{
    startY: number;
    startTime: number;
    currentY: number;
    dragging: boolean;
    canDrag: boolean;
  } | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.style.transform = '';
    dialog.style.transition = '';
    if (open) {
      if (!dialog.open) {
        const active = document.activeElement;
        invokerRef.current = active instanceof HTMLElement ? active : null;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open', '');
      }
    } else if (dialog.open) {
      dialog.close();
      const invoker = invokerRef.current;
      invokerRef.current = null;
      if (invoker && invoker.isConnected) {
        invoker.focus();
      }
    }
  }, [open]);

  const isOutside = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const r = dialog.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDialogElement>) => {
    if (!closeOnBackdrop || e.touches.length !== 1) return;
    const dialog = dialogRef.current;
    if (!dialog) return;
    const touch = e.touches[0];
    const rect = dialog.getBoundingClientRect();
    const inHeaderZone = touch.clientY - rect.top <= 72;
    const target = e.target instanceof HTMLElement ? e.target : null;
    const scrollParent = target?.closest('.detail-body, .modal-sheet-body, .editor-scroll') as HTMLElement | null;
    const atScrollTop = !scrollParent || scrollParent.scrollTop <= 0;
    dragRef.current = {
      startY: touch.clientY,
      startTime: performance.now(),
      currentY: 0,
      dragging: false,
      canDrag: inHeaderZone || atScrollTop,
    };
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDialogElement>) => {
    const st = dragRef.current;
    const dialog = dialogRef.current;
    if (!st || !st.canDrag || !dialog || e.touches.length !== 1) return;
    const dy = e.touches[0].clientY - st.startY;
    if (dy <= 6) {
      if (st.dragging) {
        st.currentY = 0;
        dialog.style.transform = 'translateY(0px)';
      }
      return;
    }
    st.dragging = true;
    st.currentY = dy;
    dialog.style.transition = 'none';
    dialog.style.transform = `translateY(${dy}px)`;
  };

  const finishDrag = () => {
    const st = dragRef.current;
    const dialog = dialogRef.current;
    dragRef.current = null;
    if (!st || !st.dragging || !dialog) return;
    const elapsed = Math.max(1, performance.now() - st.startTime);
    const velocity = st.currentY / elapsed;
    const shouldClose = st.currentY > 96 || (velocity > 0.55 && st.currentY > 42);
    if (shouldClose) {
      dialog.style.transition = 'transform 0.18s cubic-bezier(0.32, 0.72, 0, 1)';
      dialog.style.transform = 'translateY(100%)';
      window.setTimeout(() => {
        dialog.style.transform = '';
        dialog.style.transition = '';
        onClose();
      }, 170);
    } else {
      dialog.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
      dialog.style.transform = 'translateY(0px)';
      window.setTimeout(() => {
        if (dialogRef.current) {
          dialogRef.current.style.transform = '';
          dialogRef.current.style.transition = '';
        }
      }, 220);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className={`native-modal-dialog ${className}`}
      aria-labelledby={open ? labelledBy : undefined}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onPointerDown={(e) => {
        pressedOutsideRef.current = isOutside(e);
      }}
      onPointerUp={(e) => {
        if (closeOnBackdrop && pressedOutsideRef.current && isOutside(e)) onClose();
        pressedOutsideRef.current = false;
      }}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={finishDrag}
      onTouchCancel={finishDrag}
    >
      {open ? children : null}
    </dialog>
  );
}
