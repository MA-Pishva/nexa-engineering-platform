'use client';

import {TVError} from '@/components/ui/TVError';
import {useTranslations, useLocale} from 'next-intl';
import {useEffect} from 'react';

type Props = {
  error: Error & {digest?: string; status?: number; statusCode?: number};
  reset: () => void;
};

export default function Error({error, reset}: Props) {
  const t = useTranslations('ErrorPage');
  const locale = useLocale();

  useEffect(() => {
    console.error(error);
  }, [error]);

  const message =
    (error?.message && error.message.trim()) || t('messageDefault');
  const code = String(error?.status ?? error?.statusCode ?? 500);

  return (
    <div className="mx-auto max-w-3xl p-6">
      <TVError
        code={code}
        title={t('title')}
        message={message}
        actionHref={`/${locale}`}         
        actionLabel={t('goHome')}
      />

      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={reset}                   
          className="rounded-md border px-4 py-2"
          aria-label={t('tryAgain')}
        >
          {t('tryAgain')}
        </button>

        {error?.digest && (
          <details className="ml-auto text-sm opacity-70">
            <summary>{t('details')}</summary>
            <pre className="mt-2 whitespace-pre-wrap break-words">
              {error.digest}
            </pre>
          </details>
        )}
      </div>
    </div>
  );
}
