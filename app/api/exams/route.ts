import pool from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { name, canvas_size, fields, answer_key, image_url } = body

    if (!name || !canvas_size || !fields) {
      return NextResponse.json(
        { error: 'Missing required fields: name, canvas_size, fields' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      `INSERT INTO exams (name, canvas_size, fields, answer_key, image_url)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [name, canvas_size, fields, answer_key || {}, image_url || null]
    )

    return NextResponse.json(
      { success: true, data: result.rows[0] },
      { status: 200 }
    )
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    const result = await pool.query(
      'SELECT * FROM exams WHERE deleted_at IS NULL ORDER BY created_at DESC'
    )

    return NextResponse.json({ data: result.rows }, { status: 200 })
  } catch (error) {
    console.error('API error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
