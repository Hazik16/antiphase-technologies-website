/**
 * ANTIPHASE TECHNOLOGIES — Knowledge Base Loader
 *
 * Loads Markdown knowledge files from the /knowledge directory,
 * parses them into chunks split by headings, and returns
 * KnowledgeChunk[] for the retrieval system.
 *
 * Chunking strategy (Phase 2 — keyword retrieval):
 * - Each Markdown file is split by ## headings.
 * - Each section becomes one KnowledgeChunk.
 * - If a file has no ## headings, the entire file is one chunk.
 * - The source title is derived from the first # heading or filename.
 */

import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, basename, extname } from 'node:path';
import type { KnowledgeChunk } from '../rag/types.js';

/** Root directory for knowledge Markdown files. */
const KNOWLEDGE_DIR = join(process.cwd(), 'knowledge');

/**
 * Load all knowledge files and return them as chunks.
 * Scans the /knowledge directory recursively for .md files.
 */
export function loadKnowledge(): KnowledgeChunk[] {
  const mdFiles = findMarkdownFiles(KNOWLEDGE_DIR);
  const chunks: KnowledgeChunk[] = [];

  for (const filePath of mdFiles) {
    const content = readFileSync(filePath, 'utf-8');
    const relativePath = relative(process.cwd(), filePath);
    const fileChunks = chunkMarkdown(content, relativePath);
    chunks.push(...fileChunks);
  }

  return chunks;
}

/**
 * Recursively find all .md files in a directory.
 */
function findMarkdownFiles(dir: string): string[] {
  const results: string[] = [];

  let entries: string[];
  try {
    entries = readdirSync(dir);
  } catch {
    return results;
  }

  for (const entry of entries) {
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);

    if (stat.isDirectory()) {
      results.push(...findMarkdownFiles(fullPath));
    } else if (extname(entry).toLowerCase() === '.md') {
      results.push(fullPath);
    }
  }

  return results;
}

/**
 * Split a Markdown document into chunks by ## headings.
 *
 * @param content  - Raw Markdown content.
 * @param filePath - Relative path to the source file.
 * @returns Array of KnowledgeChunks.
 */
function chunkMarkdown(content: string, filePath: string): KnowledgeChunk[] {
  const lines = content.split('\n');
  const chunks: KnowledgeChunk[] = [];

  // Extract document title from first # heading
  const titleMatch = content.match(/^#\s+(.+)$/m);
  const sourceTitle = titleMatch
    ? titleMatch[1].trim()
    : formatFilename(basename(filePath, '.md'));

  // Split by ## headings
  let currentSection = '';
  let currentContent: string[] = [];
  let chunkIndex = 0;

  for (const line of lines) {
    const sectionMatch = line.match(/^##\s+(.+)$/);

    if (sectionMatch) {
      // Save the previous section if it has content
      if (currentContent.length > 0) {
        const text = currentContent.join('\n').trim();
        if (text.length > 0) {
          chunks.push({
            id: `${basename(filePath, '.md')}:${chunkIndex}`,
            content: text,
            sourceTitle,
            sourcePath: filePath,
            section: currentSection || undefined,
          });
          chunkIndex++;
        }
      }
      currentSection = sectionMatch[1].trim();
      currentContent = [];
    } else {
      currentContent.push(line);
    }
  }

  // Push the last section
  if (currentContent.length > 0) {
    const text = currentContent.join('\n').trim();
    if (text.length > 0) {
      chunks.push({
        id: `${basename(filePath, '.md')}:${chunkIndex}`,
        content: text,
        sourceTitle,
        sourcePath: filePath,
        section: currentSection || undefined,
      });
    }
  }

  // If no chunks were created (empty file), skip
  return chunks;
}

/**
 * Convert a kebab-case filename to Title Case.
 * e.g., "devproof-ai" → "Devproof AI"
 */
function formatFilename(name: string): string {
  return name
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
