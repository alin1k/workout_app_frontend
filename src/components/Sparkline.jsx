const W = 64;
const H = 26;
const PAD = 4;

// Tiny trend line without axes. Purely decorative: the status next to it says
// the same thing in words.
function Sparkline({ values }) {
  if (values.length < 2) return <span className="spark" aria-hidden="true" />;

  const min = Math.min(...values);
  const max = Math.max(...values);
  // A flat series is drawn through the middle. Changes under 5% are kept small
  // so ordinary wobble doesn't look like a cliff.
  const span = Math.max(max - min, max * 0.05) || 1;
  const mid = (min + max) / 2;
  const points = values.map((v, i) => [
    PAD + (i / (values.length - 1)) * (W - PAD * 2),
    H / 2 - ((v - mid) / span) * (H - PAD * 2),
  ]);
  const [endX, endY] = points[points.length - 1];

  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
      <polyline className="spark-line" points={points.map((p) => p.join(',')).join(' ')} />
      <circle className="spark-dot" cx={endX} cy={endY} r="3" />
    </svg>
  );
}

export default Sparkline;
