import { useId, useMemo } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { Accordo, Fragrance, Stagione } from '../types/fragrance';
import { STAGIONI } from '../data/metadati';
import { clamp } from '../lib/utils';
import { generaTimeline } from '../lib/fragrance';
import { useI18n } from '../i18n';

const STILE_TOOLTIP = {
  background: 'rgb(var(--c-raised))',
  border: '1px solid rgb(var(--c-line))',
  borderRadius: 14,
  fontSize: 12,
  color: 'rgb(var(--c-ink))',
  boxShadow: '0 12px 32px -14px rgb(var(--c-shadow) / 0.35)',
};

/* ------------------------------------------------------------------ */
/* Accordi principali — barre orizzontali pesate                        */
/* ------------------------------------------------------------------ */

export function AccordiBars({ accordi }: { accordi: Accordo[] }) {
  const { t, tl } = useI18n();
  if (!accordi.length) {
    return <p className="text-sm text-muted">{t('grafici.nessunAccordo')}</p>;
  }
  const ordinati = [...accordi].sort((a, b) => b.peso - a.peso);
  return (
    <ul className="space-y-3.5">
      {ordinati.map((a) => {
        const peso = clamp(Math.round(a.peso), 0, 100);
        const nome = tl(a.nome);
        return (
          <li key={a.nome}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
              <span className="font-medium text-ink">{nome}</span>
              <span className="text-xs font-semibold tabular-nums text-muted">{peso}%</span>
            </div>
            <div
              className="h-2.5 overflow-hidden rounded-full bg-line/70"
              role="img"
              aria-label={t('grafici.accordoAria', { nome, peso })}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-brass via-amber to-brass transition-all duration-700"
                style={{ width: `${peso}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------------------------------------------ */
/* Radar stagioni                                                      */
/* ------------------------------------------------------------------ */

export function SeasonRadar({ stagioni }: { stagioni: Record<Stagione, number> }) {
  const { t, tl } = useI18n();
  const dati = STAGIONI.map((s) => ({ stagione: tl(s.label), valore: stagioni[s.value] }));
  return (
    <div className="h-[250px] w-full min-w-0" role="img" aria-label={t('grafici.radarStagioniAria')}>
      <ResponsiveContainer width="100%" height="100%">
        <RadarChart data={dati} cx="50%" cy="50%" outerRadius="72%">
          <PolarGrid stroke="rgb(var(--c-line))" />
          <PolarAngleAxis dataKey="stagione" tick={{ fill: 'rgb(var(--c-muted))', fontSize: 11.5 }} />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          <Radar
            name={t('grafici.adattabilita')}
            dataKey="valore"
            stroke="#B08D57"
            strokeWidth={2}
            fill="#B08D57"
            fillOpacity={0.3}
            isAnimationActive
          />
          <Tooltip
            contentStyle={STILE_TOOLTIP}
            itemStyle={{ color: 'rgb(var(--c-ink))' }}
            labelStyle={{ color: 'rgb(var(--c-muted))', marginBottom: 2 }}
            formatter={(value) => [`${Number(value)}/100`, t('grafici.adattabilita')]}
          />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Giorno vs notte — ciambella                                         */
/* ------------------------------------------------------------------ */

export function DayNightChart({ giorno, notte }: { giorno: number; notte: number }) {
  const { t } = useI18n();
  const dati = [
    { nome: t('grafici.giorno'), valore: clamp(giorno, 0, 100), colore: '#B08D57' },
    { nome: t('grafici.notte'), valore: clamp(notte, 0, 100), colore: '#4F5D75' },
  ];
  const prevalente =
    giorno === notte ? t('grafici.equilibrato') : giorno > notte ? t('grafici.giorno') : t('grafici.notte');
  return (
    <div className="w-full">
      <div className="relative mx-auto h-[190px] w-full max-w-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={dati}
              dataKey="valore"
              nameKey="nome"
              innerRadius="64%"
              outerRadius="92%"
              paddingAngle={3}
              startAngle={90}
              endAngle={-270}
              stroke="none"
              isAnimationActive
            >
              {dati.map((d) => (
                <Cell key={d.nome} fill={d.colore} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={STILE_TOOLTIP}
              itemStyle={{ color: 'rgb(var(--c-ink))' }}
              formatter={(value, name) => [`${Number(value)}/100`, String(name)]}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-muted">
            {t('grafici.prevalente')}
          </span>
          <span className="font-display text-2xl font-medium text-ink">{prevalente}</span>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {dati.map((d) => (
          <div key={d.nome} className="rounded-2xl border border-line bg-raised/60 px-3 py-2.5 text-center">
            <span className="flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: d.colore }} aria-hidden="true" />
              {d.nome}
            </span>
            <span className="mt-1 block font-display text-xl font-medium tabular-nums text-ink">{d.valore}/100</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Timeline olfattiva 0 → fine longevità                               */
/* ------------------------------------------------------------------ */

interface VoceTooltip {
  dataKey?: string | number;
  value?: number | string;
  color?: string;
}

const CHIAVI_FASI: Record<string, string> = {
  Testa: 'grafici.faseTesta',
  Cuore: 'grafici.faseCuore',
  Fondo: 'grafici.faseFondo',
};

function TooltipTimeline({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<VoceTooltip>;
  label?: string | number;
}) {
  const { t } = useI18n();
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={STILE_TOOLTIP} className="px-3.5 py-2.5">
      <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
        {t('grafici.dopo', { quando: String(label) })}
      </p>
      <ul className="space-y-1">
        {payload.map((voce) => {
          const dataKey = String(voce.dataKey);
          const chiave = CHIAVI_FASI[dataKey];
          return (
            <li key={dataKey} className="flex items-center justify-between gap-4 text-xs">
              <span className="flex items-center gap-1.5" style={{ color: 'rgb(var(--c-ink))' }}>
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: voce.color }} aria-hidden="true" />
                {chiave ? t(chiave) : dataKey}
              </span>
              <span className="font-semibold tabular-nums" style={{ color: 'rgb(var(--c-ink))' }}>
                {Number(voce.value)}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function OlfactoryTimeline({ fragranza }: { fragranza: Fragrance }) {
  const { t } = useI18n();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
  const dati = useMemo(() => generaTimeline(fragranza), [fragranza]);
  const metriche = fragranza.metriche;
  return (
    <div>
      <div
        className="h-[260px] w-full min-w-0"
        role="img"
        aria-label={t('grafici.timelineAria', { ore: metriche.longevita_ore_max })}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={dati} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
            <defs>
              <linearGradient id={`tl-testa-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#D9B36C" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#D9B36C" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id={`tl-cuore-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#C48B9F" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#C48B9F" stopOpacity={0.04} />
              </linearGradient>
              <linearGradient id={`tl-fondo-${uid}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#8B6F52" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#8B6F52" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="rgb(var(--c-line))" strokeDasharray="3 6" vertical={false} />
            <XAxis
              dataKey="etichetta"
              tick={{ fill: 'rgb(var(--c-muted))', fontSize: 10.5 }}
              tickLine={false}
              axisLine={{ stroke: 'rgb(var(--c-line))' }}
              minTickGap={34}
              interval="preserveStartEnd"
            />
            <YAxis
              domain={[0, 100]}
              ticks={[0, 50, 100]}
              tick={{ fill: 'rgb(var(--c-muted))', fontSize: 10.5 }}
              tickLine={false}
              axisLine={false}
              width={46}
              tickFormatter={(v: number) => `${v}%`}
            />
            <Tooltip content={<TooltipTimeline />} cursor={{ stroke: 'rgb(var(--c-line))', strokeWidth: 1 }} />
            <Area
              type="monotone"
              dataKey="Testa"
              stroke="#D9B36C"
              strokeWidth={2}
              fill={`url(#tl-testa-${uid})`}
              dot={false}
              activeDot={{ r: 3.5 }}
            />
            <Area
              type="monotone"
              dataKey="Cuore"
              stroke="#C48B9F"
              strokeWidth={2}
              fill={`url(#tl-cuore-${uid})`}
              dot={false}
              activeDot={{ r: 3.5 }}
            />
            <Area
              type="monotone"
              dataKey="Fondo"
              stroke="#8B6F52"
              strokeWidth={2}
              fill={`url(#tl-fondo-${uid})`}
              dot={false}
              activeDot={{ r: 3.5 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D9B36C]" aria-hidden="true" /> {t('grafici.legendaTesta')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#C48B9F]" aria-hidden="true" /> {t('grafici.legendaCuore')}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#8B6F52]" aria-hidden="true" /> {t('grafici.legendaFondo')}
        </span>
        <span className="ms-auto tabular-nums text-ink/70">
          {t('grafici.longevitaStimata', {
            min: metriche.longevita_ore_min,
            max: metriche.longevita_ore_max,
          })}
        </span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Radar comparativo (Confronta)                                       */
/* ------------------------------------------------------------------ */

const COLORI_CONFRONTO = ['#B08D57', '#5C7259', '#9C4F4F', '#4F5D75'];

export function CompareRadar({ profumi }: { profumi: Fragrance[] }) {
  const { t, tl } = useI18n();
  const dati = STAGIONI.map((s) => {
    const riga: Record<string, string | number> = { stagione: tl(s.label) };
    profumi.forEach((p, i) => {
      riga[`p${i}`] = p.stagioni[s.value];
    });
    return riga;
  });

  return (
    <div>
      <div className="h-[300px] w-full min-w-0" role="img" aria-label={t('grafici.compareRadarAria')}>
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={dati} cx="50%" cy="50%" outerRadius="70%">
            <PolarGrid stroke="rgb(var(--c-line))" />
            <PolarAngleAxis dataKey="stagione" tick={{ fill: 'rgb(var(--c-muted))', fontSize: 12 }} />
            <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
            {profumi.map((p, i) => (
              <Radar
                key={p.id}
                name={`${p.brand} · ${p.nome}`}
                dataKey={`p${i}`}
                stroke={COLORI_CONFRONTO[i % COLORI_CONFRONTO.length]}
                fill={COLORI_CONFRONTO[i % COLORI_CONFRONTO.length]}
                fillOpacity={0.12}
                strokeWidth={2}
              />
            ))}
            <Tooltip
              contentStyle={STILE_TOOLTIP}
              itemStyle={{ color: 'rgb(var(--c-ink))' }}
              labelStyle={{ color: 'rgb(var(--c-muted))', marginBottom: 2 }}
              formatter={(value, name) => [`${Number(value)}/100`, String(name)]}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-muted">
        {profumi.map((p, i) => (
          <li key={p.id} className="inline-flex items-center gap-2">
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: COLORI_CONFRONTO[i % COLORI_CONFRONTO.length] }}
              aria-hidden="true"
            />
            <span className="font-medium text-ink">{p.nome}</span> · {p.brand}
          </li>
        ))}
      </ul>
    </div>
  );
}
