import { PageSkeleton } from '@/components/dashboard/PageSkeleton'

export default function Loading() {
  return <PageSkeleton cards={7} columns="repeat(auto-fill, minmax(180px, 1fr))" aside />
}
