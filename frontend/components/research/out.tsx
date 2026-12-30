import { ArrowUpRight } from "lucide-react";

/** A link to a source outside the site. */
export const Out = ({ href, children }: { href: string; children: string }) => <a href={href} className="rx-link">{children}<ArrowUpRight size={18} aria-hidden="true" /></a>;
