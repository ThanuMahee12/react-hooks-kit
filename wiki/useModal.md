# useModal

Open/close state for a modal (or any dismissible overlay), with an optional data payload carried while it's open — useful for "edit this row" style dialogs.

```js
import { useModal } from './shared/hooks/useModal';
```

---

## Signature

```ts
useModal(initialOpen?: boolean, options?: { closeDelay?: number }): ModalResult
```

---

## Parameters

| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `initialOpen` | `boolean` | `false` | Whether the modal is open on first render. |
| `options.closeDelay` | `number` | `150` | How long (ms) to retain `modalData` after `close()` so exit animations can still read it. Pass `0` to clear immediately (no exit animation). The consumer owns their animation timing — the hook bakes in no fixed value. |

---

## Return value

| Key | Type | Description |
|-----|------|-------------|
| `isOpen` | `boolean` | Whether the modal is currently open. |
| `modalData` | `any` | Payload passed to `open(data)`; cleared shortly after `close()`. **Urgent** — read this for the shell/title so the overlay opens instantly. |
| `deferredData` | `any` | A non-blocking (deferred) view of `modalData`. Read this in **expensive** modal bodies so a heavy render never janks the open or a page-to-page data swap. |
| `isPending` | `boolean` | `true` while `deferredData` is still catching up to `modalData` — drive a subtle loading hint with it. |
| `titleId` | `string` | Stable `useId()` value to wire to the dialog title via `aria-labelledby`. |
| `open(data?)` | `function` | Open the modal, optionally attaching data (e.g. the record to edit). Cancels any pending clear so a fast re-open keeps its fresh data. |
| `close()` | `function` | Close the modal; clears `modalData` after a short delay. |
| `toggle()` | `function` | Flip the open state. |
| `setModalData` | `function` | Update the payload directly. |

---

## Behavior notes

- **Smooth opens for heavy bodies.** The shell (`isOpen` / `modalData`) updates urgently, so the overlay appears instantly. Expensive bodies read `deferredData` instead — React renders it as a non-blocking transition, so switching a reused modal between pages never freezes the UI. Use `isPending` for a loading hint.
- **Deferred data clear.** On `close()`, `modalData` is cleared after `closeDelay` ms (default 150) so exit animations can still render the last content instead of flashing empty. Set `closeDelay: 0` to clear immediately.
- **Leak/race safe.** The pending clear timer is cancelled on re-open (so a quick close→open doesn't lose its new data) and on unmount (no stray `setState`).
- **Add vs. edit.** `open()` with no argument signals "create"; `open(record)` signals "edit" — check `modalData` to decide.
- **Accessible by default.** Hand `titleId` to your dialog's heading `id` and `aria-labelledby`.
- **Stable handlers.** `open` / `close` / `toggle` / `setModalData` are memoized, so they're safe as props and in dependency arrays.

---

## Recipe — edit dialog driven by data

```js
function Users({ users }) {
  const { isOpen, modalData, open, close } = useModal();

  return (
    <>
      <button onClick={() => open()}>New user</button>

      <ul>
        {users.map((u) => (
          <li key={u.id}>
            {u.name} <button onClick={() => open(u)}>Edit</button>
          </li>
        ))}
      </ul>

      {isOpen && (
        <Dialog onClose={close}>
          <h2>{modalData ? 'Edit user' : 'New user'}</h2>
          <UserForm existing={modalData} onSaved={close} />
        </Dialog>
      )}
    </>
  );
}
```

---

## Recipe — heavy modal body, kept smooth

Read `deferredData` (not `modalData`) in an expensive body so the overlay opens
instantly and the content renders without blocking. Use `isPending` for a hint
and `titleId` for accessibility.

```js
function PatientModal({ patients }) {
  const { isOpen, deferredData, isPending, titleId, open, close } = useModal();

  return (
    <>
      {patients.map((p) => (
        <button key={p.id} onClick={() => open(p)}>{p.name}</button>
      ))}

      {isOpen && (
        <Dialog onClose={close} aria-labelledby={titleId}>
          <h2 id={titleId}>{deferredData?.name ?? 'Loading…'}</h2>
          {isPending && <Spinner />}
          {/* ExpensiveHistory renders from the deferred value → never janks the open */}
          <ExpensiveHistory patient={deferredData} />
        </Dialog>
      )}
    </>
  );
}
```

---

## Internal design

### Lifecycle state machine

State is a single `useReducer` machine. `close()` doesn't clear the payload immediately — it waits ~150 ms (on a timer) so exit animations can still render the last content. Re-opening within that window **cancels** the timer so the fresh data survives; the timer is also cancelled on unmount.

```mermaid
stateDiagram-v2
  [*] --> Closed

  Closed --> Open : open(data) / toggle()
  Open --> Open : setModalData / open(newData)
  Open --> Closing : close()
  Open --> Closed : toggle()
  Closing --> Open : open(data) [cancel timer]
  Closing --> Closed : CLEAR after ~150ms
  Closing --> [*] : unmount [cancel timer]

  note right of Closing
    isOpen = false immediately;
    modalData cleared on a cancellable timer
  end note
```

### Urgent shell vs. deferred body

```mermaid
flowchart LR
  A["open(data)"] --> B["reducer: isOpen=true, data<br/>(urgent → instant overlay)"]
  B --> C["modalData → shell / title"]
  B --> D["useDeferredValue(data)"]
  D --> E["deferredData → heavy body<br/>(non-blocking render)"]
  C -. "data !== deferredData" .-> F["isPending = true<br/>(loading hint)"]
```

---

## React primitives used

| Primitive | Role in the hook |
|-----------|------------------|
| `useReducer` | Single open/close/data state machine with atomic transitions. |
| `useDeferredValue` | `deferredData` — lets expensive bodies render without blocking the open. |
| `useId` | Stable `titleId` for `aria-labelledby`. |
| `useRef` | Holds the cancellable "clear data" timer. |
| `useEffect` | Cancels the pending timer on unmount. |
| `useCallback` | Stable `open` / `close` / `toggle` / `setModalData` handlers. |

---

## See also

- [[useForm]] — the typical content of a modal
- [[Home]]
