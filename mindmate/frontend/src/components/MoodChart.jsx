import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { MOOD_OPTIONS, getMoodMeta } from './MoodBadge';

function MoodTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const point = payload[0].payload;
  return (
    <div className="rounded-2xl border border-[#E3ECE6] bg-white px-3.5 py-2.5 text-xs shadow-card">
      <p className="font-semibold text-[#303B35]">
        {point.emoji} {point.mood}
      </p>
      <p className="mt-0.5 text-[#849087]">{point.fullDate}</p>
    </div>
  );
}

export function MoodTrendChart({ entries = [], height = 220 }) {
  if (!entries.length) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-[#C7DACD] bg-[#F7F8F4]/70 px-4 text-center text-sm text-[#849087]">
        Log your mood to see your gentle trend line grow over time.
      </div>
    );
  }

  const data = [...entries]
    .slice(0, 14)
    .reverse()
    .map((entry) => {
      const meta = getMoodMeta(entry.mood);
      const dt = new Date(entry.created_at);
      return {
        date: dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        fullDate: dt.toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
        score: meta.score,
        mood: entry.mood,
        emoji: meta.emoji,
      };
    });

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
          <defs>
            <linearGradient id="mindmateSageGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#789B83" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#789B83" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#EEF3EE" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: '#849087' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            domain={[1, 6]}
            ticks={[1, 2, 3, 4, 5, 6]}
            tick={{ fontSize: 11, fill: '#849087' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip content={<MoodTooltip />} />
          <Area
            type="monotone"
            dataKey="score"
            stroke="#426B55"
            strokeWidth={2.5}
            fillOpacity={1}
            fill="url(#mindmateSageGradient)"
            activeDot={{ r: 5, fill: '#426B55', stroke: '#FFFFFF', strokeWidth: 2 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MoodDistributionChart({ distribution = {}, height = 220 }) {
  const data = MOOD_OPTIONS.map((opt) => ({
    name: opt.value,
    shortName: `${opt.emoji} ${opt.value.split(' ').pop()}`,
    count: distribution[opt.value] || 0,
    color: opt.hex,
  }));

  const total = data.reduce((sum, item) => sum + item.count, 0);
  if (total === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-2xl border border-dashed border-[#C7DACD] bg-[#F7F8F4]/70 px-4 text-center text-sm text-[#849087]">
        Your mood distribution will appear here once you record check-ins.
      </div>
    );
  }

  return (
    <div style={{ width: '100%', height }}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: -24, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EEF3EE" vertical={false} />
          <XAxis
            dataKey="shortName"
            tick={{ fontSize: 11, fill: '#849087' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            allowDecimals={false}
            tick={{ fontSize: 11, fill: '#849087' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: '#F7F8F4' }}
            contentStyle={{
              borderRadius: '14px',
              border: '1px solid #E3ECE6',
              fontSize: '12px',
              color: '#303B35',
            }}
          />
          <Bar dataKey="count" radius={[10, 10, 4, 4]} maxBarSize={36}>
            {data.map((entry) => (
              <Cell key={entry.name} fill={entry.color} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
