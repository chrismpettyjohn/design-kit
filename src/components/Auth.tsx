import {cx, has} from '../utils/cx';
import {AuthCard} from './Layout';
import {Button} from './Button';
import type {FormEvent, ReactNode} from 'react';

/** A sign-in style page: `AuthCard` around a form. */
export function AuthForm(props: {
  logo?: ReactNode;
  title: ReactNode;
  lede?: ReactNode;
  error?: ReactNode;
  busy?: boolean;
  /** Label of the submit button. */
  submit: ReactNode;
  onSubmit: (data: FormData) => void;
  children?: ReactNode;
  /** Shown beside the submit button, e.g. a link to the other auth page. */
  secondary?: ReactNode;
  /** Shown under the form. */
  links?: ReactNode;
}) {
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    props.onSubmit(new FormData(e.currentTarget));
  };
  return (
    <AuthCard logo={props.logo} title={props.title} lede={props.lede} error={props.error}>
      <form className="dk-auth-form" onSubmit={submit}>
        {props.children}
        <div className={cx('dk-auth-actions', !has(props.secondary) && 'single')}>
          {props.secondary}
          <Button block type="submit" disabled={props.busy}>
            {props.submit}
          </Button>
        </div>
      </form>
      {has(props.links) && <div className="dk-auth-links">{props.links}</div>}
    </AuthCard>
  );
}

/** A `Field` label with a link on its right edge, e.g. "Password" and "Forgot password?". */
export function LabelWithLink(props: {label: ReactNode; link: ReactNode}) {
  return (
    <span className="dk-label-row">
      <span>{props.label}</span>
      {props.link}
    </span>
  );
}

/** Reads a text field exactly as typed. Use it for passwords, where `formValue`'s trimming would be wrong. */
export const formField = (data: FormData, name: string) => String(data.get(name) ?? '');
