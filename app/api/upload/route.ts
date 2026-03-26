import { NextRequest, NextResponse } from 'next/server'
import { writeFile } from 'fs/promises'
import { join } from 'path'
import { randomUUID } from 'crypto'

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const fileName = formData.get('fileName') as string

    if (!file || !fileName) {
      return NextResponse.json(
        { error: 'Missing file or fileName' },
        { status: 400 }
      )
    }

    const arrayBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(arrayBuffer)

    const uniqueFileName = `${randomUUID()}-${fileName}`
    const uploadPath = join(process.cwd(), 'public', 'uploads', uniqueFileName)

    await writeFile(uploadPath, buffer)

    const publicUrl = `/api/uploads/${uniqueFileName}`

    return NextResponse.json(
      {
        success: true,
        publicUrl,
        path: uniqueFileName
      },
      { status: 200 }
    )
  } catch (error) {
    console.error('Upload API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
