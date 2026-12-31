import Skeleton from './Skeleton'
import SmallCard from '../SmallCard/SmallCard'

const SkeletonCard = ({ className = '' }: { className?: string }) => (
  <SmallCard className={`skeleton-card ${className}`}>
    <Skeleton className="skeleton-title" />
    <Skeleton className="skeleton-body" />
  </SmallCard>
)

export default SkeletonCard
