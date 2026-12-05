import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Badge } from './Badge.vue'

export const badgeVariants = cva(
  'bm:inline-flex bm:w-fit bm:items-center bm:justify-center bm:gap-1 bm:rounded-md bm:border bm:border-transparent bm:px-2 bm:py-0.5 bm:text-xs bm:font-medium bm:whitespace-nowrap bm:shrink-0 bm:[&_svg]:size-3',
  {
    variants: {
      variant: {
        default: 'bm:bg-primary bm:text-primary-foreground',
        secondary: 'bm:bg-secondary bm:text-secondary-foreground',
        destructive: 'bm:bg-destructive bm:text-destructive-foreground',
        outline: 'bm:border-border bm:bg-background bm:text-foreground',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
)

export type BadgeVariants = VariantProps<typeof badgeVariants>
