import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  "bm:inline-flex bm:shrink-0 bm:items-center bm:justify-center bm:gap-2 bm:whitespace-nowrap bm:rounded-md bm:border bm:border-transparent bm:text-sm bm:font-medium bm:transition-colors bm:outline-none bm:focus-visible:ring-[3px] bm:focus-visible:ring-ring/50 bm:disabled:pointer-events-none bm:disabled:opacity-50 bm:[&_svg]:pointer-events-none bm:[&_svg]:size-4 bm:[&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: 'bm:bg-primary bm:text-primary-foreground bm:hover:bg-primary/90',
        destructive:
          'bm:bg-destructive bm:text-destructive-foreground bm:hover:bg-destructive/90 bm:focus-visible:ring-destructive/20',
        outline:
          'bm:border-input bm:bg-background bm:hover:bg-accent bm:hover:text-accent-foreground',
        secondary:
          'bm:bg-secondary bm:text-secondary-foreground bm:hover:bg-secondary/80',
        ghost: 'bm:hover:bg-accent bm:hover:text-accent-foreground',
        link: 'bm:text-primary bm:underline-offset-4 bm:hover:underline',
      },
      size: {
        default: 'bm:h-9 bm:px-4 bm:py-2',
        sm: 'bm:h-8 bm:gap-1.5 bm:px-3',
        lg: 'bm:h-10 bm:px-6',
        icon: 'bm:size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

export type ButtonVariants = VariantProps<typeof buttonVariants>
