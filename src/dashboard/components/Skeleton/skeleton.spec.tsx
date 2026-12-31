import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'

import SkeletonCard from './SkeletonCard'

describe('SkeletonCard', () => {
  it('renders hidden placeholders inside a card with the given class', () => {
    const { container } = render(<SkeletonCard className="home-piechart" />)

    expect(container.querySelector('.small-card.skeleton-card.home-piechart')).toBeTruthy()
    expect(container.querySelectorAll('.skeleton[aria-hidden="true"]')).toHaveLength(2)
  })
})
