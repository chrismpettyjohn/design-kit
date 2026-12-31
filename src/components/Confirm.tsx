import {create} from 'zustand';
import {cx} from '../utils/cx';
import {useEffect, useRef} from 'react';

export type ConfirmQuestion = {
  message: string;
  /** Label of the button that goes ahead. */
  action: string;
  cancelLabel?: string;
  /** Red action button. Default true. */
  danger?: boolean;
};

type Pending = ConfirmQuestion & {answer: (yes: boolean) => void};

const usePending = create<{pending: Pending | null}>(() => ({pending: null}));
let hosts = 0;

/**
 * Asks before doing something, like `window.confirm` but styled: `if (await confirmAction({message, action: 'Delete'})) …`.
 * Needs one `<ConfirmHost />` in the app; without it, falls back to `window.confirm`.
 */
export function confirmAction(question: ConfirmQuestion): Promise<boolean> {
  if (!hosts) return Promise.resolve(window.confirm(question.message));
  usePending.getState().pending?.answer(false);
  return new Promise(resolve => {
    const pending: Pending = {
      ...question,
      answer: yes => {
        usePending.setState(s => (s.pending === pending ? {pending: null} : s));
        resolve(yes);
      },
    };
    usePending.setState({pending});
  });
}

function ConfirmDialog(props: {question: Pending}) {
  const ref = useRef<HTMLDialogElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const {message, action, cancelLabel, danger, answer} = props.question;
  useEffect(() => {
    const el = ref.current!;
    if (!el.open) el.showModal();
    cancel.current?.focus();
    return () => el.close();
  }, []);
  return (
    <dialog
      ref={ref}
      role="alertdialog"
      aria-label={message}
      className="dk-confirm"
      onCancel={e => {
        e.preventDefault();
        answer(false);
      }}
      onClick={e => e.target === ref.current && answer(false)}
    >
      <p>{message}</p>
      <div className="dk-confirm-actions">
        <button type="button" className={cx('dk-confirm-btn', danger !== false && 'danger')} onClick={() => answer(true)}>
          {action}
        </button>
        <button ref={cancel} type="button" className="dk-confirm-btn" onClick={() => answer(false)}>
          {cancelLabel ?? 'Cancel'}
        </button>
      </div>
    </dialog>
  );
}

/** Shows `confirmAction` questions. Render it once, near the root. */
export function ConfirmHost() {
  const pending = usePending(s => s.pending);
  useEffect(() => {
    hosts++;
    return () => void hosts--;
  }, []);
  return pending && <ConfirmDialog key={pending.message} question={pending} />;
}
