'use client'

import { useState, useEffect, useRef, useCallback } from 'react'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'

import { Input } from '@/components/ui/input'

import { Label } from '@/components/ui/label'

import { Button } from '@/components/ui/button'

import { Calendar, Palette, CalendarDays, Image as ImageIcon, Share2 } from 'lucide-react'
import { createShareLink, copyToClipboard } from '@/lib/share'

type Tool = 'date' | 'rgb' | 'week' | 'image'

export default function OneTinyTool() {
  const [activeTool, setActiveTool] = useState<Tool>('date')

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <Card className="shadow-2xl">
          <CardHeader className="space-y-4">
            <CardTitle className="text-3xl text-center">
              OneTinyTool
            </CardTitle>
            <CardDescription className="text-center">
              A collection of useful web tools
            </CardDescription>
            <div className="flex flex-wrap gap-2 justify-center pt-2">
              <Button
                variant={activeTool === 'date' ? 'default' : 'outline'}
                onClick={() => setActiveTool('date')}
                className="flex items-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Date Calculator
              </Button>
              <Button
                variant={activeTool === 'rgb' ? 'default' : 'outline'}
                onClick={() => setActiveTool('rgb')}
                className="flex items-center gap-2"
              >
                <Palette className="w-4 h-4" />
                RGB to HEX
              </Button>
              <Button
                variant={activeTool === 'week' ? 'default' : 'outline'}
                onClick={() => setActiveTool('week')}
                className="flex items-center gap-2"
              >
                <CalendarDays className="w-4 h-4" />
                Week Number
              </Button>
              <Button
                variant={activeTool === 'image' ? 'default' : 'outline'}
                onClick={() => setActiveTool('image')}
                className="flex items-center gap-2"
              >
                <ImageIcon className="w-4 h-4" />
                Image Converter
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {activeTool === 'date' && <DateDifferenceCalculator />}
            {activeTool === 'rgb' && <RgbToHexConverter />}
            {activeTool === 'week' && <WeekNumberCalculator />}
            {activeTool === 'image' && <PhotoSettingsSimulator />}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function DateDifferenceCalculator() {
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [difference, setDifference] = useState<{
    years: number
    months: number
    days: number
    totalDays: number
  } | null>(null)
  const [sharing, setSharing] = useState(false)

  const handleShare = async () => {
    if (!difference) return
    setSharing(true)
    try {
      const link = await createShareLink('date', { startDate, endDate, difference })
      await copyToClipboard(link)
      alert(`Link copied to clipboard!\n${link}`)
    } catch (error: any) {
      console.error('Share error:', error)
      alert(`Failed to create share link: ${error?.message || 'Unknown error'}`)
    }
    setSharing(false)
  }

  const calculateDifference = (start: string, end: string) => {
    if (!start || !end) {
      setDifference(null)
      return
    }

    const startDateObj = new Date(start)
    const endDateObj = new Date(end)

    if (isNaN(startDateObj.getTime()) || isNaN(endDateObj.getTime())) {
      setDifference(null)
      return
    }

    let earlier = startDateObj
    let later = endDateObj
    let isNegative = false

    if (startDateObj > endDateObj) {
      earlier = endDateObj
      later = startDateObj
      isNegative = true
    }

    const totalDays = Math.floor((later.getTime() - earlier.getTime()) / (1000 * 60 * 60 * 24))

    let years = later.getFullYear() - earlier.getFullYear()
    let months = later.getMonth() - earlier.getMonth()
    let days = later.getDate() - earlier.getDate()

    if (days < 0) {
      months--
      const prevMonth = new Date(later.getFullYear(), later.getMonth(), 0)
      days += prevMonth.getDate()
    }

    if (months < 0) {
      years--
      months += 12
    }

    setDifference({
      years: isNegative ? -years : years,
      months: isNegative ? -months : months,
      days: isNegative ? -days : days,
      totalDays: isNegative ? -totalDays : totalDays
    })
  }

  useEffect(() => {
    calculateDifference(startDate, endDate)
  }, [startDate, endDate])

  useEffect(() => {
    const today = new Date()
    const oneYearAgo = new Date(today)
    oneYearAgo.setFullYear(today.getFullYear() - 1)
    
    setStartDate(oneYearAgo.toISOString().split('T')[0])
    setEndDate(today.toISOString().split('T')[0])
  }, [])

  const getDifferenceText = () => {
    if (!difference) return 'Select both dates'
    
    const parts = []
    if (difference.years !== 0) {
      parts.push(`${Math.abs(difference.years)} year${Math.abs(difference.years) !== 1 ? 's' : ''}`)
    }
    if (difference.months !== 0) {
      parts.push(`${Math.abs(difference.months)} month${Math.abs(difference.months) !== 1 ? 's' : ''}`)
    }
    if (difference.days !== 0) {
      parts.push(`${Math.abs(difference.days)} day${Math.abs(difference.days) !== 1 ? 's' : ''}`)
    }

    if (parts.length === 0) return 'Same date'
    
    const text = parts.join(', ')
    return difference.totalDays < 0 ? `-${text}` : text
  }

  return (
    <div className="space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="start-date">Start Date</Label>
                <Input
                  id="start-date"
                  type="date"
                  value={startDate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setStartDate(e.target.value)}
                  className="text-base"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="end-date">End Date</Label>
                <Input
                  id="end-date"
                  type="date"
                  value={endDate}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEndDate(e.target.value)}
                  className="text-base"
                />
              </div>
            </div>

            {difference && (
              <>
                <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg p-6 text-white">
                  <p className="text-xs font-semibold uppercase tracking-wider opacity-80 mb-2">
                    Time Difference
                  </p>
                  <p className="text-2xl font-bold">
                    {getDifferenceText()}
                  </p>
                  {difference.totalDays < 0 && (
                    <p className="text-xs opacity-70 mt-2">
                      (End date is before start date)
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-secondary rounded-lg p-4 text-center">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Years
                    </p>
                    <p className="text-2xl font-bold">
                      {Math.abs(difference.years)}
                    </p>
                  </div>
                  <div className="bg-secondary rounded-lg p-4 text-center">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Months
                    </p>
                    <p className="text-2xl font-bold">
                      {Math.abs(difference.months)}
                    </p>
                  </div>
                  <div className="bg-secondary rounded-lg p-4 text-center">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">
                      Days
                    </p>
                    <p className="text-2xl font-bold">
                      {Math.abs(difference.days)}
                    </p>
                  </div>
                </div>

                <div className="bg-secondary rounded-lg p-4">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Total Days
                  </p>
                  <p className="text-lg font-mono font-bold">
                    {Math.abs(difference.totalDays).toLocaleString()} day{Math.abs(difference.totalDays) !== 1 ? 's' : ''}
                  </p>
                </div>
                <Button onClick={handleShare} disabled={sharing} variant="outline" className="w-full">
                  <Share2 className="w-4 h-4 mr-2" />
                  {sharing ? 'Sharing...' : 'Share'}
                </Button>
              </>
            )}
    </div>
  )
}

function RgbToHexConverter() {
  const [r, setR] = useState('128')
  const [g, setG] = useState('128')
  const [b, setB] = useState('128')
  const [hex, setHex] = useState('#808080')
  const [error, setError] = useState('')
  const [sharing, setSharing] = useState(false)

  const handleShare = async () => {
    setSharing(true)
    try {
      const link = await createShareLink('rgb', { r, g, b, hex })
      await copyToClipboard(link)
      alert(`Link copied to clipboard!\n${link}`)
    } catch (error: any) {
      console.error('Share error:', error)
      alert(`Failed to create share link: ${error?.message || 'Unknown error'}`)
    }
    setSharing(false)
  }

  const rgbToHex = (r: number, g: number, b: number): string => {
    const toHex = (n: number) => {
      const hex = Math.max(0, Math.min(255, Math.round(n))).toString(16)
      return hex.length === 1 ? '0' + hex : hex
    }
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase()
  }

  const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
    return result
      ? {
          r: parseInt(result[1], 16),
          g: parseInt(result[2], 16),
          b: parseInt(result[3], 16),
        }
      : null
  }

  const handleRgbChange = (value: string, color: 'r' | 'g' | 'b') => {
    const num = parseInt(value) || 0
    if (num < 0 || num > 255) {
      setError('RGB values must be between 0 and 255')
      return
    }
    setError('')
    
    if (color === 'r') setR(value)
    if (color === 'g') setG(value)
    if (color === 'b') setB(value)

    const rVal = color === 'r' ? num : parseInt(r) || 0
    const gVal = color === 'g' ? num : parseInt(g) || 0
    const bVal = color === 'b' ? num : parseInt(b) || 0

    setHex(rgbToHex(rVal, gVal, bVal))
  }

  const handleHexChange = (value: string) => {
    setHex(value)
    const rgb = hexToRgb(value)
    if (rgb) {
      setR(rgb.r.toString())
      setG(rgb.g.toString())
      setB(rgb.b.toString())
      setError('')
    } else if (value.length === 7 && value.startsWith('#')) {
      setError('Invalid HEX color format')
    }
  }


  const rgbValue = {
    r: Math.max(0, Math.min(255, parseInt(r) || 0)),
    g: Math.max(0, Math.min(255, parseInt(g) || 0)),
    b: Math.max(0, Math.min(255, parseInt(b) || 0)),
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label>RGB Values</Label>
          <div className="grid grid-cols-3 gap-3">
            <div className="space-y-2">
              <Label htmlFor="r-value" className="text-xs">Red (R)</Label>
              <Input
                id="r-value"
                type="number"
                min="0"
                max="255"
                value={r}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleRgbChange(e.target.value, 'r')}
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="g-value" className="text-xs">Green (G)</Label>
              <Input
                id="g-value"
                type="number"
                min="0"
                max="255"
                value={g}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleRgbChange(e.target.value, 'g')}
                className="text-base"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="b-value" className="text-xs">Blue (B)</Label>
              <Input
                id="b-value"
                type="number"
                min="0"
                max="255"
                value={b}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleRgbChange(e.target.value, 'b')}
                className="text-base"
              />
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="hex-value">HEX Value</Label>
          <Input
            id="hex-value"
            type="text"
            value={hex}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => handleHexChange(e.target.value)}
            className="text-base font-mono"
            placeholder="#000000"
          />
        </div>

        {error && (
          <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md">
            {error}
          </div>
        )}
      </div>

      <div className="space-y-4">
        <div
          className="w-full h-32 rounded-lg border-2 border-border shadow-lg"
          style={{
            backgroundColor: `rgb(${rgbValue.r}, ${rgbValue.g}, ${rgbValue.b})`,
          }}
        />
        
          <div className="bg-secondary rounded-lg p-4 space-y-2">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            Color Preview
          </p>
          <div className="space-y-1 text-sm font-mono">
            <p>
              <span className="text-muted-foreground">RGB:</span>{' '}
              <span className="font-bold">
                rgb({rgbValue.r}, {rgbValue.g}, {rgbValue.b})
              </span>
            </p>
            <p>
              <span className="text-muted-foreground">HEX:</span>{' '}
              <span className="font-bold">{hex}</span>
            </p>
          </div>
        </div>
        <Button onClick={handleShare} disabled={sharing} variant="outline" className="w-full">
          <Share2 className="w-4 h-4 mr-2" />
          {sharing ? 'Sharing...' : 'Share'}
        </Button>
      </div>
    </div>
  )
}

function WeekNumberCalculator() {
  const [selectedDate, setSelectedDate] = useState('')
  const [weekNumber, setWeekNumber] = useState<number | null>(null)
  const [formattedDate, setFormattedDate] = useState('')
  const [sharing, setSharing] = useState(false)

  const handleShare = async () => {
    if (!weekNumber) return
    setSharing(true)
    try {
      const link = await createShareLink('week', { date: selectedDate, weekNumber, formattedDate })
      await copyToClipboard(link)
      alert(`Link copied to clipboard!\n${link}`)
    } catch (error: any) {
      console.error('Share error:', error)
      alert(`Failed to create share link: ${error?.message || 'Unknown error'}`)
    }
    setSharing(false)
  }

  const getWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const weekNo = Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7)
    return weekNo
  }

  const updateWeekNumber = (dateString: string) => {
    if (!dateString) {
      setWeekNumber(null)
      setFormattedDate('')
      return
    }

    const date = new Date(dateString)
    if (isNaN(date.getTime())) {
      setWeekNumber(null)
      setFormattedDate('')
      return
    }

    const week = getWeekNumber(date)
    setWeekNumber(week)

    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
    const formatted = date.toLocaleDateString('en-US', options)
    setFormattedDate(formatted)
  }

  useEffect(() => {
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]
    setSelectedDate(todayStr)
    updateWeekNumber(todayStr)
  }, [])

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const dateValue = e.target.value
    setSelectedDate(dateValue)
    updateWeekNumber(dateValue)
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="week-date-picker">Choose a date:</Label>
        <Input
          id="week-date-picker"
          type="date"
          value={selectedDate}
          onChange={handleDateChange}
          className="text-base"
        />
      </div>

      <div className="bg-gradient-to-br from-purple-500 to-indigo-600 rounded-lg p-8 text-white text-center">
        <div className="text-lg opacity-90 mb-4">Week</div>
        <div className="text-7xl font-bold mb-4 drop-shadow-lg">
          {weekNumber !== null ? weekNumber : '--'}
        </div>
        <div className="text-sm opacity-80 pt-4 border-t border-white/30">
          {formattedDate || 'Select a date above'}
        </div>
        {weekNumber !== null && (
          <Button onClick={handleShare} disabled={sharing} variant="outline" className="w-full mt-4 bg-white/10 text-white border-white/20 hover:bg-white/20">
            <Share2 className="w-4 h-4 mr-2" />
            {sharing ? 'Sharing...' : 'Share'}
          </Button>
        )}
      </div>
    </div>
  )
}

function PhotoSettingsSimulator() {
  const [imageUrl, setImageUrl] = useState('')
  const [imageLoaded, setImageLoaded] = useState(false)
  const [filters, setFilters] = useState({
    brightness: 100,
    contrast: 100,
    saturation: 100,
    grayscale: 0,
    sepia: 0,
    blur: 0,
    hue: 0,
  })
  const [sharing, setSharing] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imageRef = useRef<HTMLImageElement | null>(null)

  const handleShare = async () => {
    if (!canvasRef.current || !imageLoaded) return
    setSharing(true)
    try {
      const imageData = canvasRef.current.toDataURL('image/png')
      const link = await createShareLink('image', { imageData, filters })
      await copyToClipboard(link)
      alert(`Link copied to clipboard!\n${link}`)
    } catch (error: any) {
      console.error('Share error:', error)
      alert(`Failed to create share link: ${error?.message || 'Unknown error'}`)
    }
    setSharing(false)
  }

  const loadImageToCanvas = (src: string) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      imageRef.current = img
      setImageLoaded(true)
      if (canvasRef.current) {
        const canvas = canvasRef.current
        // Store original dimensions
        const originalWidth = img.width
        const originalHeight = img.height
        
        // Calculate dimensions to fit within viewport while maintaining aspect ratio
        const maxDisplayWidth = Math.min(1200, window.innerWidth - 100)
        const maxDisplayHeight = window.innerHeight * 0.8
        
        let displayWidth = originalWidth
        let displayHeight = originalHeight
        
        // Scale down if image is larger than max dimensions
        if (displayWidth > maxDisplayWidth || displayHeight > maxDisplayHeight) {
          const ratio = Math.min(maxDisplayWidth / displayWidth, maxDisplayHeight / displayHeight)
          displayWidth = displayWidth * ratio
          displayHeight = displayHeight * ratio
        }
        
        // Set canvas internal resolution to match display size (for proper rendering)
        canvas.width = displayWidth
        canvas.height = displayHeight
        
        // Set canvas display size via CSS
        canvas.style.width = `${displayWidth}px`
        canvas.style.height = `${displayHeight}px`
        
        applyFilters()
      }
    }
    img.onerror = () => {
      alert('Failed to load image. The URL may be incorrect or the image host may block cross-origin requests. Try uploading the image from your computer instead.')
    }
    img.src = src
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result as string
      loadImageToCanvas(result)
    }
    reader.readAsDataURL(file)
  }

  const handleUrlLoad = () => {
    const url = imageUrl.trim()
    if (!url) {
      alert('Please enter an image URL')
      return
    }
    loadImageToCanvas(url)
  }

  const applyFilters = useCallback(() => {
    if (!canvasRef.current || !imageRef.current) return

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.filter = `
      brightness(${filters.brightness}%)
      contrast(${filters.contrast}%)
      saturate(${filters.saturation}%)
      grayscale(${filters.grayscale}%)
      sepia(${filters.sepia}%)
      blur(${filters.blur}px)
      hue-rotate(${filters.hue}deg)
    `
    // Draw image scaled to fit canvas dimensions (which are already calculated to show full image)
    ctx.drawImage(imageRef.current, 0, 0, canvas.width, canvas.height)
  }, [filters])

  useEffect(() => {
    if (imageLoaded) {
      applyFilters()
    }
  }, [imageLoaded, applyFilters])

  const handleFilterChange = (filterName: keyof typeof filters, value: number) => {
    setFilters((prev) => ({
      ...prev,
      [filterName]: value,
    }))
  }

  const resetFilters = () => {
    setFilters({
      brightness: 100,
      contrast: 100,
      saturation: 100,
      grayscale: 0,
      sepia: 0,
      blur: 0,
      hue: 0,
    })
  }

  const downloadImage = () => {
    if (!canvasRef.current || !imageLoaded) {
      alert('Please load an image first')
      return
    }

    const link = document.createElement('a')
    link.download = 'edited-image.png'
    link.href = canvasRef.current.toDataURL()
    link.click()
  }

  const getValueDisplay = (filterName: keyof typeof filters) => {
    const value = filters[filterName]
    if (filterName === 'blur') return `${value}px`
    if (filterName === 'hue') return `${value}°`
    return `${value}%`
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4 bg-secondary/50 rounded-lg p-4">
        <div className="flex flex-col sm:flex-row gap-2">
          <Input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="flex-1"
          />
        </div>
        <div className="flex flex-col sm:flex-row gap-2 items-center">
          <span className="text-sm text-muted-foreground whitespace-nowrap">Or enter URL:</span>
          <Input
            type="text"
            value={imageUrl}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="flex-1"
          />
          <Button onClick={handleUrlLoad} size="sm">Load URL</Button>
        </div>
      </div>

      <div className="bg-secondary/50 rounded-lg p-8 flex items-center justify-center min-h-[400px] sticky top-6 z-10 mb-6">
        {!imageLoaded ? (
          <div className="text-center text-muted-foreground">
            <ImageIcon className="w-24 h-24 mx-auto mb-4 opacity-30" />
            <p>Upload an image or enter a URL</p>
          </div>
        ) : (
          <canvas
            ref={canvasRef}
            className="max-w-full max-h-[75vh] w-auto h-auto rounded-lg shadow-lg"
            style={{ display: 'block', objectFit: 'contain' }}
          />
        )}
      </div>

      {imageLoaded && (
        <div className="space-y-6 bg-secondary/50 rounded-lg p-6">
          <h3 className="text-xl font-semibold">Adjustments</h3>

          {(['brightness', 'contrast', 'saturation', 'grayscale', 'sepia'] as const).map((filter) => (
            <div key={filter} className="space-y-2">
              <Label className="capitalize">{filter}</Label>
              <div className="flex items-center gap-3">
                <Input
                  type="range"
                  min={filter === 'grayscale' || filter === 'sepia' ? 0 : 0}
                  max={filter === 'grayscale' || filter === 'sepia' ? 100 : 200}
                  value={filters[filter]}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                    handleFilterChange(filter, Number(e.target.value))
                  }
                  className="flex-1"
                />
                <span className="min-w-[50px] text-right font-semibold text-primary">
                  {getValueDisplay(filter)}
                </span>
              </div>
            </div>
          ))}

          <div className="space-y-2">
            <Label>Blur</Label>
            <div className="flex items-center gap-3">
              <Input
                type="range"
                min="0"
                max="10"
                step="0.5"
                value={filters.blur}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleFilterChange('blur', Number(e.target.value))
                }
                className="flex-1"
              />
              <span className="min-w-[50px] text-right font-semibold text-primary">
                {getValueDisplay('blur')}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Hue Rotate</Label>
            <div className="flex items-center gap-3">
              <Input
                type="range"
                min="0"
                max="360"
                value={filters.hue}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  handleFilterChange('hue', Number(e.target.value))
                }
                className="flex-1"
              />
              <span className="min-w-[50px] text-right font-semibold text-primary">
                {getValueDisplay('hue')}
              </span>
        </div>
          </div>

          <div className="flex flex-col gap-2 pt-4">
            <Button variant="outline" onClick={resetFilters}>
              Reset All
            </Button>
            <Button onClick={downloadImage}>
              Download Image
            </Button>
            <Button onClick={handleShare} disabled={sharing} variant="outline">
              <Share2 className="w-4 h-4 mr-2" />
              {sharing ? 'Sharing...' : 'Share'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
