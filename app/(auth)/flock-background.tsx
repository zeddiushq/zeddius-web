"use client"

import { useEffect, useRef } from "react"

import {
  BETWEEN_VISITS,
  FIRST_VISIT,
  VISITOR_KINDS,
  type VisitorKind,
} from "./flock-visitors"

type Point = {
  x: number
  y: number
  heading: number
  speed: number
  awayFor: number // seconds left of going its own way
  visitor?: VisitorKind & { age: number }
}

const LINK_DISTANCE = 130
const MIN_SPEED = 10 // px per second
const MAX_SPEED = 30
// Average seconds before someone moves on, and how long they stay independent.
const MOVE_ON_EVERY = 30
const MIN_AWAY = 5
const MAX_AWAY = 12
const ALIGN_RATE = 0.4
const WANDER = 0.9
// Without a push apart, aligning neighbors slowly pile into one clump.
const PERSONAL_SPACE = 65
const PUSH = 40

function between(min: number, max: number) {
  return min + Math.random() * (max - min)
}

// Starts just off a random edge, aimed somewhere across the middle of the page.
function arrive(width: number, height: number): Point {
  const kind = VISITOR_KINDS[Math.floor(Math.random() * VISITOR_KINDS.length)]
  const along = Math.random()
  const [x, y] = [
    [along * width, -10],
    [width + 10, along * height],
    [along * width, height + 10],
    [-10, along * height],
  ][Math.floor(Math.random() * 4)]
  const heading = Math.atan2(
    between(0.3, 0.7) * height - y,
    between(0.3, 0.7) * width - x
  )
  return {
    x,
    y,
    heading,
    speed: kind.speed,
    awayFor: 0,
    visitor: { ...kind, age: 0 },
  }
}

// People as points: each drifts on its own, leans toward the heading of those nearby, and keeps some room.
// Paces differ and people move on, so ties vary in length.
export function FlockBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const context = canvas?.getContext("2d")
    if (!canvas || !context) return

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    let points: Point[] = []
    let width = 0
    let height = 0
    let frame = 0
    let previous = performance.now()
    let nextVisit = between(FIRST_VISIT.min, FIRST_VISIT.max)

    function draw() {
      context!.clearRect(0, 0, width, height)
      const color = getComputedStyle(canvas!).color
      points.forEach((point, index) => {
        context!.globalAlpha = point.visitor ? 0.85 : 0.35
        context!.fillStyle = point.visitor?.color ?? color
        context!.shadowColor = point.visitor?.color ?? "transparent"
        context!.shadowBlur = point.visitor ? 12 : 0
        context!.beginPath()
        context!.arc(point.x, point.y, point.visitor ? 3 : 2, 0, Math.PI * 2)
        context!.fill()
        context!.shadowBlur = 0

        for (const other of points.slice(index + 1)) {
          const visitor = point.visitor ?? other.visitor
          const reach = visitor?.reach ?? LINK_DISTANCE
          const distance = Math.hypot(other.x - point.x, other.y - point.y)
          if (distance > reach) continue
          context!.globalAlpha = (visitor ? 0.4 : 0.18) * (1 - distance / reach)
          context!.strokeStyle = visitor?.color ?? color
          context!.beginPath()
          context!.moveTo(point.x, point.y)
          context!.lineTo(other.x, other.y)
          context!.stroke()
        }
      })
    }

    // Visitors keep their own course and leave by an edge instead of wrapping.
    function travel(
      point: Point,
      visitor: NonNullable<Point["visitor"]>,
      seconds: number
    ) {
      visitor.age += seconds
      const { rest } = visitor
      const resting =
        rest && visitor.age > rest.from && visitor.age < rest.until
      const speed = resting ? rest.speed : point.speed
      point.x += Math.cos(point.heading) * speed * seconds
      point.y += Math.sin(point.heading) * speed * seconds
    }

    function visit(seconds: number) {
      const index = points.findIndex((point) => point.visitor)
      if (index === -1) {
        nextVisit -= seconds
        if (nextVisit <= 0) points.push(arrive(width, height))
        return
      }
      const { x, y } = points[index]
      if (x < -20 || x > width + 20 || y < -20 || y > height + 20) {
        points.splice(index, 1)
        nextVisit = between(BETWEEN_VISITS.min, BETWEEN_VISITS.max)
      }
    }

    function step(seconds: number) {
      for (const point of points) {
        if (point.visitor) {
          travel(point, point.visitor, seconds)
          continue
        }

        if (point.awayFor > 0) {
          point.awayFor -= seconds
        } else if (Math.random() < seconds / MOVE_ON_EVERY) {
          point.awayFor = between(MIN_AWAY, MAX_AWAY)
          point.heading = Math.random() * Math.PI * 2
        }

        let x = 0
        let y = 0
        let awayX = 0
        let awayY = 0
        let pullX = 0
        let pullY = 0
        let pace = 1
        for (const other of points) {
          const distance = Math.hypot(other.x - point.x, other.y - point.y)
          const visitor = other.visitor
          if (distance > (visitor?.reach ?? LINK_DISTANCE)) continue
          if (visitor && distance > 0) {
            pullX += ((other.x - point.x) / distance) * visitor.pull
            pullY += ((other.y - point.y) / distance) * visitor.pull
            pace = Math.min(pace, visitor.drag)
          }
          // Someone who has moved on sways nobody else.
          if (other === point || other.awayFor <= 0) {
            const sway = visitor?.sway ?? 1
            x += Math.cos(other.heading) * sway
            y += Math.sin(other.heading) * sway
          }
          if (distance > 0 && distance < PERSONAL_SPACE) {
            const weight = (1 - distance / PERSONAL_SPACE) / distance
            awayX += (point.x - other.x) * weight
            awayY += (point.y - other.y) * weight
          }
        }
        // The sine of the difference turns the short way round.
        const turn = Math.sin(Math.atan2(y, x) - point.heading)
        const pull = point.awayFor > 0 ? 0 : turn * ALIGN_RATE
        point.heading += (pull + (Math.random() - 0.5) * WANDER) * seconds
        const speed = point.speed * pace
        const velocityX = Math.cos(point.heading) * speed + awayX * PUSH + pullX
        const velocityY = Math.sin(point.heading) * speed + awayY * PUSH + pullY
        point.x = (point.x + velocityX * seconds + width) % width
        point.y = (point.y + velocityY * seconds + height) % height
      }
    }

    function resize() {
      const ratio = window.devicePixelRatio
      width = window.innerWidth
      height = window.innerHeight
      canvas!.width = width * ratio
      canvas!.height = height * ratio
      context!.setTransform(ratio, 0, 0, ratio, 0, 0)
      const count = Math.min(90, Math.round((width * height) / 14000))
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        heading: Math.random() * Math.PI * 2,
        speed: between(MIN_SPEED, MAX_SPEED),
        awayFor: 0,
      }))
      draw()
    }

    function animate(now: number) {
      // Capped so a background tab doesn't jump when it comes back.
      const seconds = Math.min((now - previous) / 1000, 0.05)
      visit(seconds)
      step(seconds)
      previous = now
      draw()
      frame = requestAnimationFrame(animate)
    }

    resize()
    window.addEventListener("resize", resize)
    if (!still) frame = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("resize", resize)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full text-foreground"
    />
  )
}
