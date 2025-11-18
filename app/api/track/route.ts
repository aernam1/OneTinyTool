import { NextRequest, NextResponse } from 'next/server'
import { createDocument } from '@/lib/firestore'

async function getLocationFromIP(ip: string) {
  try {
    // Skip if IP is localhost or private
    if (ip === 'unknown' || ip.startsWith('127.') || ip.startsWith('192.168.') || ip.startsWith('10.')) {
      return { city: 'Local', state: 'Local' }
    }
    
    const response = await fetch(`http://ip-api.com/json/${ip}?fields=status,message,city,regionName`)
    const data = await response.json()
    
    if (data.status === 'success') {
      return {
        city: data.city || 'Unknown',
        state: data.regionName || 'Unknown'
      }
    }
    return { city: 'Unknown', state: 'Unknown' }
  } catch (error) {
    console.error('Geolocation error:', error)
    return { city: 'Unknown', state: 'Unknown' }
  }
}

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown'
    
    const cleanIP = ip.split(',')[0].trim() // Get first IP if multiple
    
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const referer = request.headers.get('referer') || 'direct'
    
    // Get location from IP
    const location = await getLocationFromIP(cleanIP)
    
    const visitorData = {
      ip: cleanIP,
      city: location.city,
      state: location.state,
      userAgent,
      referer,
      timestamp: new Date(),
      path: request.nextUrl.pathname || '/',
    }
    
    await createDocument('visitors', visitorData)
    
    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Tracking error:', error)
    return NextResponse.json({ success: false }, { status: 500 })
  }
}

