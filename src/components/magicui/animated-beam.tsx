import { useEffect, useId, useState, type RefObject } from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"

// Adapted from Magic UI's Animated Beam (MIT): https://magicui.design/docs/components/animated-beam
// Changes: also re-measures when the end nodes resize, skips ResizeObserver where it doesn't exist (jsdom),
// adds `curvatureX` (a sideways cubic bend for connectors that loop around) and `arrow` (a chevron at the midpoint).

export interface AnimatedBeamProps {
  className?: string
  containerRef: RefObject<HTMLElement | null> // Container ref
  fromRef: RefObject<HTMLElement | null>
  toRef: RefObject<HTMLElement | null>
  curvature?: number
  /** Joins two nodes in a column with a half-circle bulging to the right (leaves and enters horizontally). */
  semicircle?: boolean
  /** Draws a direction chevron at the middle of the path. */
  arrow?: boolean
  /** Small caption above the middle of the path. */
  label?: string
  reverse?: boolean
  pathColor?: string
  pathWidth?: number
  pathOpacity?: number
  gradientStartColor?: string
  gradientStopColor?: string
  delay?: number
  duration?: number
  repeat?: number
  repeatDelay?: number
  startXOffset?: number
  startYOffset?: number
  endXOffset?: number
  endYOffset?: number
}

export const AnimatedBeam: React.FC<AnimatedBeamProps> = ({
  className,
  containerRef,
  fromRef,
  toRef,
  curvature = 0,
  semicircle = false,
  arrow = false,
  label,
  reverse = false,
  duration = 5,
  delay = 0,
  pathColor = "gray",
  pathWidth = 2,
  pathOpacity = 0.2,
  gradientStartColor = "#ffaa40",
  gradientStopColor = "#9c40ff",
  repeat = Infinity,
  repeatDelay = 0,
  startXOffset = 0,
  startYOffset = 0,
  endXOffset = 0,
  endYOffset = 0,
}) => {
  const id = useId()
  const [pathD, setPathD] = useState("")
  const [arrowAt, setArrowAt] = useState<{ x: number; y: number; angle: number } | null>(null)
  const [svgDimensions, setSvgDimensions] = useState({ width: 0, height: 0 })

  // Calculate the gradient coordinates based on the reverse prop. A semicircle runs top to bottom, so its pulse
  // travels down the page (a sideways sweep would light both ends first and meet in the middle).
  const gradientCoordinates = semicircle
    ? {
        x1: ["0%", "0%"],
        x2: ["0%", "0%"],
        y1: reverse ? ["90%", "-10%"] : ["10%", "110%"],
        y2: reverse ? ["100%", "0%"] : ["0%", "100%"],
      }
    : reverse
    ? {
        x1: ["90%", "-10%"],
        x2: ["100%", "0%"],
        y1: ["0%", "0%"],
        y2: ["0%", "0%"],
      }
    : {
        x1: ["10%", "110%"],
        x2: ["0%", "100%"],
        y1: ["0%", "0%"],
        y2: ["0%", "0%"],
      }

  useEffect(() => {
    const updatePath = () => {
      if (containerRef.current && fromRef.current && toRef.current) {
        const containerRect = containerRef.current.getBoundingClientRect()
        const rectA = fromRef.current.getBoundingClientRect()
        const rectB = toRef.current.getBoundingClientRect()

        const svgWidth = containerRect.width
        const svgHeight = containerRect.height
        setSvgDimensions({ width: svgWidth, height: svgHeight })

        const startX =
          rectA.left - containerRect.left + rectA.width / 2 + startXOffset
        const startY =
          rectA.top - containerRect.top + rectA.height / 2 + startYOffset
        const endX =
          rectB.left - containerRect.left + rectB.width / 2 + endXOffset
        const endY =
          rectB.top - containerRect.top + rectB.height / 2 + endYOffset

        if (semicircle) {
          // A cubic with both controls at the same x peaks 3/4 of the way out, so scale up to get a true half-circle.
          const edgeX = Math.max(startX, endX)
          const bulge = Math.max(0, Math.min(Math.abs(endY - startY) / 2, svgWidth - edgeX - 2))
          const bx = edgeX + bulge / 0.75
          setPathD(`M ${startX},${startY} C ${bx},${startY} ${bx},${endY} ${endX},${endY}`)
          setArrowAt(null)
          return
        }

        const controlX = (startX + endX) / 2
        const controlY = startY - curvature
        setPathD(`M ${startX},${startY} Q ${controlX},${controlY} ${endX},${endY}`)
        // Point and direction at t = 0.5 of the quadratic curve.
        setArrowAt({
          x: 0.25 * startX + 0.5 * controlX + 0.25 * endX,
          y: 0.25 * startY + 0.5 * controlY + 0.25 * endY,
          angle: (Math.atan2(endY - startY, endX - startX) * 180) / Math.PI,
        })
      }
    }

    updatePath()
    if (typeof ResizeObserver === "undefined") return

    const resizeObserver = new ResizeObserver(updatePath)
    for (const ref of [containerRef, fromRef, toRef]) {
      if (ref.current) resizeObserver.observe(ref.current)
    }
    return () => resizeObserver.disconnect()
  }, [
    containerRef,
    fromRef,
    toRef,
    curvature,
    semicircle,
    startXOffset,
    startYOffset,
    endXOffset,
    endYOffset,
  ])

  return (
    <svg
      fill="none"
      width={svgDimensions.width}
      height={svgDimensions.height}
      xmlns="http://www.w3.org/2000/svg"
      className={cn(
        "pointer-events-none absolute top-0 left-0 transform-gpu stroke-2",
        className
      )}
      viewBox={`0 0 ${svgDimensions.width} ${svgDimensions.height}`}
    >
      <path
        d={pathD}
        stroke={pathColor}
        strokeWidth={pathWidth}
        strokeOpacity={pathOpacity}
        strokeLinecap="round"
      />
      <path
        d={pathD}
        strokeWidth={pathWidth}
        stroke={`url(#${id})`}
        strokeOpacity="1"
        strokeLinecap="round"
      />
      {arrow && arrowAt && (
        <path
          d="M -5 -6 L 3 0 L -5 6"
          transform={`translate(${arrowAt.x} ${arrowAt.y}) rotate(${arrowAt.angle})`}
          stroke={pathColor}
          strokeWidth={pathWidth}
          strokeOpacity={Math.min(1, pathOpacity + 0.25)}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}
      {label && arrowAt && (
        <text
          x={arrowAt.x}
          y={arrowAt.y - 10}
          textAnchor="middle"
          fontSize="11"
          fontWeight="600"
          fill={pathColor}
          fillOpacity={Math.min(1, pathOpacity + 0.3)}
          stroke="none"
        >
          {label}
        </text>
      )}
      <defs>
        <motion.linearGradient
          className="transform-gpu"
          id={id}
          gradientUnits={"userSpaceOnUse"}
          initial={{
            x1: "0%",
            x2: "0%",
            y1: "0%",
            y2: "0%",
          }}
          animate={{
            x1: gradientCoordinates.x1,
            x2: gradientCoordinates.x2,
            y1: gradientCoordinates.y1,
            y2: gradientCoordinates.y2,
          }}
          transition={{
            delay,
            duration,
            ease: [0.16, 1, 0.3, 1], // https://easings.net/#easeOutExpo
            repeat,
            repeatDelay,
          }}
        >
          <stop stopColor={gradientStartColor} stopOpacity="0"></stop>
          <stop stopColor={gradientStartColor}></stop>
          <stop offset="32.5%" stopColor={gradientStopColor}></stop>
          <stop
            offset="100%"
            stopColor={gradientStopColor}
            stopOpacity="0"
          ></stop>
        </motion.linearGradient>
      </defs>
    </svg>
  )
}
