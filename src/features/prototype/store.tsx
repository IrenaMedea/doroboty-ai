import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { initialState, transition, type Action, type State } from "./model";
import { parseState, readState, saveState, STORAGE_KEY, type StoragePort } from "./storage";
function browserStorage(): StoragePort | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
function useStore() {
  const [loaded] = useState(() => readState(browserStorage()));
  const [state, setState] = useState(loaded.state);
  const [issue, setIssue] = useState(loaded.issue);
  const [error, setError] = useState("");
  const blocked = useRef(loaded.blocked);
  const snapshot = useRef(loaded.snapshot);
  const latest = useRef(state);

  async function commit(update: () => State, replace = false) {
    function apply(storage: StoragePort | null) {
      const next = update();
      if (!blocked.current || replace) {
        try {
          if (storage && storage.getItem(STORAGE_KEY) !== snapshot.current) {
            setError(
              "Zapis zmienił się w innej karcie. Skopiuj wpisaną treść, odśwież tę kartę i ponów zapis.",
            );
            return false;
          }
          snapshot.current = saveState(storage, next);
          blocked.current = false;
          setIssue("");
        } catch (e) {
          setIssue((e as Error).message);
        }
      }
      latest.current = next;
      setState(next);
      setError("");
      return true;
    }

    try {
      const storage = browserStorage();
      if (storage && navigator.locks) {
        return await navigator.locks.request(STORAGE_KEY, () => apply(storage));
      }
      return apply(null);
    } catch (e) {
      setError(
        e instanceof Error && e.name !== "ZodError"
          ? e.message
          : "Sprawdź poprawność i długość wprowadzonych danych.",
      );
      return false;
    }
  }

  function run(action: Action) {
    return commit(() => transition(latest.current, action));
  }

  function importState(raw: string) {
    return commit(() => parseState(raw), true);
  }
  useEffect(() => {
    document.documentElement.classList.remove("dark");
  }, []);
  return {
    state,
    issue,
    error,
    original: loaded.original,
    run,
    importState,
    clearError: () => setError(""),
    reset: () => commit(initialState, true),
  };
}
type Store = ReturnType<typeof useStore>;
const Context = createContext<Store | null>(null);
export function PrototypeProvider({ children }: { children: ReactNode }) {
  const store = useStore();
  return <Context.Provider value={store}>{children}</Context.Provider>;
}
export function usePrototype() {
  const store = useContext(Context);
  if (!store) throw new Error("PrototypeProvider is required");
  return store;
}
