import type { HTMLAttributes,ReactNode } from 'react';
export function GlassPanel({children,className='',...props}:HTMLAttributes<HTMLDivElement>&{children:ReactNode}){return <section className={'glass rounded-3xl '+className} {...props}>{children}</section>;}
