const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const FIELD_ALIASES = {
  month: ["month", "Month", "campaign_month", "Campaign Month"],
  revenue: ["revenue", "Revenue", "total_revenue", "Total Revenue"],
  openRate: [
    "open_rate",
    "Open Rate",
    "openRate",
    "OpenRate",
    "open rate",
    "Open rate",
  ],
  ctr: ["ctr", "CTR", "click_through_rate", "Click Through Rate"],
};

function normalizeNumber(value) {
  if (value === null || value === undefined) {
    return NaN;
  }

  if (typeof value === "number") {
    return value;
  }

  if (typeof value === "string") {
    const cleaned = value.replace(/[$,%\s,]/g, "");
    return Number.parseFloat(cleaned);
  }

  return Number.parseFloat(value);
}

function getFieldValue(record, aliases) {
  for (const alias of aliases) {
    if (Object.prototype.hasOwnProperty.call(record, alias)) {
      return record[alias];
    }
  }
  return undefined;
}

function parseMonth(value) {
  if (typeof value === "number") {
    if (value >= 1 && value <= 12) {
      return value;
    }
    return null;
  }

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  if (!trimmed) {
    return null;
  }

  const asNumber = Number.parseInt(trimmed, 10);
  if (!Number.isNaN(asNumber) && asNumber >= 1 && asNumber <= 12) {
    return asNumber;
  }

  const monthIndex = MONTH_NAMES.findIndex(
    (month) => month.toLowerCase() === trimmed.toLowerCase(),
  );
  if (monthIndex >= 0) {
    return monthIndex + 1;
  }

  return null;
}

function monthLabel(monthNumber) {
  return MONTH_NAMES[monthNumber - 1] || `Month ${monthNumber}`;
}

function calculateLinearTrend(values) {
  if (values.length < 2) {
    return "stable";
  }

  const first = values[0];
  const last = values[values.length - 1];
  if (last > first) {
    return "increasing";
  }
  if (last < first) {
    return "decreasing";
  }
  return "stable";
}

function average(values) {
  if (!values.length) {
    return null;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function formatMoney(value) {
  return value.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function analyzeEmailPerformance(records) {
  const normalized = records
    .map((record) => {
      const monthRaw = getFieldValue(record, FIELD_ALIASES.month);
      const revenueRaw = getFieldValue(record, FIELD_ALIASES.revenue);
      const openRateRaw = getFieldValue(record, FIELD_ALIASES.openRate);
      const ctrRaw = getFieldValue(record, FIELD_ALIASES.ctr);

      const monthNumber = parseMonth(monthRaw);
      const revenue = normalizeNumber(revenueRaw);
      const openRate = normalizeNumber(openRateRaw);
      const ctr = normalizeNumber(ctrRaw);

      return {
        monthNumber,
        monthName: monthLabel(monthNumber),
        revenue,
        openRate,
        ctr,
      };
    })
    .filter(
      (record) =>
        record.monthNumber !== null &&
        Number.isFinite(record.revenue) &&
        Number.isFinite(record.openRate) &&
        Number.isFinite(record.ctr),
    )
    .sort((a, b) => a.monthNumber - b.monthNumber);

  if (!normalized.length) {
    return {
      best_month: "",
      worst_month: "",
      insights: [
        "No valid records were found. Ensure each row has month, revenue, open rate, and CTR.",
      ],
    };
  }

  const bestRevenueRow = normalized.reduce((best, current) =>
    current.revenue > best.revenue ? current : best,
  );
  const worstCtrRow = normalized.reduce((worst, current) =>
    current.ctr < worst.ctr ? current : worst,
  );

  const openRates = normalized.map((row) => row.openRate);
  const ctrRates = normalized.map((row) => row.ctr);
  const revenueValues = normalized.map((row) => row.revenue);

  const openTrend = calculateLinearTrend(openRates);
  const ctrTrend = calculateLinearTrend(ctrRates);

  const avgOpenRate = average(openRates);
  const avgCtr = average(ctrRates);

  const openRateStart = openRates[0];
  const openRateEnd = openRates[openRates.length - 1];
  const ctrStart = ctrRates[0];
  const ctrEnd = ctrRates[ctrRates.length - 1];

  const insights = [
    `Best month by revenue: ${bestRevenueRow.monthName} ($${formatMoney(bestRevenueRow.revenue)}).`,
    `Worst month by CTR: ${worstCtrRow.monthName} (${worstCtrRow.ctr.toFixed(2)}%).`,
    `Open rate trend: ${openTrend} from ${openRateStart.toFixed(2)}% to ${openRateEnd.toFixed(2)}% (change: ${(openRateEnd - openRateStart).toFixed(2)} pts).`,
    `CTR trend: ${ctrTrend} from ${ctrStart.toFixed(2)}% to ${ctrEnd.toFixed(2)}% (change: ${(ctrEnd - ctrStart).toFixed(2)} pts).`,
    `Average open rate: ${avgOpenRate?.toFixed(2)}%.`,
    `Average CTR: ${avgCtr?.toFixed(2)}%.`,
  ];

  return {
    best_month: bestRevenueRow.monthName,
    worst_month: worstCtrRow.monthName,
    insights,
  };
}

module.exports = {
  analyzeEmailPerformance,
};
