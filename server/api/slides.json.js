import fs from 'fs'
import path from 'path'

export default defineEventHandler(async (event) => {
  try {
    const filePath = path.join(process.cwd(), 'server/data/pagelist_words.json')
    const data = fs.readFileSync(filePath, 'utf8')
    return JSON.parse(data)
  } catch (error) {
    console.error('Error reading pagelist_words.json:', error)
    throw createError({
      statusCode: 500,
      statusMessage: 'Failed to load word timing data'
    })
  }
})
