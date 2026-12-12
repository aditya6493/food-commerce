import { readFileSync, writeFileSync } from "node:fs"

/** @param {{ input: string; output: string; viewBox: string; name: string; comment: string; className: string }} spec */
function buildLogoComponent({ input, output, viewBox, name, comment, className }) {
  const inner = readFileSync(input, "utf8")
    .replace(/<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .replace(/xlink:href/g, "href")
    .replace(/#EBD5C8/gi, "currentColor")
    .replace(/stroke-width/g, "strokeWidth")
    .replace(/stroke-miterlimit/g, "strokeMiterlimit")
    .replace(/style="mask-type:luminance"/g, 'maskType="luminance"')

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

const target = process.argv[2] ?? "header"

if (target === "header") {
  buildLogoComponent({
    input: "public/images/ismail-biryani-logo.svg",
    output: "components/site/ismail-biryani-logo.tsx",
    viewBox: "0 0 315 183",
    name: "IsmailBiryaniLogo",
    comment: "Official header wordmark; uses brand secondary via text-brand-secondary on the SVG.",
    className: "h-full w-auto text-brand-secondary",
  })
} else if (target === "footer") {
  buildLogoComponent({
    input: "public/images/ismail-biryani-footer-logo.svg",
    output: "components/site/ismail-biryani-footer-logo.tsx",
    viewBox: "0 0 514 183",
    name: "IsmailBiryaniFooterLogo",
    comment: "Official footer lockup (sail + wordmark); cream via currentColor, e.g. text-ink on bg-bone.",
    className: "h-auto w-full max-w-[28rem] text-ink",
  })
} else if (target === "footer-wordmark") {
  buildLogoComponent({
    input: "public/images/ismail-biryani-wordmark-wide.svg",
    output: "components/site/ismail-biryani-wordmark-wide.tsx",
    viewBox: "0 0 695 128",
    name: "IsmailBiryaniWordmarkWide",
    comment: "Wide footer wordmark (text only); cream via currentColor, e.g. text-ink/25 on bg-bone.",
    className: "block h-auto w-full text-ink",
  })
} else {
  console.error("Usage: node scripts/build-logo-component.mjs [header|footer|footer-wordmark]")
  process.exit(1)
}