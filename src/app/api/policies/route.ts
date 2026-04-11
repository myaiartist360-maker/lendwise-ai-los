import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

const POLICIES_DIR = path.join(process.cwd(), 'public', 'policies')

function getPolicyTree(dir: string, basePath = ''): any[] {
    const items: any[] = []
    if (!fs.existsSync(dir)) return items

    const entries = fs.readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
        const relativePath = path.join(basePath, entry.name)
        if (entry.isDirectory()) {
            items.push({
                name: entry.name,
                type: 'directory',
                path: relativePath,
                children: getPolicyTree(path.join(dir, entry.name), relativePath)
            })
        } else if (entry.name.endsWith('.md')) {
            items.push({
                name: entry.name.replace('.md', '').replace(/_/g, ' '),
                type: 'file',
                path: relativePath,
                filename: entry.name
            })
        }
    }
    return items
}

// GET /api/policies — list all or read a specific policy
export async function GET(req: Request) {
    const { searchParams } = new URL(req.url)
    const filePath = searchParams.get('path')

    if (filePath) {
        // Read a specific policy file
        const fullPath = path.join(POLICIES_DIR, filePath)
        if (!fullPath.startsWith(POLICIES_DIR) || !fs.existsSync(fullPath)) {
            return NextResponse.json({ error: 'Policy not found' }, { status: 404 })
        }
        const content = fs.readFileSync(fullPath, 'utf-8')
        return NextResponse.json({ path: filePath, content })
    }

    // List all policies
    const tree = getPolicyTree(POLICIES_DIR)
    return NextResponse.json({ policies: tree })
}

// PUT /api/policies — update a policy file
export async function PUT(req: Request) {
    const { path: filePath, content } = await req.json()
    const fullPath = path.join(POLICIES_DIR, filePath)

    if (!fullPath.startsWith(POLICIES_DIR)) {
        return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
    }

    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(fullPath, content, 'utf-8')
    return NextResponse.json({ success: true })
}

// POST /api/policies — create a new policy file
export async function POST(req: Request) {
    const { path: filePath, content } = await req.json()
    const fullPath = path.join(POLICIES_DIR, filePath)

    if (!fullPath.startsWith(POLICIES_DIR)) {
        return NextResponse.json({ error: 'Invalid path' }, { status: 400 })
    }

    if (fs.existsSync(fullPath)) {
        return NextResponse.json({ error: 'File already exists' }, { status: 409 })
    }

    const dir = path.dirname(fullPath)
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(fullPath, content, 'utf-8')
    return NextResponse.json({ success: true })
}
