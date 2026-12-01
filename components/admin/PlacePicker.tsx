"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { inputCls } from "./styles";

type Item = { key: string; label: string; sub?: string };

/** Liste déroulante avec recherche : on tape une lettre, la liste se filtre ; flèches + Entrée au clavier. */
function Combo({
  label,
  required,
  value,
  placeholder,
  disabled,
  hint,
  load,
  onPick,
  onClear,
  invalidMessage,
}: {
  label: string;
  required?: boolean;
  /** Texte de la valeur choisie ("" = aucune). */
  value: string;
  placeholder: string;
  disabled?: boolean;
  hint?: string;
  load: (q: string, signal: AbortSignal) => Promise<Item[]>;
  onPick: (item: Item) => void;
  onClear: () => void;
  invalidMessage: string;
}) {
  const uid = useId();
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(value);
  const [open, setOpen] = useState(false);
  const [res, setRes] = useState<{ key: string; items: Item[] }>({ key: "", items: [] });
  const [active, setActive] = useState(0);

  // Valeur modifiée de l'extérieur (ex. changement de pays qui efface la ville) : on réaligne la saisie
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setQ(value);
  }

  // Un champ non choisi dans la liste est invalide : le formulaire ne part pas
  useEffect(() => {
    input.current?.setCustomValidity(required && !value ? invalidMessage : "");
  }, [required, value, invalidMessage]);

  // Recherche (légèrement différée) à chaque lettre tapée
  const query = q === value ? "" : q;
  const key = `${query}`;
  useEffect(() => {
    if (!open || disabled) return;
    const ctl = new AbortController();
    const timer = setTimeout(() => {
      load(query, ctl.signal)
        .then((items) => {
          setRes({ key, items });
          setActive(0);
        })
        .catch(() => {});
    }, 150);
    return () => {
      clearTimeout(timer);
      ctl.abort();
    };
  }, [query, key, open, disabled, load]);
  const items = res.items;
  const busy = res.key !== key;

  const pick = (it: Item) => {
    onPick(it);
    setQ(it.label);
    setOpen(false);
  };

  return (
    <div className="relative">
      <label htmlFor={`${uid}-in`} className="mb-1.5 block text-sm font-semibold">
        {label} {required && <span className="text-rose-deep" aria-hidden="true">*</span>}
      </label>
      <input
        ref={input}
        id={`${uid}-in`}
        role="combobox"
        aria-expanded={open}
        aria-controls={`${uid}-list`}
        aria-autocomplete="list"
        aria-activedescendant={open && items[active] ? `${uid}-o${active}` : undefined}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={q}
        className={`${inputCls} disabled:cursor-not-allowed disabled:opacity-50`}
        onFocus={(e) => {
          setOpen(true);
          e.currentTarget.select();
        }}
        onBlur={() => setTimeout(() => setOpen(false), 120)}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
          if (value) onClear(); // on retape : l'ancien choix n'est plus valide
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, items.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && open && items[active]) {
            e.preventDefault();
            pick(items[active]);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      />
      {hint && <span className="mt-1 block text-xs font-normal text-plum/50">{hint}</span>}
      {open && !disabled && (
        <ul
          id={`${uid}-list`}
          role="listbox"
          aria-label={label}
          className="absolute inset-x-0 z-20 mt-1 max-h-64 overflow-y-auto rounded-2xl bg-white p-1.5 shadow-2xl ring-1 ring-plum/15"
        >
          {items.map((it, i) => (
            <li
              key={it.key}
              id={`${uid}-o${i}`}
              role="option"
              aria-selected={i === active}
              onMouseDown={(e) => {
                e.preventDefault();
                pick(it);
              }}
              onMouseEnter={() => setActive(i)}
              className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl px-3.5 py-2 text-sm font-semibold ${i === active ? "bg-rose-deep text-white" : "text-plum"}`}
            >
              {it.label}
              {it.sub && <span className={`text-xs font-normal ${i === active ? "text-white/80" : "text-plum/50"}`}>{it.sub}</span>}
            </li>
          ))}
          {!items.length && <li className="px-3.5 py-3 text-sm text-plum/55">{busy ? "Recherche…" : "Aucun résultat. Essayez une autre orthographe."}</li>}
        </ul>
      )}
    </div>
  );
}

const fetchItems = async (url: string, signal: AbortSignal): Promise<{ items: Record<string, unknown>[] }> => {
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("recherche indisponible");
  return res.json();
};

/**
 * Choix d'un lieu : pays (facultatif, fixe pour les localités du Congo) puis ville, tous deux en liste déroulante avec recherche.
 * Les coordonnées GPS, le code du pays et le nom sont envoyés dans des champs cachés : plus rien à saisir à la main.
 */
export default function PlacePicker({
  mode,
  data,
  cityLabel = "Ville",
  names = { city: "name", country: "country" },
  coords = true,
}: {
  mode: "world" | "congo";
  data?: Record<string, unknown>;
  cityLabel?: string;
  /** Noms des champs envoyés au formulaire (par défaut name / country ; ex. ville / pays pour une conférence). */
  names?: { city: string; country: string };
  /** Envoie aussi le code du pays et les coordonnées GPS (cachés). Inutile pour une conférence datée. */
  coords?: boolean;
}) {
  const initialCode = mode === "congo" ? "CG" : String(data?.code ?? "");
  const [code, setCode] = useState(initialCode);
  const [country, setCountry] = useState(mode === "congo" ? "Congo" : String(data?.country ?? ""));
  const [city, setCity] = useState(String(data?.name ?? ""));
  const [lat, setLat] = useState(data?.lat === undefined ? "" : String(data.lat));
  const [lon, setLon] = useState(data?.lon === undefined ? "" : String(data.lon));

  // Pays déjà enregistré sous forme de nom seulement (ex. une conférence existante) : on retrouve son code pour pouvoir chercher ses villes
  useEffect(() => {
    if (mode === "congo" || code || !country) return;
    const ctl = new AbortController();
    const fold = (x: string) => x.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
    fetchItems(`/api/admin/places?type=country&q=${encodeURIComponent(country)}`, ctl.signal)
      .then(({ items }) => {
        const m = items.find((i) => fold(String(i.name)) === fold(country)) ?? items[0];
        if (m) setCode(String(m.code));
      })
      .catch(() => {});
    return () => ctl.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, à l'ouverture du formulaire
  }, []);

  const loadCountries = useCallback(
    async (q: string, signal: AbortSignal): Promise<Item[]> =>
      (await fetchItems(`/api/admin/places?type=country&q=${encodeURIComponent(q)}`, signal)).items.map((c) => ({ key: String(c.code), label: String(c.name), sub: String(c.code) })),
    [],
  );
  // Les villes dépendent du pays choisi : changer de pays relance la recherche
  const loadCities = useCallback(
    async (q: string, signal: AbortSignal): Promise<Item[]> =>
      (await fetchItems(`/api/admin/places?type=city&cc=${encodeURIComponent(code)}&q=${encodeURIComponent(q)}`, signal)).items.map((c) => ({
        key: `${c.name}|${c.lat}|${c.lon}`,
        label: String(c.name),
        sub: `${Number(c.lat).toFixed(2)}, ${Number(c.lon).toFixed(2)}`,
      })),
    [code],
  );

  return (
    <>
      <input type="hidden" name={names.city} value={city} />
      <input type="hidden" name={names.country} value={country} />
      {coords && (
        <>
          <input type="hidden" name="code" value={code} />
          <input type="hidden" name="lat" value={lat} />
          <input type="hidden" name="lon" value={lon} />
        </>
      )}
      {mode === "world" && (
        <Combo
          label="Pays"
          required
          value={country}
          placeholder="Tapez une lettre : S, Séné…"
          load={loadCountries}
          invalidMessage="Choisissez un pays dans la liste."
          onPick={(it) => {
            setCountry(it.label);
            setCode(it.key);
            setCity("");
            setLat("");
            setLon("");
          }}
          onClear={() => {
            setCountry("");
            setCode("");
            setCity("");
            setLat("");
            setLon("");
          }}
        />
      )}
      <Combo
        key={code}
        label={cityLabel}
        required
        value={city}
        disabled={!code}
        placeholder={code ? "Tapez une lettre pour chercher…" : "Choisissez d'abord un pays"}
        hint={lat ? `Coordonnées trouvées automatiquement : ${lat}, ${lon}` : undefined}
        load={loadCities}
        invalidMessage="Choisissez une ville dans la liste."
        onPick={(it) => {
          const [name, la, lo] = it.key.split("|");
          setCity(name);
          setLat(la);
          setLon(lo);
        }}
        onClear={() => {
          setCity("");
          setLat("");
          setLon("");
        }}
      />
    </>
  );
}
