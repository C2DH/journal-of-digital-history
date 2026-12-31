import { QueryErrorResetBoundary } from '@tanstack/react-query'
import { ReactNode } from 'react'
import { ErrorBoundary } from 'react-error-boundary'
import { useTranslation } from 'react-i18next'

import Feedback from '../Feedback/Feedback'
import SmallCard from '../SmallCard/SmallCard'

interface QueryBoundaryProps {
  children: ReactNode
  className?: string
}

const QueryBoundary = ({ children, className = '' }: QueryBoundaryProps) => {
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
          {children}
        </ErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  )
}

export default QueryBoundary
