import { useMemo } from 'react';
import { generateQrMatrix } from '../utils/qrMatrix';

interface QrCodeSvgProps {
  value: string;
  sizePx?: number;
  label?: string;
}

export function QrCodeSvg({ value, sizePx = 128, label }: QrCodeSvgProps) {
  const matrix = useMemo(() => generateQrMatrix(value, 25), [value]);
  const n = matrix.length;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={`0 0 ${n + 4} ${n + 4}`}
      role="img"
      aria-label={label || `QR pass code ${value}`}
      className="bg-white rounded-xl border border-stone-200 p-1.5 shrink-0"
    >
      <rect x="0" y="0" width={n + 4} height={n + 4} fill="#FFFFFF" />
      {matrix.map((row, r) =>
        row.map((on, c) =>
          on ? (
            <rect
              key={`${r}-${c}`}
              x={c + 2}
              y={r + 2}
              width="1.03"
              height="1.03"
              fill="#0B1F3A"
            />
          ) : null,
        ),
      )}
    </svg>
  );
}
