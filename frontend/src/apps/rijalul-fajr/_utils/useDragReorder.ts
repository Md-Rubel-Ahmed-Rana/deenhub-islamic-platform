"use client";

import React, { useCallback, useMemo, useState } from "react";

type ReorderableItem = {
  musolli_id: number;
  serial: number;
};

type OptimisticOrder = {
  signature: string;
  ids: number[];
};

function moveItem<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function useDragReorder<T extends ReorderableItem>({
  items,
  disabled = false,
  onCommitOrder,
}: {
  items: T[];
  disabled?: boolean;
  onCommitOrder: (orderedIds: number[]) => Promise<void>;
}) {
  const [draggedId, setDraggedId] = useState<number | null>(null);
  const [dragOverId, setDragOverId] = useState<number | null>(null);
  const [optimisticOrder, setOptimisticOrder] =
    useState<OptimisticOrder | null>(null);
  const [isSavingOrder, setIsSavingOrder] = useState(false);

  const signature = useMemo(
    () => items.map((item) => `${item.musolli_id}:${item.serial}`).join(","),
    [items],
  );

  const orderedItems = useMemo(() => {
    if (!optimisticOrder || optimisticOrder.signature !== signature) {
      return items;
    }

    const byId = new Map(items.map((item) => [item.musolli_id, item]));
    const existingSerials = items
      .map((item) => item.serial)
      .sort((a, b) => a - b);

    const reordered: T[] = [];
    for (const id of optimisticOrder.ids) {
      const found = byId.get(id);
      if (found) reordered.push(found);
    }

    // Include any new items not present in optimisticOrder
    for (const item of items) {
      if (!optimisticOrder.ids.includes(item.musolli_id)) {
        reordered.push(item);
      }
    }

    return reordered.map((item, idx) => ({
      ...item,
      serial: existingSerials[idx] ?? idx + 1,
    }));
  }, [items, optimisticOrder, signature]);

  const commitReorder = useCallback(
    async (sourceId: number, targetId: number) => {
      if (disabled || sourceId === targetId) return;

      const currentIds = orderedItems.map((item) => item.musolli_id);
      const fromIndex = currentIds.indexOf(sourceId);
      const toIndex = currentIds.indexOf(targetId);
      if (fromIndex === -1 || toIndex === -1) return;

      const nextIds = moveItem(currentIds, fromIndex, toIndex);
      setOptimisticOrder({ signature, ids: nextIds });
      setIsSavingOrder(true);

      try {
        await onCommitOrder(nextIds);
      } catch {
        setOptimisticOrder(null);
      } finally {
        setIsSavingOrder(false);
      }
    },
    [disabled, onCommitOrder, orderedItems, signature],
  );

  const resetDrag = useCallback(() => {
    setDraggedId(null);
    setDragOverId(null);
  }, []);

  const handleDragStart = useCallback(
    (id: number, e: React.DragEvent) => {
      if (disabled) {
        e.preventDefault();
        return;
      }
      setDraggedId(id);
      setDragOverId(id);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", String(id));
    },
    [disabled],
  );

  const handleDragOver = useCallback(
    (id: number, e: React.DragEvent) => {
      if (disabled || draggedId === null) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (dragOverId !== id) {
        setDragOverId(id);
      }
    },
    [disabled, dragOverId, draggedId],
  );

  const handleDrop = useCallback(
    (targetId: number, e: React.DragEvent) => {
      e.preventDefault();
      if (disabled) {
        resetDrag();
        return;
      }
      const rawId = e.dataTransfer.getData("text/plain");
      const sourceId = draggedId ?? (rawId ? Number(rawId) : null);
      resetDrag();
      if (sourceId !== null && !Number.isNaN(sourceId)) {
        void commitReorder(sourceId, targetId);
      }
    },
    [commitReorder, disabled, draggedId, resetDrag],
  );

  const handleTouchStart = useCallback(
    (id: number) => {
      if (disabled) return;
      setDraggedId(id);
      setDragOverId(id);
    },
    [disabled],
  );

  const handleTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (disabled || draggedId === null) return;
      const touch = e.touches[0];
      if (!touch) return;
      const element = document.elementFromPoint(touch.clientX, touch.clientY);
      const container = element?.closest<HTMLElement>("[data-drag-musolli-id]");
      if (!container) return;
      const targetId = Number(container.dataset.dragMusolliId);
      if (!Number.isNaN(targetId) && dragOverId !== targetId) {
        setDragOverId(targetId);
      }
    },
    [disabled, dragOverId, draggedId],
  );

  const handleTouchEnd = useCallback(() => {
    if (draggedId !== null && dragOverId !== null && draggedId !== dragOverId) {
      void commitReorder(draggedId, dragOverId);
    }
    resetDrag();
  }, [commitReorder, draggedId, dragOverId, resetDrag]);

  return {
    orderedItems,
    draggedId,
    dragOverId,
    isSavingOrder,
    handleDragStart,
    handleDragOver,
    handleDrop,
    resetDrag,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
  };
}
