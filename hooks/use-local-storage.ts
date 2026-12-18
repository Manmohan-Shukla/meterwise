
"use client";

import {
  useCallback,
  useSyncExternalStore,
} from "react";

const STORAGE_EVENT = "meterwise-storage-change";

function getServerSnapshot(): string | null {
  return null;
}

export function useLocalStorage(key: string) {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      function handleStorage(event: StorageEvent) {
        if (
          event.key === key ||
          event.key === null
        ) {
          onStoreChange();
        }
      }

      window.addEventListener(
        "storage",
        handleStorage
      );

      window.addEventListener(
        STORAGE_EVENT,
        onStoreChange
      );

      return () => {
        window.removeEventListener(
          "storage",
          handleStorage
        );

        window.removeEventListener(
          STORAGE_EVENT,
          onStoreChange
        );
      };
    },
    [key]
  );

  const getSnapshot = useCallback(() => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }, [key]);

  const raw = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot
  );

  const write = useCallback(
    (value: string): boolean => {
      try {
        window.localStorage.setItem(key, value);

        window.dispatchEvent(
          new Event(STORAGE_EVENT)
        );

        return true;
      } catch {
        return false;
      }
    },
    [key]
  );

  const remove = useCallback((): boolean => {
    try {
      window.localStorage.removeItem(key);

      window.dispatchEvent(
        new Event(STORAGE_EVENT)
      );

      return true;
    } catch {
      return false;
    }
  }, [key]);

  return {
    raw,
    write,
    remove,
  };
}
