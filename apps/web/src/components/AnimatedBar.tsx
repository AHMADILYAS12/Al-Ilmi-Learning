import { motion, useReducedMotion } from 'framer-motion'

type Props = {
  value: number
  maximum: number
  title: string
  className: string
  delay?: number
}

export default function AnimatedBar({ value, maximum, title, className, delay = 0 }: Props) {
  const reduceMotion = useReducedMotion()
  const targetHeight = `${maximum > 0 ? Math.max(value > 0 ? 1.5 : 0, Math.min(100, (value / maximum) * 100)) : 0}%`

  return (
    <motion.div
      aria-hidden="true"
      title={title}
      className={className}
      initial={reduceMotion ? false : { height: 0 }}
      whileInView={{ height: targetHeight }}
      viewport={{ once: true, amount: 0.3 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    />
  )
}
