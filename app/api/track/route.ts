import { NextRequest, NextResponse } from 'next/server'
import { createDocument } from '@/lib/firestore'

export async function POST(request: NextRequest) {
  try {
    const ip = request.headers.get('x-forwarded-for') || 
               request.headers.get('x-real-ip') || 
               'unknown'
    
    const userAgent = request.headers.get('user-agent') || 'unknown'
    const referer = request.headers.get('referer') || 'direct'
    
    const visitorData = {
      ip: ip.split(',')[0].trim(), // Get first IP if multiple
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

