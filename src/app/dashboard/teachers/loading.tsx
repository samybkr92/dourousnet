import { PageSkeleton } from '@/components/dashboard/PageSkeleton'

export default function Loading() {
  return <PageSkeleton cards={8} columns="repeat(auto-fill, minmax(300px, 1fr))" />
}
