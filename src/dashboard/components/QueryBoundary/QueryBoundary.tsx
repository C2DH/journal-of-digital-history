import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ReactNode, Suspense } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useTranslation } from 'react-i18next'

import Feedback from '../Feedback/Feedback'
import SmallCard from '../SmallCard/SmallCard'

interface QueryBoundaryProps {
  children: ReactNode
  fallback: ReactNode
  className?: string
}

const QueryBoundary = ({ children, fallback, className = '' }: QueryBoundaryProps) => {
  const { t } = useTranslation()

  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <ErrorBoundary
          onReset={reset}
          fallback={
            <SmallCard className={className}>
              <Feedback type="error" message={t('error.section')} />
            </SmallCard>
          }
        >
          <Suspense fallback={fallback}>{children}</Suspense>
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

export default QueryBoundary
