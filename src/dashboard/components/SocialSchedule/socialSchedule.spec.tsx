import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getSocialMediaCover, getTweetContent, postBlueskyCampaign } from '../../utils/api/api'
import { notify } from '../../utils/helpers/notification'
import SocialSchedule from './SocialSchedule'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))

vi.mock('../../store', () => ({
  useFormStore: () => ({ closeModal: vi.fn() }),
}))

vi.mock('../../utils/api/api', () => ({
  getTweetContent: vi.fn(),
  getSocialMediaCover: vi.fn(),
  postBlueskyCampaign: vi.fn(),
  postFacebookCampaign: vi.fn(),
}))

vi.mock('../../utils/helpers/notification', () => ({ notify: vi.fn() }))

vi.mock('../Buttons/LinkButton/LinkButton', () => ({
  default: () => <div data-testid="link-button" />,
}))
vi.mock('./DatePicker/DatePicker', () => ({ default: () => <div data-testid="schedule" /> }))
vi.mock('./PostReplies', () => ({ default: () => <div data-testid="post-replies" /> }))
vi.mock('./Tweets', () => ({
  default: ({ tweets }: { tweets: string[] }) => <div data-testid="tweets">{tweets.length}</div>,
}))

const rowData = { row: { abstract__pid: 'jdh001' } }
const COVER_URL = 'https://example.org/socialmediacover.png'

const renderComponent = (action = 'Bluesky') =>
  render(<SocialSchedule rowData={rowData} action={action} onClose={vi.fn()} />)

describe('SocialSchedule', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(getTweetContent).mockResolvedValue({ content: 'Post thread:\n1. First tweet' })
    vi.mocked(getSocialMediaCover).mockResolvedValue({ download_url: COVER_URL })
  })

  it('shows only the loader while tweets.md and the cover are loading', () => {
    vi.mocked(getTweetContent).mockReturnValue(new Promise(() => {}))
    vi.mocked(getSocialMediaCover).mockReturnValue(new Promise(() => {}))

    const { container } = renderComponent()

    expect(container.querySelector('.social-schedule-loading')).toBeInTheDocument()
    expect(screen.queryByText('socialCampaign.tweets.notExist')).not.toBeInTheDocument()
    expect(screen.queryByText('socialCampaign.cover.notFound')).not.toBeInTheDocument()
  })

  it('renders tweets and cover without warnings once loaded', async () => {
    renderComponent()

    expect(await screen.findByTestId('tweets')).toHaveTextContent('1')
    expect(screen.getByAltText('Social Media Cover')).toHaveAttribute('src', COVER_URL)
    expect(screen.queryByText('socialCampaign.tweets.notExist')).not.toBeInTheDocument()
    expect(screen.queryByText('socialCampaign.cover.notFound')).not.toBeInTheDocument()
  })

  it('shows the tweets.md warning when the file cannot be loaded', async () => {
    vi.mocked(getTweetContent).mockRejectedValue(new Error('404'))

    renderComponent()

    expect(await screen.findByText('socialCampaign.tweets.notExist')).toBeInTheDocument()
    expect(screen.getByAltText('Social Media Cover')).toBeInTheDocument()
  })

  it('shows the cover warning when the cover cannot be loaded', async () => {
    vi.mocked(getSocialMediaCover).mockRejectedValue(new Error('404'))

    renderComponent()

    expect(await screen.findByText('socialCampaign.cover.notFound')).toBeInTheDocument()
    expect(screen.getByTestId('tweets')).toBeInTheDocument()
  })

  it('notifies and does not post when the form is invalid', async () => {
    vi.mocked(getTweetContent).mockRejectedValue(new Error('404'))
    vi.mocked(getSocialMediaCover).mockRejectedValue(new Error('404'))

    const { container } = renderComponent()
    await screen.findByText('socialCampaign.tweets.notExist')

    fireEvent.submit(container.querySelector('form') as HTMLFormElement)

    await waitFor(() =>
      expect(notify).toHaveBeenCalledWith(
        'error',
        'socialCampaign.validation.error.message',
        'socialCampaign.validation.error.submessage',
      ),
    )
    expect(postBlueskyCampaign).not.toHaveBeenCalled()
  })
})
