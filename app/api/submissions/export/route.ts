import { NextRequest, NextResponse } from 'next/server'
import pool from '@/lib/db'
import ExcelJS from 'exceljs'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const examId = searchParams.get('exam_id')
    const format = searchParams.get('format') || 'csv'

    if (!examId) {
      return NextResponse.json(
        { error: 'exam_id parameter is required' },
        { status: 400 }
      )
    }

    const examResult = await pool.query('SELECT * FROM exams WHERE id = $1', [examId])
    if (examResult.rows.length === 0) {
      return NextResponse.json({ error: 'Exam not found' }, { status: 404 })
    }
    const exam = examResult.rows[0]

    const submissionsResult = await pool.query(
      'SELECT * FROM submissions WHERE exam_id = $1 ORDER BY created_at DESC',
      [examId]
    )

    if (submissionsResult.rows.length === 0) {
      return NextResponse.json({ error: 'No submissions found' }, { status: 404 })
    }

    const submissions = submissionsResult.rows

    const fieldsWithAnswer = Object.entries(exam.fields)
      .filter(([_, field]: [string, any]) => field.has_answer === 1)
      .map(([id, field]: [string, any]) => ({ id, ...field }))

    if (format === 'excel') {
      return await exportToExcel(examId, exam, submissions, fieldsWithAnswer)
    } else {
      return exportToCSV(examId, exam, submissions, fieldsWithAnswer)
    }
  } catch (error) {
    console.error('Error exporting submissions:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

function exportToCSV(examId: string, exam: any, submissions: any[], fieldsWithAnswer: any[]) {
  const headers = ['ลำดับ', 'วันที่', 'คะแนน', 'คะแนนเต็ม', 'เปอร์เซ็นต์']

  fieldsWithAnswer.forEach(field => {
    headers.push(`${field.name} (คำตอบ)`)
    headers.push(`${field.name} (เฉลย)`)
  })

  const rows = submissions.map((sub, index) => {
    const row = [
      (index + 1).toString(),
      new Date(sub.created_at).toLocaleDateString('th-TH'),
      sub.score.toString(),
      sub.total.toString(),
      sub.total > 0 ? ((sub.score / sub.total) * 100).toFixed(1) : '0'
    ]

    fieldsWithAnswer.forEach(field => {
      const studentAnswer = sub.field_values[field.id]
      const correctAnswer = exam.answer_key[field.id]

      row.push(Array.isArray(studentAnswer) ? studentAnswer.join(', ') : studentAnswer || '-')
      row.push(Array.isArray(correctAnswer) ? correctAnswer.join(', ') : correctAnswer || '-')
    })

    return row
  })

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n')

  const bom = '\uFEFF'
  const csvWithBom = bom + csvContent
  const safeFilename = `exam_${examId}_submissions_${Date.now()}.csv`

  return new NextResponse(csvWithBom, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${safeFilename}"`
    }
  })
}

async function exportToExcel(examId: string, exam: any, submissions: any[], fieldsWithAnswer: any[]) {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet('Submissions')

  const headers = ['ลำดับ', 'วันที่', 'คะแนน', 'คะแนนเต็ม', 'เปอร์เซ็นต์']

  fieldsWithAnswer.forEach(field => {
    headers.push(`${field.name} (คำตอบ)`)
    headers.push(`${field.name} (เฉลย)`)
  })

  const headerRow = worksheet.addRow(headers)
  headerRow.font = { bold: true }
  headerRow.fill = {
    type: 'pattern',
    pattern: 'solid',
    fgColor: { argb: 'FF4472C4' }
  }
  headerRow.alignment = { horizontal: 'center', vertical: 'middle' }

  submissions.forEach((sub, index) => {
    const row = [
      index + 1,
      new Date(sub.created_at).toLocaleDateString('th-TH'),
      sub.score,
      sub.total,
      sub.total > 0 ? ((sub.score / sub.total) * 100).toFixed(1) : '0'
    ]

    fieldsWithAnswer.forEach(field => {
      const studentAnswer = sub.field_values[field.id]
      const correctAnswer = exam.answer_key[field.id]

      row.push(Array.isArray(studentAnswer) ? studentAnswer.join(', ') : studentAnswer || '-')
      row.push(Array.isArray(correctAnswer) ? correctAnswer.join(', ') : correctAnswer || '-')
    })

    worksheet.addRow(row)
  })

  worksheet.columns.forEach((column) => {
    let maxLength = 0
    column.eachCell?.({ includeEmpty: true }, (cell) => {
      const columnLength = cell.value ? cell.value.toString().length : 10
      if (columnLength > maxLength) {
        maxLength = columnLength
      }
    })
    column.width = maxLength < 10 ? 10 : maxLength + 2
  })

  const buffer = await workbook.xlsx.writeBuffer()
  const safeFilename = `exam_${examId}_submissions_${Date.now()}.xlsx`

  return new NextResponse(buffer, {
    headers: {
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': `attachment; filename="${safeFilename}"`
    }
  })
}
