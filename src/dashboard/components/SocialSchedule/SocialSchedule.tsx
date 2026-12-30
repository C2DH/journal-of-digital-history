import './SocialSchedule.css'

import Ajv from 'ajv'
import addFormats from 'ajv-formats'
import parse from 'html-react-parser'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import {
  FieldRowSocialMedia,
  Frequency,
  SocialMediaCampaign,
  SocialScheduleProps,
} from './interface'

import { socialMediaCampaign } from '../../schemas/socialmedia'
import { useFormStore } from '../../store'
import {
  getSocialMediaCover,
  getTweetContent,
  postBlueskyCampaign,
  postFacebookCampaign,
} from '../../utils/api/api'
import { notify } from '../../utils/helpers/notification'
import { validateForm } from '../../utils/helpers/schema'
import { cleanThreadContent } from '../../utils/helpers/tweet'
import Blob from '../Blob/Blob'
import LinkButton from '../Buttons/LinkButton/LinkButton'
import { referrer } from './constant'
import Schedule from './DatePicker/DatePicker'
import PostReplies from './PostReplies'
import Tweets from './Tweets'

const ajv = new Ajv({ allErrors: true })
addFormats(ajv)

const FieldRow = ({ label, value, error, warning }: FieldRowSocialMedia) => (
  <div className={`fieldrow ${error ? 'fieldrow-error' : ''}`}>
    <span className="label">{label}</span>
    <span className="value">{error ? warning : value}</span>
  </div>
)

const SocialSchedule = ({ rowData, action, onClose }: SocialScheduleProps) => {
  const { t } = useTranslation()
  const pid = rowData?.row.abstract__pid || 'default-id'

  const [isLoading, setIsLoading] = useState(true)
  const [tweetFileExist, setTweetFileExist] = useState(false)
  const [tweets, setTweets] = useState<string[]>([])
  const [cover, setCover] = useState<string>('')
  const [frequency, setFrequency] = useState<Frequency>({ timeGap: '-', timeUnit: '-' })
  const [form, setForm] = useState<SocialMediaCampaign>({
    repository_url: `https://github.com/jdh-observer/${pid}`,
    article_url: `https://journalofdigitalhistory.org/en/article/${pid}?${referrer(action, pid)}`,
  })
  const { closeModal } = useFormStore()

  // Validation for tweets, covers and form from Github
  const { valid, errors } = validateForm(
    { tweets: tweets, cover_url: cover, ...form },
    socialMediaCampaign,
  )

  if (!valid) {
    console.info('[SocialMediaCampaign] Validation errors:', errors)
  } else {
    console.info('[SocialMediaCampaign] Valid!')
  }

  const getTweetFileContent = async (pid: string) => {
    const res = await getTweetContent(pid)
    const clean = cleanThreadContent(res?.content)
    setTweets(clean)
    setTweetFileExist(true)
  }

  const getSocialMediaImage = async (pid: string) => {
    const res = await getSocialMediaCover(pid)
    setCover(res.download_url)
  }

  const handleFormSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (valid) {
      if (action === 'Bluesky') {
        onClose()
        await postBlueskyCampaign(form)
          .then((res) => {
            notify('success', t('socialCampaign.api.success'), res?.data?.message || '')
          })
          .catch((err: any) => {
            notify('error', t('socialCampaign.api.error'), err?.response?.data?.details || '')
          })
          .finally(() => closeModal())
      }
      if (action === 'Facebook') {
        onClose()
        await postFacebookCampaign(form)
          .then((res) => {
            notify('success', t('socialCampaign.api.success'), res?.data?.message || '')
          })
          .catch((err: any) => {
            notify('error', t('socialCampaign.api.error'), err?.response?.data?.details || '')
          })
          .finally(() => closeModal())
      }
    }
    if (!valid) {
      console.error(errors)
      notify(
        'error',
        t('socialCampaign.validation.error.message'),
        t('socialCampaign.validation.error.submessage'),
      )
      return
    }
  }

  const handleSchedule = (value: string[]) => {
    setForm({
      ...(form || {}),
      schedule_main: value,
    })
  }

  useEffect(() => {
    // allSettled so one failing file doesn't hide the other
    Promise.allSettled([getTweetFileContent(pid), getSocialMediaImage(pid)]).finally(() =>
      setIsLoading(false),
    )
  }, [pid])

  if (isLoading) {
    return (
      <div className="social-schedule-loading">
        <Blob />
      </div>
    )
  }

  return (
    <form id="social-campaign-form" className="social-campaign-form" onSubmit={handleFormSubmit}>
      <div className="social-schedule-container">
        {' '}
        <span>{parse(t('socialCampaign.description'))}</span>
        <FieldRow
          label={`${action} account`}
          value={action === 'Bluesky' ? '@jdighist.bsky.social' : 'journalofdigitalhistory'}
        />
        <FieldRow
          label="Tweet link *"
          value={<LinkButton url={`http://github.com/jdh-observer/${pid}/blob/main/tweets.md`} />}
          error={!tweetFileExist}
          warning={parse(t('socialCampaign.tweets.notExist'))}
        />
        <FieldRow
          label="Time"
          value={
            <Schedule
              action={action}
              frequency={frequency}
              numberTweets={tweets.length}
              onChange={handleSchedule}
            />
          }
        />
        {action === 'Bluesky' && (
          <FieldRow
            label="Post replies"
            value={<PostReplies frequency={frequency} onChange={setFrequency} />}
          />
        )}
        <FieldRow
          label="Tweets *"
          value={<Tweets action={action} tweets={tweets} errors={errors} />}
          error={tweets.length === 0}
          warning={parse(t('socialCampaign.tweets.empty'))}
        />
        <FieldRow
          label="Cover *"
          value={
            <img src={cover} alt="Social Media Cover" className="social-media-cover-image"></img>
          }
          error={!cover}
          warning={parse(t('socialCampaign.cover.notFound'))}
        />
        <FieldRow
          label="Abstract video"
          value={
            <input
              className="input-abstract-video"
              name="abstract-video-url"
              aria-label="Abstract video url"
              placeholder="Give a url as https://vimeo.com/010101010/0000000"
              onChange={(e) => {
                const videoUrl = e.target.value
                setForm((current) => {
                  const next = { ...current }
                  if (videoUrl) {
                    next.video_url = videoUrl
                  } else {
                    delete next.video_url
                  }
                  return next
                })
              }}
            />
          }
        />
      </div>
    </form>
  )
}

export default SocialSchedule
