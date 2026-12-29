export const socialMediaCampaign = {
  type: 'object',
  properties: {
    repository_url: { type: 'string', format: 'uri' },
    article_url: { type: 'string', format: 'uri' },
    schedule_main: {
      type: 'array',
      items: {
        type: 'string',
        oneOf: [
          {
            maxLength: 0,
          },
          {
            format: 'date-time',
            minLength: 1,
          },
        ],
      },
      minItems: 0,
    },
    tweets: {
      type: 'array',
      items: { type: 'string', minLength: 1, maxLength: 250 },
      minItems: 1,
    },
    cover_url: { type: 'string', format: 'uri' },
    video_url: { type: 'string', format: 'uri' },
  },
  required: ['repository_url', 'article_url', 'cover_url'],
  additionalProperties: false,
}
