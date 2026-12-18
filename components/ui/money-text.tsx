type MoneyTextProps = {
  /** An integer number of satang; keeping the input in satang avoids float arithmetic. */
  amountSatang: number;
  className?: string;
};

const wholeBaht = new Intl.NumberFormat("th-TH", { maximumFractionDigits: 0 });

export function MoneyText({ amountSatang, className = "" }: MoneyTextProps) {
  if (!Number.isSafeInteger(amountSatang)) {
    throw new TypeError("amountSatang must be a safe integer");
  }

  const absoluteSatang = Math.abs(amountSatang);
  const baht = Math.floor(absoluteSatang / 100);
  const satang = String(absoluteSatang % 100).padStart(2, "0");
  const sign = amountSatang < 0 ? "−" : "";

  return (
    <span className={`tabular-nums ${className}`}>
      {sign}฿{wholeBaht.format(baht)}.{satang}
    </span>
  );
}
