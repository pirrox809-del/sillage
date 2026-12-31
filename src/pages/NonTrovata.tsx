import { useEffect } from 'react';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/ui';
import { useI18n } from '../i18n';

export function NonTrovata() {
  const { t } = useI18n();

  useEffect(() => {
    document.title = t('nonTrovata.titoloDocumento');
  }, [t]);

  return (
    <div className="wrap py-20">
      <EmptyState
        icona={<Compass className="h-6 w-6" aria-hidden="true" />}
        titolo={t('nonTrovata.titolo')}
        testo={t('nonTrovata.testo')}
        azione={
          <div className="flex flex-wrap justify-center gap-2">
            <a href="#/catalogo" className="btn-primary">
              {t('nonTrovata.vaiCatalogo')}
            </a>
            <a href="#/routine" className="btn-outline">
              {t('nonTrovata.apriRoutine')}
            </a>
          </div>
        }
      />
    </div>
  );
}
