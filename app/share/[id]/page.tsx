'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { getSharedItem } from '@/lib/share'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Calendar, Palette, CalendarDays, Image as ImageIcon } from 'lucide-react'

export default function SharePage() {
  const params = useParams()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<any>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadShared = async () => {
      try {
        const shared = await getSharedItem(params.id as string)
        if (!shared) {
          setError('Shared item not found')
          return
        }
        setData(shared)
      } catch (err) {
        setError('Failed to load shared item')
      } finally {
        setLoading(false)
      }
    }
    if (params.id) loadShared()
  }, [params.id])

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  if (error) return <div className="min-h-screen flex items-center justify-center">{error}</div>
  if (!data) return null

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <Card className="max-w-2xl w-full">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {data.type === 'date' && <Calendar />}
            {data.type === 'rgb' && <Palette />}
            {data.type === 'week' && <CalendarDays />}
            {data.type === 'image' && <ImageIcon />}
            Shared {data.type}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {data.type === 'date' && data.data && (
            <div className="space-y-4">
              <p><strong>Start:</strong> {data.data.startDate}</p>
              <p><strong>End:</strong> {data.data.endDate}</p>
              <p><strong>Difference:</strong> {data.data.difference?.years} years, {data.data.difference?.months} months, {data.data.difference?.days} days</p>
            </div>
          )}
          {data.type === 'rgb' && data.data && (
            <div className="space-y-4">
              <div className="w-full h-32 rounded-lg" style={{ backgroundColor: data.data.hex }} />
              <p><strong>RGB:</strong> rgb({data.data.r}, {data.data.g}, {data.data.b})</p>
              <p><strong>HEX:</strong> {data.data.hex}</p>
            </div>
          )}
          {data.type === 'week' && data.data && (
            <div className="space-y-4 text-center">
              <p className="text-4xl font-bold">Week {data.data.weekNumber}</p>
              <p>{data.data.formattedDate}</p>
            </div>
          )}
          {data.type === 'image' && data.data?.imageData && (
            <div className="space-y-4">
              <img src={data.data.imageData} alt="Shared" className="w-full rounded-lg" />
            </div>
          )}
          <Button onClick={() => window.location.href = '/'} className="w-full mt-4">
            Use Tool
          </Button>
        </CardContent>
      </Card>
    </div>
  )
}

