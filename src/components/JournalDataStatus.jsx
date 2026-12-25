'use client'

import Link from 'next/link'

export default function JournalDataStatus({
  mode,
  saving,
  syncError,
  onRetrySync,
  legacyAvailable,
  importingLegacy,
  legacyError,
  onImportLegacy,
  onDismissLegacy,
}) {
  return (
    <>
      <div className={`journal-account-bar${mode === 'account' ? ' is-account' : ''}`}>
        {mode === 'account' ? (
          <p>
            <strong>
              {syncError
                ? 'Não foi possível salvar na sua conta.'
                : saving
                  ? 'Salvando na sua conta...'
                  : 'Salvo na sua conta.'}
            </strong>{' '}
            Seus dados do diário aparecem quando você entrar com esta conta em outro dispositivo.
          </p>
        ) : (
          <p>
            <strong>Modo visitante.</strong> Seus dados ficam somente neste navegador e não
            aparecem em outra conta. <Link href="/login">Entre</Link> para salvar na sua conta.
          </p>
        )}
      </div>

      {syncError && (
        <div className="journal-legacy-banner is-error" role="alert">
          <p>{syncError}</p>
          {onRetrySync && (
            <div className="journal-actions">
              <button
                className="button button-secondary"
                type="button"
                onClick={() => void onRetrySync()}
              >
                Tentar novamente
              </button>
            </div>
          )}
        </div>
      )}

      {legacyAvailable && (
        <div className="journal-legacy-banner">
          <p>
            Encontramos dados antigos do diário salvos neste navegador, de quando eles ainda não
            eram separados por conta.{' '}
            {mode === 'account'
              ? 'Eles podem ter sido salvos por outra conta. Importe apenas se forem seus.'
              : 'Você pode usá-los neste navegador.'}
          </p>
          {legacyError && (
            <p className="journal-legacy-error" role="alert">
              {legacyError}
            </p>
          )}
          <div className="journal-actions">
            <button
              className="button button-primary"
              type="button"
              disabled={importingLegacy}
              onClick={() => void onImportLegacy()}
            >
              {importingLegacy
                ? 'Importando...'
                : mode === 'account'
                  ? 'Importar para minha conta'
                  : 'Usar dados deste dispositivo'}
            </button>
            <button
              className="button button-quiet"
              type="button"
              disabled={importingLegacy}
              onClick={onDismissLegacy}
            >
              Agora não
            </button>
          </div>
        </div>
      )}
    </>
  )
}
