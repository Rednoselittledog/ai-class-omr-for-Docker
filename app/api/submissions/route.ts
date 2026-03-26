import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const examId = searchParams.get('exam_id')

    if (!examId) {
      return NextResponse.json(
        { error: 'exam_id parameter is required' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      'SELECT * FROM submissions WHERE exam_id = $1 ORDER BY created_at DESC',
      [examId]
    )

    return NextResponse.json({ data: result.rows })
  } catch (error) {
    console.error('Error fetching submissions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { exam_id, image_url, field_values, score, total } = body

    if (!exam_id || !image_url || !field_values) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    const result = await pool.query(
      `INSERT INTO submissions (exam_id, image_url, field_values, score, total)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
      [exam_id, image_url, field_values, score || 0, total || 0]
    )

    return NextResponse.json({ data: result.rows[0] })
  } catch (error) {
    console.error('Error creating submission:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
