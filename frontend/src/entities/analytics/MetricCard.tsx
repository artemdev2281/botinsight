import { Card, Statistic } from 'antd'
import type { Metric } from './model'

type MetricCardProps = Pick<Metric, 'label' | 'value' | 'suffix'>

function MetricCard({ label, value, suffix }: MetricCardProps) {
  return (
    <Card>
      <Statistic title={label} value={value ?? '—'} suffix={value === null ? undefined : suffix} groupSeparator=" " />
    </Card>
  )
}

export default MetricCard
