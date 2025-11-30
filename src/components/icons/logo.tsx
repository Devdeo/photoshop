import type { SVGProps } from "react";

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect width="32" height="32" rx="8" className="fill-primary" />
      <path
        d="M10 10H15C17.7614 10 20 12.2386 20 15V15C20 17.7614 17.7614 20 15 20H10V10Z"
        className="fill-primary-foreground"
      />
      <path d="M19 13H22V22H19V13Z" className="fill-primary-foreground" />
      <path d="M16 13H19V16H16V13Z" className="fill-primary-foreground" />
    </svg>
  );
}
