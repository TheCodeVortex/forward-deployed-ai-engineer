/**
 * Button (shadcn/ui pattern, adapted to FDE Path tokens). Used inside React islands only;
 * Astro pages use plain styled <a>/<button> elements.
 */
import { cva, type VariantProps } from 'class-variance-authority';
import { Slot } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '~/lib/cn';

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[var(--fp-radius-sm)] text-[length:var(--fp-text-sm)] font-semibold transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-60 [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        primary:
          'bg-[var(--fp-accent)] text-[var(--fp-on-accent)] hover:bg-[var(--fp-accent-strong)] border border-transparent',
        secondary:
          'bg-[var(--fp-surface)] text-[var(--fp-text-strong)] border border-[var(--fp-border-strong)] hover:bg-[var(--fp-surface-2)]',
        ghost:
          'bg-transparent text-[var(--fp-text-muted)] border border-transparent hover:bg-[var(--fp-surface-2)] hover:text-[var(--fp-text-strong)]',
        success:
          'bg-[color-mix(in_srgb,var(--fp-tip)_14%,var(--fp-surface))] text-[var(--fp-text-strong)] border border-[color-mix(in_srgb,var(--fp-tip)_55%,transparent)] hover:bg-[color-mix(in_srgb,var(--fp-tip)_20%,var(--fp-surface))]',
      },
      size: {
        sm: 'h-8 px-3',
        md: 'h-9 px-4',
      },
    },
    defaultVariants: { variant: 'secondary', size: 'md' },
  },
);

export interface ButtonProps extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Component = asChild ? Slot.Root : 'button';
  return <Component className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
