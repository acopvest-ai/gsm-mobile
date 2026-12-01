/**
 * Glass tiles for a service or an accessory. A disabled offer stays visible
 * and cannot be reserved. Each tile is a reveal target.
 */
import Link from "next/link";
import { IconArrow, SERVICE_ICONS, IconSparkle } from "@/components/icons";

export type OfferCard = {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  meta?: string;
  href?: string;
  action?: string;
};

export function OfferCards({
  items,
  variant,
}: {
  items: OfferCard[];
  variant?: "services";
}) {
  return (
    <ul className={`bento${variant === "services" ? " bento--services" : ""}`}>
      {items.map((item, index) => {
        const Icon = SERVICE_ICONS[item.id] ?? IconSparkle;
        const hero = variant === "services" && index === 0;
        const body = (
          <>
            <span className="tile__icon">
              <Icon />
            </span>
            {hero ? <Icon className="tile__glyph" strokeWidth={0.8} /> : null}
            <h3 className="t-h3">{item.name}</h3>
            <p className="t-body" style={{ fontSize: "0.94rem" }}>
              {item.description}
            </p>
            <div className="tile__foot">
              {item.enabled ? (
                item.meta ? (
                  <span className="tile__price">{item.meta}</span>
                ) : (
                  <span />
                )
              ) : (
                <span className="badge" data-stock="unavailable">
                  Momentan nu oferim
                </span>
              )}
              {item.enabled && item.href ? (
                <span className="tile__arrow">
                  <IconArrow />
                </span>
              ) : null}
            </div>
          </>
        );
        const className = `tile glass${hero ? " tile--hero" : ""}${item.enabled ? "" : " tile--off"}`;
        return (
          <li key={item.id} data-reveal style={{ display: "grid" }}>
            {item.enabled && item.href ? (
              <Link className={className} href={item.href}>
                {body}
                <span className="visually-hidden">{item.action ?? "Deschide"}</span>
              </Link>
            ) : (
              <div className={className}>{body}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
