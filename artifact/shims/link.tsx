import React from 'react';
export function toHash(href: string) {
  const p = href.replace(/\/$/, '') || '/';
  if (p === '/') return '#tour';
  return '#' + p.slice(1).replace(/\//g, '-');
}
export default function Link({ href, children, ...rest }: { href: string; children?: React.ReactNode } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a href={toHash(href)} {...rest}>{children}</a>;
}
