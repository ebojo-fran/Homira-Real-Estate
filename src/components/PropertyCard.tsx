import { peso, subdivisionOf, type Property } from "../data";
import { useStore } from "../store";
import Icon from "./Icon";
import StatusBadge from "./StatusBadge";

export default function PropertyCard({ property }: { property: Property }) {
  const { navigate, statusOf } = useStore();
  const sub = subdivisionOf(property);
  const status = statusOf(property);
  return (
    <button className="card group flex h-full flex-col overflow-hidden text-left transition-shadow hover:shadow-lift" onClick={() => navigate(`property/${property.id}`)}>
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-navy-50">
        <img alt={property.name} className={`h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04] ${status === "Sold" ? "grayscale-[35%]" : ""}`} loading="lazy" src={property.images[0]} />
        <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1 rounded-full bg-navy-900/55 px-3 py-1.5 font-display text-[11px] font-semibold tracking-[0.08em] text-white backdrop-blur-sm">
          <Icon name="pin" size={13} stroke={2} />
          {sub.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <p className="font-display text-[22px] font-semibold text-navy-900">{peso(property.price)}</p>
        <p className="mt-1 text-xs font-medium text-muted">HOMIRA ID No. {property.id}</p>
        <h3 className="mt-3 text-[17px] font-semibold leading-snug">{property.name}</h3>
        <p className="mt-1 line-clamp-2 text-sm leading-relaxed text-muted">{property.summary}</p>
        <div className="mt-auto flex items-center justify-between border-t border-line pt-4 mt-5">
          <div className="flex items-center gap-4 text-sm text-ink">
            <span className="flex items-center gap-1.5"><Icon className="text-navy" name="bed" size={18} /> {property.beds} Bedrooms</span>
            <span className="flex items-center gap-1.5"><Icon className="text-navy" name="bath" size={18} /> {property.baths} Baths</span>
          </div>
          <StatusBadge size="sm" status={status} />
        </div>
      </div>
    </button>
  );
}
