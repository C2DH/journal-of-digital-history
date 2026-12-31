import '../../styles/pages/Home.css'
import '../../styles/pages/pages.css'

import { useQuery, useSuspenseQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { Outlet } from 'react-router-dom'

import Badge from '../../components/Badge/Accent/Badge'
import CustomBarChart from '../../components/CustomBarChart/CustomBarChart'
import CustomPieChart from '../../components/CustomPieChart/CustomPieChart'
import Deadline from '../../components/Deadline/Deadline'
import PeerReview from '../../components/PeerReview/PeerReview'
import QueryBoundary from '../../components/QueryBoundary/QueryBoundary'
import SmallCard from '../../components/SmallCard/SmallCard'
import SmallTable from '../../components/SmallTable/SmallTable'
import { getCallforpaperWithDeadlineOpen } from '../../utils/api/api'
import api from '../../utils/api/headers'
import { Abstract } from '../../utils/types'

const abstractsQuery = {
  queryKey: ['newAbstractData'],
  queryFn: (): Promise<Abstract[]> =>
    api
      .get('/api/abstracts/?status=SUBMITTED&limit=8&ordering=-submitted_date')
      .then((r) => r.data.results),
}

const AbstractSubmittedCard = () => {
  const { data: submittedAbstracts } = useSuspenseQuery(abstractsQuery)

  if (submittedAbstracts.length === 0) return null

  return (
    <SmallCard className="home-abstract-card chart">
      <div className="home-abstract-card-header">
        <h2 className="home-abstract-card-title">Abstracts</h2>{' '}
        <Badge text="New" variant="accent" />
      </div>
      <SmallTable
        item="abstracts"
        headers={[
          'pid',
          'title',
          'callpaper_title',
          'submitted_date',
          'contact_lastname',
          'contact_firstname',
        ]}
        data={submittedAbstracts}
      />
    </SmallCard>
  )
}

const KPIRow = () => {
  const fetchCfpOpenData = async () => {
    try {
      const cfpOpen = await getCallforpaperWithDeadlineOpen()
      return cfpOpen
    } catch (error) {
      console.error('Error fetching Call for Papers:', error)
      return []
    }
  }

  const { data } = useSuspenseQuery({
    queryKey: ['cfpOpenData'],
    queryFn: fetchCfpOpenData,
  })

  return (
    <div className="home-counter-row">
      {data.map((cfp) => (
        <Deadline
          key={cfp.id}
          title={cfp.title}
          deadlineAbstract={cfp.deadline_abstract}
          deadlineArticle={cfp.deadline_article}
        />
      ))}
    </div>
  )
}

const Home = () => {
  const { t } = useTranslation()
  const { data: abstracts } = useQuery(abstractsQuery)
  const hasAbstracts = !!abstracts && abstracts.length > 0

  return (
    <div className="home page">
      <h1 className="home-welcome">{t('welcome')}</h1>
      <div className={`home-grid ${hasAbstracts ? 'isAbstract' : ''}`}>
        <QueryBoundary className="home-counter-row">
          <KPIRow />
        </QueryBoundary>
        <QueryBoundary className="home-piechart chart">
          <CustomPieChart />
        </QueryBoundary>
        <QueryBoundary className="home-barchart chart">
          <CustomBarChart />
        </QueryBoundary>
        <QueryBoundary className="home-abstract-card chart">
          <AbstractSubmittedCard />
        </QueryBoundary>
        <QueryBoundary className="home-peerreviewchart-simple chart">
          <PeerReview />
        </QueryBoundary>
      </div>
      <Outlet />
    </div>
  )
}

export default Home
