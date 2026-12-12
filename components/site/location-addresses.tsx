import type { Settings } from "@/lib/types"

type Props = {
  settings: Settings
  className?: string
  /** When set, the second location uses this wrapper (e.g. a second `<p>` in the footer). */
  blockClassName?: string
  subLabelClassName?: string
}

/** Primary street line plus city and postcode from settings. */
export function formatPrimaryLocation(settings: Settings): string {
  const tail = [settings.city, settings.postcode].filter(Boolean).join(" ")
  return tail ? `${settings.addressLine}\n${tail}` : settings.addressLine
}

export function LocationAddresses({
  settings,
  className,
  blockClassName,
  subLabelClassName = "eyebrow text-[0.6875rem] tracking-[0.12em] uppercase opacity-70",
}: Props) {
  const hasSecond = Boolean(settings.addressLine2?.trim())

  return (
    <div className={className}>
      <p className={blockClassName}>
        {hasSecond ? (
          <>
            <span className={subLabelClassName}>Bhavanipuram</span>
            <br />
          </>
        ) : null}
        {settings.addressLine}
        <br />
        {[settings.city, settings.postcode].filter(Boolean).join(" ")}
      </p>
      {hasSecond ? (
        <p className={blockClassName ? `${blockClassName} mt-4` : "mt-4"}>
          <span className={subLabelClassName}>Autonagar</span>
          <br />
          {settings.addressLine2}
        </p>
      ) : null}
    </div>
  )
}