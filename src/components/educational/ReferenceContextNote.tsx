import { REFERENCE_NOTE } from '@/lib/constants/reference';

export function ReferenceContextNote() {
  return (
    <aside
      className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 text-xs text-gray-500 dark:text-gray-400"
      aria-label="Reference context"
    >
      <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">Historical Reference Context</p>
      <ul className="flex flex-col gap-1">
        <li>
          S&amp;P 500 annualized 30-yr return:{' '}
          <span className="text-gray-700 dark:text-gray-300">{REFERENCE_NOTE.sp500Annualized30YearReturn}</span>
        </li>
        <li>
          DJIA annualized 30-yr return:{' '}
          <span className="text-gray-700 dark:text-gray-300">{REFERENCE_NOTE.djiaAnnualized30YearReturn}</span>
        </li>
        <li>
          Federal Funds target range:{' '}
          <span className="text-gray-700 dark:text-gray-300">{REFERENCE_NOTE.fedFundsTargetRange}</span>{' '}
          (as of {REFERENCE_NOTE.fedFundsAsOf})
        </li>
      </ul>
      <p className="mt-2 italic">{REFERENCE_NOTE.disclaimer}</p>
    </aside>
  );
}
