'use client'

import { useState, useEffect } from 'react'
import { getCollection, orderBy, limit } from '@/lib/firestore'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

interface Visitor {
  id: string
  ip: string
  city?: string
  state?: string
  userAgent: string
  referer: string
  timestamp: any
  path: string
}

export default function AdminPage() {
  const [visitors, setVisitors] = useState<Visitor[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadVisitors = async () => {
      try {
        const data = await getCollection<Visitor>('visitors', [
          orderBy('timestamp', 'desc'),
          limit(100)
        ])
        setVisitors(data)
      } catch (error) {
        console.error('Error loading visitors:', error)
      } finally {
        setLoading(false)
      }
    }
    loadVisitors()
  }, [])

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'Unknown'
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleString()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 p-8">
      <Card className="max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="text-2xl">Visitor Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p>Loading visitors...</p>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground">
                Total visitors: {visitors.length}
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-2">IP Address</th>
                      <th className="text-left p-2">Location</th>
                      <th className="text-left p-2">Time</th>
                      <th className="text-left p-2">Path</th>
                      <th className="text-left p-2">Referer</th>
                      <th className="text-left p-2">User Agent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visitors.map((visitor) => (
                      <tr key={visitor.id} className="border-b">
                        <td className="p-2 font-mono">{visitor.ip}</td>
                        <td className="p-2">
                          {visitor.city && visitor.state 
                            ? `${visitor.city}, ${visitor.state}`
                            : visitor.city || visitor.state || 'Unknown'}
                        </td>
                        <td className="p-2">{formatDate(visitor.timestamp)}</td>
                        <td className="p-2">{visitor.path}</td>
                        <td className="p-2 text-xs truncate max-w-xs">
                          {visitor.referer}
                        </td>
                        <td className="p-2 text-xs truncate max-w-md">
                          {visitor.userAgent}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

