/**
 * RadioGroup (shadcn/ui pattern on Radix primitives): roving focus, arrow-key
 * navigation, and correct radio semantics out of the box.
 */
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui';
import type { ComponentProps } from 'react';

import { cn } from '~/lib/cn';

export function RadioGroup({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Root>) {
  return <RadioGroupPrimitive.Root className={cn('grid gap-2', className)} {...props} />;
}

export function RadioGroupItem({
  className,
  ...props
}: ComponentProps<typeof RadioGroupPrimitive.Item>) {
  return (
    <RadioGroupPrimitive.Item
      className={cn(
        'grid size-[18px] shrink-0 place-items-center rounded-full border border-[var(--fp-border-strong)] bg-[var(--fp-surface)] transition-colors',
        'data-[state=checked]:border-[var(--fp-accent)]',
        'disabled:cursor-not-allowed',
        className,
      )}
      {...props}
    >
      <RadioGroupPrimitive.Indicator className="size-2 rounded-full bg-[var(--fp-accent)]" />
    </RadioGroupPrimitive.Item>
  );
}
