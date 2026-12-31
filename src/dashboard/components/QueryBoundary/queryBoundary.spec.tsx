import { QueryClient, QueryClientProvider, useSuspenseQuery } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import QueryBoundary from './QueryBoundary'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

const Section = ({ queryFn }: { queryFn: () => Promise<string> }) => {
  const { data } = useSuspenseQuery({ queryKey: [queryFn.name], queryFn })
  return <p>{data}</p>
}

const renderSections = () => {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const failing = () => Promise.reject(new Error('Server down'))
  const working = () => Promise.resolve('section ok')

  return render(
    <QueryClientProvider client={queryClient}>
      <QueryBoundary className="failing-card" fallback={<p>loading failing</p>}>
        <Section queryFn={failing} />
      </QueryBoundary>
      <QueryBoundary fallback={<p>loading working</p>}>
        <Section queryFn={working} />
      </QueryBoundary>
    </QueryClientProvider>,
  )
}

describe('QueryBoundary', () => {
  afterEach(() => vi.restoreAllMocks())

  it('shows an error feedback for the failing section and keeps the others', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { container } = renderSections()

    expect(screen.getByText('loading working')).toBeInTheDocument()
    expect(await screen.findByText('error.section')).toBeInTheDocument()
    expect(screen.getByText('section ok')).toBeInTheDocument()
    expect(container.querySelector('.failing-card')).toBeTruthy()
  })
})
