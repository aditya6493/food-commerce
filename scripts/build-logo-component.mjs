import { readFileSync, writeFileSync } from "node:fs"

/** @param {{ input: string; output: string; viewBox: string; name: string; comment: string; className: string }} spec */
function buildLogoComponent({ input, output, viewBox, name, comment, className }) {
  const inner = readFileSync(input, "utf8")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/xlink:href/g, "href")
    .replace(/#EBD5C8/gi, "currentColor")
    .replace(/#FADFCC/gi, "currentColor")
    .replace(/stroke-width/g, "strokeWidth")
    .replace(/stroke-miterlimit/g, "strokeMiterlimit")
    .replace(/style="mask-type:luminance"/g, 'style={{ maskType: "luminance" }}')

  const ids = [...new Set([...inner.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]))]
  let body = inner
  for (const id of ids) {
    const token = id.replace(/[^a-zA-Z0-9]/g, "_")
    body = body.replaceAll(`id="${id}"`, `id={\`\${p}-${token}\`}`)
    body = body.replaceAll(`url(#${id})`, `url(#\${p}-${token})`)
    body = body.replaceAll(`href="#${id}"`, `href={\`#\${p}-${token}\`}`)
  }
  body = body.replace(/mask="url\(#\$\{p\}-([^"]+)\)"/g, "mask={\`url(#\${p}-$1)\`}")

  const out = `"use client"

import { useId, type SVGProps } from "react"
import { cn } from "@/lib/utils"

/** ${comment} */
export function ${name}({ className, ...props }: SVGProps<SVGSVGElement>) {
  const p = useId().replace(/:/g, "")
  return (
    <svg
      viewBox="${viewBox}"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("${className}", className)}
      {...props}
    >
${body}
    </svg>
  )
}
`

  writeFileSync(output, out)
}

const target = process.argv[2] ?? "lockup"

const lockup = {
  input: "public/images/ismail-biryani-logo.svg",
  output: "components/site/ismail-biryani-logo.tsx",
  viewBox: "0 0 7553 1242",
  name: "IsmailBiryaniLogo",
  comment: "Official lockup (mark + wordmark). Color via currentColor.",
  className: "block h-full w-full",
}

if (target === "lockup" || target === "header" || target === "footer") {
  buildLogoComponent(lockup)
} else {
  console.error("Usage: node scripts/build-logo-component.mjs [lockup]")
  process.exit(1)
}