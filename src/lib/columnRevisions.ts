import revisions from '../data/columnRevisions.json';

interface ColumnRevision {
  sourceDigest: string;
  title: string;
  content: string;
  description?: string;
}

interface PublicColumnCandidate {
  id: string;
  title: string;
  content?: string | null;
  description?: string;
  fileType: string;
  locked?: boolean;
  membersOnly?: boolean;
}

const published = revisions as Record<string, ColumnRevision>;

// The editor remains authoritative: a later change to the title or body
// invalidates this one-time copy revision. Never apply to gated resources.
export async function applyColumnRevision<T extends PublicColumnCandidate>(resource: T): Promise<T> {
  if (resource.fileType !== 'article' || resource.locked || resource.membersOnly || !resource.content) return resource;
  const revision = Object.hasOwn(published, resource.id) ? published[resource.id] : undefined;
  if (!revision || !globalThis.crypto?.subtle) return resource;
  const original = new TextEncoder().encode(JSON.stringify([resource.title, resource.content]));
  const bytes = await globalThis.crypto.subtle.digest('SHA-256', original);
  const digest = Array.from(new Uint8Array(bytes), n => n.toString(16).padStart(2, '0')).join('');
  if (digest !== revision.sourceDigest) return resource;
  return {
    ...resource,
    title: revision.title,
    content: revision.content,
    ...(revision.description !== undefined ? { description: revision.description } : {}),
  };
}
